package bd.rightly.controller.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public record InitEvidenceUploadRequest(
        @NotBlank @Size(max = 512) String fileName,
        @Positive long sizeBytes,
        @NotBlank @Pattern(regexp = "[a-fA-F0-9]{64}") String sha256,
        @NotNull Instant clientTimestamp,
        @Min(1) @Max(200) int partCount) {
}