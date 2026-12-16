package bd.rightly.controller.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateTrustedContactRequest(
        @NotBlank @Size(max = 255) String name, @NotBlank @Size(max = 32) String phone) {
}