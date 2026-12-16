package bd.rightly.model.service;

import bd.rightly.constant.RedisKeys;
import bd.rightly.controller.dto.EvidenceItemResponse;
import bd.rightly.controller.dto.EvidenceUploadPartResponse;
import bd.rightly.controller.dto.InitEvidenceUploadRequest;
import bd.rightly.controller.dto.InitEvidenceUploadResponse;
import bd.rightly.middleware.ApiException;
import bd.rightly.model.entity.EvidenceItem;
import bd.rightly.model.entity.User;
import bd.rightly.model.repository.EvidenceItemRepository;
import bd.rightly.model.repository.UserRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EvidenceService {

    private final EvidenceItemRepository evidenceItemRepository;
    private final UserRepository userRepository;
    private final ObjectStorage objectStorage;
    private final StringRedisTemplateBridge redis;
    private final ObjectMapper objectMapper;
    private final Optional<EvidencePresignService> presignService;

    public EvidenceService(
            EvidenceItemRepository evidenceItemRepository,
            UserRepository userRepository,
            ObjectStorage objectStorage,
            StringRedisTemplateBridge redis,
            ObjectMapper objectMapper,
            @Autowired(required = false) EvidencePresignService presignService) {
        this.evidenceItemRepository = evidenceItemRepository;
        this.userRepository = userRepository;
        this.objectStorage = objectStorage;
        this.redis = redis;
        this.objectMapper = objectMapper;
        this.presignService = Optional.ofNullable(presignService);
    }

    @Transactional(readOnly = true)
    public List<EvidenceItemResponse> list(UUID userId) {
        requireVerified(userId);
        return evidenceItemRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toResponse)
                .toList();
    }

    public InitEvidenceUploadResponse initUpload(UUID userId, InitEvidenceUploadRequest request) {
        requireVerified(userId);
        UUID uploadId = UUID.randomUUID();
        List<String> partKeys = new ArrayList<>();
        for (int part = 1; part <= request.partCount(); part++) {
            partKeys.add("evidence/pending/" + userId + "/" + uploadId + "/part-" + part);
        }
        EvidenceUploadSession session = new EvidenceUploadSession(
                userId,
                request.fileName().trim(),
                request.sizeBytes(),
                request.sha256().toLowerCase(),
                request.clientTimestamp(),
                request.partCount(),
                partKeys);
        redis.set(RedisKeys.evidenceUpload(uploadId), serialize(session), RedisKeys.EVIDENCE_UPLOAD_TTL);

        List<EvidenceUploadPartResponse> parts = new ArrayList<>();
        for (int i = 0; i < partKeys.size(); i++) {
            int partNumber = i + 1;
            String partKey = partKeys.get(i);
            String apiUrl = "/api/evidence/uploads/" + uploadId + "/parts/" + partNumber;
            String presigned = presignService.flatMap(s -> s.presignedPutUrl(partKey)).orElse(null);
            parts.add(new EvidenceUploadPartResponse(partNumber, apiUrl, presigned));
        }
        return new InitEvidenceUploadResponse(uploadId, parts);
    }

    public void uploadPart(UUID userId, UUID uploadId, int partNumber, InputStream body, long size) {
        EvidenceUploadSession session = requireSession(uploadId);
        if (!session.userId().equals(userId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "This upload belongs to another account");
        }
        if (partNumber < 1 || partNumber > session.partCount()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid part number");
        }
        String partKey = session.partKeys().get(partNumber - 1);
        objectStorage.put(partKey, body, size, "application/octet-stream");
    }

    @Transactional
    public EvidenceItemResponse completeUpload(UUID userId, UUID uploadId) {
        EvidenceUploadSession session = requireSession(uploadId);
        if (!session.userId().equals(userId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "This upload belongs to another account");
        }
        for (String partKey : session.partKeys()) {
            if (!objectStorage.stat(partKey).exists()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Upload is missing one or more parts");
            }
        }

        User user = userRepository
                .findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        UUID itemId = UUID.randomUUID();
        String finalKey = "evidence/" + userId + "/" + itemId + ".enc";
        composeParts(session.partKeys(), finalKey);

        EvidenceItem item = new EvidenceItem();
        item.setId(itemId);
        item.setUser(user);
        item.setFileName(session.fileName());
        item.setObjectKey(finalKey);
        item.setSizeBytes(session.sizeBytes());
        item.setSha256(session.sha256());
        item.setClientTimestamp(session.clientTimestamp());
        item = evidenceItemRepository.save(item);
        redis.delete(RedisKeys.evidenceUpload(uploadId));
        return toResponse(item);
    }

    private void composeParts(List<String> partKeys, String destKey) {
        if (partKeys.size() == 1) {
            try (InputStream in = objectStorage.get(partKeys.getFirst())) {
                ObjectStorage.ObjectStat stat = objectStorage.stat(partKeys.getFirst());
                objectStorage.put(destKey, in, stat.size(), "application/octet-stream");
            } catch (IOException e) {
                throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to finalize evidence");
            }
            return;
        }
        try {
            Path temp = Files.createTempFile("rightly-evidence-", ".enc");
            try {
                try (var out = Files.newOutputStream(temp)) {
                    for (String partKey : partKeys) {
                        try (InputStream in = objectStorage.get(partKey)) {
                            in.transferTo(out);
                        }
                    }
                }
                try (InputStream in = Files.newInputStream(temp)) {
                    objectStorage.put(destKey, in, Files.size(temp), "application/octet-stream");
                }
            } finally {
                Files.deleteIfExists(temp);
            }
        } catch (IOException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to finalize evidence");
        }
    }

    private EvidenceUploadSession requireSession(UUID uploadId) {
        String raw = redis.get(RedisKeys.evidenceUpload(uploadId));
        if (raw == null) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Upload session expired or not found");
        }
        try {
            return objectMapper.readValue(raw, EvidenceUploadSession.class);
        } catch (JsonProcessingException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Upload session is corrupted");
        }
    }

    private String serialize(EvidenceUploadSession session) {
        try {
            return objectMapper.writeValueAsString(session);
        } catch (JsonProcessingException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not start upload");
        }
    }

    private EvidenceItemResponse toResponse(EvidenceItem item) {
        return new EvidenceItemResponse(
                item.getId(),
                item.getFileName(),
                item.getSizeBytes(),
                item.getSha256(),
                item.getClientTimestamp(),
                item.getCreatedAt());
    }

    private User requireVerified(UUID userId) {
        User user = userRepository
                .findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        if (!user.isVerified()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Verify your identity before using the evidence vault");
        }
        return user;
    }

    public record EvidenceUploadSession(
            UUID userId,
            String fileName,
            long sizeBytes,
            String sha256,
            java.time.Instant clientTimestamp,
            int partCount,
            List<String> partKeys) {
    }

    /**
     * Thin adapter so EvidenceService stays free of Spring Data Redis types in unit tests.
     */
    @org.springframework.stereotype.Component
    public static class StringRedisTemplateBridge {

        private final org.springframework.data.redis.core.StringRedisTemplate redisTemplate;

        public StringRedisTemplateBridge(org.springframework.data.redis.core.StringRedisTemplate redisTemplate) {
            this.redisTemplate = redisTemplate;
        }

        public void set(String key, String value, Duration ttl) {
            redisTemplate.opsForValue().set(key, value, ttl);
        }

        public String get(String key) {
            return redisTemplate.opsForValue().get(key);
        }

        public void delete(String key) {
            redisTemplate.delete(key);
        }
    }
}