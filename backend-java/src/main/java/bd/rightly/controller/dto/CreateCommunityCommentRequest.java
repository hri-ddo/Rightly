package bd.rightly.controller.dto;

import jakarta.validation.constraints.NotBlank;

public record CreateCommunityCommentRequest(@NotBlank String body) {
}