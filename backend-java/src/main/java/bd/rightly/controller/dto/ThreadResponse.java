package bd.rightly.controller.dto;

import bd.rightly.model.entity.Role;
import java.time.Instant;
import java.util.UUID;

public record ThreadResponse(
        UUID id,
        UUID otherUserId,
        String otherName,
        Role otherRole,
        UUID professionalProfileId,
        Instant createdAt,
        String lastMessagePreview) {
}
