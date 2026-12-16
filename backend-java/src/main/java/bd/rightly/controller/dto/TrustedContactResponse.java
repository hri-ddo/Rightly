package bd.rightly.controller.dto;

import java.util.UUID;

public record TrustedContactResponse(UUID id, String name, String phone) {
}