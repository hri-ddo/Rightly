package bd.rightly.controller.dto;

import java.time.Instant;
import java.util.UUID;

public record AiConversationResponse(
        UUID id,
        boolean distressFlagged,
        Instant createdAt,
        String preview) {
}