package bd.rightly.controller.dto;

import java.time.Instant;
import java.util.UUID;

public record CommunityCommentResponse(UUID id, String aliasName, String body, Instant createdAt) {
}