package bd.rightly.controller.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record AvailabilityReplaceRequest(@NotNull @Size(max = 48) @Valid List<SlotWindow> slots) {

    public record SlotWindow(@NotBlank String start, @NotBlank String end) {
    }
}
