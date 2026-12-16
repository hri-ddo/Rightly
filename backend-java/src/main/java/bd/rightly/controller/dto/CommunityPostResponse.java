package bd.rightly.controller.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record CommunityPostResponse(
        UUID id,
        String title,
        String body,
        String aliasName,
        Instant createdAt,
        List<CommunityCommentResponse> comments) {
}