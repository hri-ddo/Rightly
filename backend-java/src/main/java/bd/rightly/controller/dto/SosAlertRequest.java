package bd.rightly.controller.dto;

import jakarta.validation.constraints.Size;

public record SosAlertRequest(Double latitude, Double longitude, @Size(max = 512) String typedAddress) {
}