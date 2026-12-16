package bd.rightly.controller.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ReportCommunityPostRequest(@NotBlank @Size(max = 512) String reason) {
}