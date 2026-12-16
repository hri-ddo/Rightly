package bd.rightly.controller.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record AiConversationDetailResponse(
        UUID id,
        boolean distressFlagged,
        Instant createdAt,
        List<AiMessageResponse> messages,
        List<ProfessionalProfileResponse> recommendedProfessionals) {
}