package bd.rightly.controller.dto;

import java.time.Instant;
import java.util.UUID;

public record AvailabilitySlotResponse(
        UUID id,
        UUID professionalId,
        Instant startTimeUtc,
        Instant endTimeUtc,
        String startDhaka,
        String endDhaka,
        boolean booked) {
}
