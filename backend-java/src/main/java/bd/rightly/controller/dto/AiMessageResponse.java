package bd.rightly.controller.dto;

import bd.rightly.model.entity.AiSenderType;
import java.time.Instant;
import java.util.UUID;

public record AiMessageResponse(
        UUID id,
        AiSenderType senderType,
        String content,
        String citationsJson,
        Instant createdAt) {
}