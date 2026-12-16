package bd.rightly.controller.dto;

import java.time.Instant;
import java.util.UUID;

public record EvidenceItemResponse(
        UUID id,
        String fileName,
        long sizeBytes,
        String sha256,
        Instant clientTimestamp,
        Instant createdAt) {
}