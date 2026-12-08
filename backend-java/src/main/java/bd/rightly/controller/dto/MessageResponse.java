package bd.rightly.controller.dto;

import java.time.Instant;
import java.util.UUID;

public record MessageResponse(
        UUID id, UUID threadId, UUID senderId, String body, Instant sentAt, AttachmentResponse attachment) {
}
