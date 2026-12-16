package bd.rightly.controller;

import bd.rightly.controller.dto.EvidenceItemResponse;
import bd.rightly.controller.dto.InitEvidenceUploadRequest;
import bd.rightly.controller.dto.InitEvidenceUploadResponse;
import bd.rightly.model.service.EvidenceService;
import bd.rightly.util.SecurityUtils;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.io.IOException;
import java.util.List;
import java.util.UUID;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/evidence")
public class EvidenceController {

    private final EvidenceService evidenceService;

    public EvidenceController(EvidenceService evidenceService) {
        this.evidenceService = evidenceService;
    }

    @GetMapping
    public List<EvidenceItemResponse> list() {
        return evidenceService.list(SecurityUtils.requireUserId());
    }

    @PostMapping("/uploads")
    public InitEvidenceUploadResponse initUpload(@Valid @RequestBody InitEvidenceUploadRequest request) {
        return evidenceService.initUpload(SecurityUtils.requireUserId(), request);
    }

    @PutMapping(path = "/uploads/{uploadId}/parts/{partNumber}", consumes = MediaType.APPLICATION_OCTET_STREAM_VALUE)
    public void uploadPart(
            @PathVariable UUID uploadId,
            @PathVariable int partNumber,
            HttpServletRequest request)
            throws IOException {
        byte[] data = request.getInputStream().readAllBytes();
        evidenceService.uploadPart(
                SecurityUtils.requireUserId(),
                uploadId,
                partNumber,
                new java.io.ByteArrayInputStream(data),
                data.length);
    }

    @PostMapping("/uploads/{uploadId}/complete")
    public EvidenceItemResponse complete(@PathVariable UUID uploadId) {
        return evidenceService.completeUpload(SecurityUtils.requireUserId(), uploadId);
    }
}