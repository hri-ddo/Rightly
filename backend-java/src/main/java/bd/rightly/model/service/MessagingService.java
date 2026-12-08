package bd.rightly.model.service;

import bd.rightly.constant.RedisKeys;
import bd.rightly.controller.dto.MessageResponse;
import bd.rightly.controller.dto.ThreadResponse;
import bd.rightly.middleware.ApiException;
import bd.rightly.model.entity.Message;
import bd.rightly.model.entity.ProfessionalProfile;
import bd.rightly.model.entity.Thread;
import bd.rightly.model.entity.User;
import bd.rightly.model.repository.MessageRepository;
import bd.rightly.model.repository.ProfessionalProfileRepository;
import bd.rightly.model.repository.ThreadRepository;
import bd.rightly.model.repository.UserRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Service
public class MessagingService {

    private final ThreadRepository threadRepository;
    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final ProfessionalProfileRepository profileRepository;
    private final StringRedisTemplate redisTemplate;
    private final NotificationGateway notificationGateway;
    private final WebPushGateway webPushGateway;
    private final MessagePush messagePush;
    private final ObjectMapper objectMapper;

    public MessagingService(
            ThreadRepository threadRepository,
            MessageRepository messageRepository,
            UserRepository userRepository,
            ProfessionalProfileRepository profileRepository,
            StringRedisTemplate redisTemplate,
            NotificationGateway notificationGateway,
            WebPushGateway webPushGateway,
            MessagePush messagePush,
            ObjectMapper objectMapper) {
        this.threadRepository = threadRepository;
        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.redisTemplate = redisTemplate;
        this.notificationGateway = notificationGateway;
        this.webPushGateway = webPushGateway;
        this.messagePush = messagePush;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public ThreadResponse openPair(UUID currentUserId, UUID otherUserId) {
        if (currentUserId.equals(otherUserId)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Choose someone else to message");
        }
        User current = requireVerified(currentUserId);
        User other = requireVerified(otherUserId);
        UUID first = currentUserId.compareTo(otherUserId) < 0 ? currentUserId : otherUserId;
        UUID second = first.equals(currentUserId) ? otherUserId : currentUserId;
        User participantA = first.equals(current.getId()) ? current : other;
        User participantB = first.equals(current.getId()) ? other : current;

        return threadRepository
                .findPair(first, second)
                .map(thread -> toThreadResponse(thread, currentUserId))
                .orElseGet(() -> {
                    Thread created = new Thread();
                    created.setParticipantA(participantA);
                    created.setParticipantB(participantB);
                    try {
                        return toThreadResponse(threadRepository.saveAndFlush(created), currentUserId);
                    } catch (DataIntegrityViolationException ex) {
                        return threadRepository
                                .findPair(first, second)
                                .map(thread -> toThreadResponse(thread, currentUserId))
                                .orElseThrow(() -> new ApiException(HttpStatus.CONFLICT, "Thread could not be opened"));
                    }
                });
    }

    @Transactional(readOnly = true)
    public List<ThreadResponse> listThreads(UUID userId) {
        return threadRepository.findForUser(userId).stream()
                .sorted(Comparator.comparing(Thread::getCreatedAt).reversed())
                .map(thread -> toThreadResponse(thread, userId))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MessageResponse> listMessages(UUID userId, UUID threadId) {
        Thread thread = requireParticipant(userId, threadId);
        return messageRepository.findByThreadId(thread.getId()).stream()
                .map(this::toMessageResponse)
                .toList();
    }

    @Transactional
    public MessageResponse send(UUID senderId, UUID threadId, String body) {
        String trimmed = body == null ? "" : body.trim();
        if (trimmed.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Write a message before sending");
        }
        if (trimmed.length() > 4000) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Message is too long");
        }
        User sender = requireVerified(senderId);
        Thread thread = requireParticipant(senderId, threadId);
        Message message = thread.addMessage(sender, trimmed);
        Message saved = messageRepository.save(message);
        MessageResponse response = toMessageResponse(saved);
        User recipient = thread.otherParticipant(senderId);
        boolean recipientOnline = isPresent(recipient.getId());
        afterCommit(() -> {
            pushMessage(senderId, response);
            if (recipientOnline) {
                pushMessage(recipient.getId(), response);
            } else {
                notifyOffline(recipient, trimmed);
            }
        });
        return response;
    }

    public void heartbeat(UUID userId) {
        redisTemplate.opsForValue().set(RedisKeys.presence(userId), "1", RedisKeys.PRESENCE_TTL);
    }

    public void clearPresence(UUID userId) {
        redisTemplate.delete(RedisKeys.presence(userId));
    }

    public boolean isPresent(UUID userId) {
        return Boolean.TRUE.equals(redisTemplate.hasKey(RedisKeys.presence(userId)));
    }

    private void notifyOffline(User recipient, String body) {
        String preview = body.length() > 140 ? body.substring(0, 140) + "…" : body;
        String notice = "You have a new Rightly message: " + preview;
        if (recipient.getEmail() != null && !recipient.getEmail().isBlank()) {
            notificationGateway.sendEmail(recipient.getEmail(), "New Rightly message", notice);
        } else if (recipient.getPhone() != null && !recipient.getPhone().isBlank()) {
            notificationGateway.sendSms(recipient.getPhone(), notice);
        }
        webPushGateway.push(recipient.getId(), "New Rightly message", notice);
    }

    private void pushMessage(UUID userId, MessageResponse response) {
        Map<String, Object> event = new LinkedHashMap<>();
        event.put("type", "message");
        event.put("message", response);
        try {
            messagePush.push(userId, objectMapper.writeValueAsString(event));
        } catch (JsonProcessingException ex) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not deliver the message");
        }
    }

    private User requireVerified(UUID userId) {
        User user = userRepository
                .findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        if (!user.isVerified()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Both people must be verified before messaging");
        }
        return user;
    }

    private Thread requireParticipant(UUID userId, UUID threadId) {
        Thread thread = threadRepository
                .findDetailedById(threadId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Thread not found"));
        if (!thread.hasParticipant(userId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You are not part of this thread");
        }
        return thread;
    }

    private MessageResponse toMessageResponse(Message message) {
        return new MessageResponse(
                message.getId(),
                message.getThread().getId(),
                message.getSender().getId(),
                message.getBody(),
                message.getSentAt());
    }

    private ThreadResponse toThreadResponse(Thread thread, UUID viewerId) {
        User other = thread.otherParticipant(viewerId);
        ProfessionalProfile profile = profileRepository.findByUserId(other.getId()).orElse(null);
        String preview = messageRepository
                .findFirstByThread_IdOrderBySentAtDesc(thread.getId())
                .map(Message::getBody)
                .orElse(null);
        return new ThreadResponse(
                thread.getId(),
                other.getId(),
                profile != null ? profile.getDisplayName() : other.getFullName(),
                other.getRole(),
                profile != null ? profile.getId() : null,
                thread.getCreatedAt(),
                preview);
    }

    private void afterCommit(Runnable action) {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    action.run();
                }
            });
        } else {
            action.run();
        }
    }
}
