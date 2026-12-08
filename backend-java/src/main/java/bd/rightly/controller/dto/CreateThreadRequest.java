package bd.rightly.controller.dto;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record CreateThreadRequest(@NotNull UUID participantId) {
}
