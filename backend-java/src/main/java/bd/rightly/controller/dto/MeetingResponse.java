package bd.rightly.controller.dto;

import bd.rightly.model.entity.MeetingStatus;
import java.time.Instant;
import java.util.UUID;

public record MeetingResponse(
        UUID id,
        UUID slotId,
        UUID requesterId,
        String requesterName,
        UUID professionalProfileId,
        UUID professionalUserId,
        String professionalName,
        MeetingStatus status,
        String roomCode,
        Instant startTimeUtc,
        String startDhaka,
        Instant endTimeUtc,
        String endDhaka,
        boolean reminderSent,
        Instant createdAt) {
}
