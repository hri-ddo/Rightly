package bd.rightly.controller.dto;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record CreateMeetingRequest(@NotNull UUID slotId) {
}
