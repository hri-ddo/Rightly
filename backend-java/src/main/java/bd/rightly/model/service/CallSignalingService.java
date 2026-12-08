package bd.rightly.model.service;

import bd.rightly.middleware.ApiException;
import bd.rightly.model.entity.Meeting;
import bd.rightly.model.entity.MeetingStatus;
import bd.rightly.model.repository.MeetingRepository;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

@Service
public class CallSignalingService {

    public static final Set<String> RELAY_TYPES = Set.of("offer", "answer", "ice-candidate", "hangup");

    private final MeetingRepository meetingRepository;
    private final ConcurrentHashMap<UUID, Set<UUID>> rooms = new ConcurrentHashMap<>();

    public CallSignalingService(MeetingRepository meetingRepository) {
        this.meetingRepository = meetingRepository;
    }

    public JoinResult join(UUID userId, UUID meetingId) {
        Meeting meeting = requireAcceptedParticipant(userId, meetingId);
        rooms.computeIfAbsent(meetingId, ignored -> ConcurrentHashMap.newKeySet()).add(userId);
        UUID other = otherUser(meeting, userId);
        boolean peerPresent = rooms.get(meetingId).contains(other);
        String role = meeting.getRequester().getId().equals(userId) ? "requester" : "professional";
        return new JoinResult(role, peerPresent, other);
    }

    public void leave(UUID userId, UUID meetingId) {
        Set<UUID> members = rooms.get(meetingId);
        if (members != null) {
            members.remove(userId);
            if (members.isEmpty()) {
                rooms.remove(meetingId, members);
            }
        }
    }

    public Optional<SignalRelay> relay(UUID fromUserId, UUID meetingId, String type, String sdp, String candidate) {
        if (type == null || !RELAY_TYPES.contains(type)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Unsupported call signal");
        }
        Meeting meeting = requireAcceptedParticipant(fromUserId, meetingId);
        Set<UUID> members = rooms.getOrDefault(meetingId, Set.of());
        if (!members.contains(fromUserId)) {
            throw new ApiException(HttpStatus.CONFLICT, "Join the call before sending a signal");
        }
        UUID other = otherUser(meeting, fromUserId);
        if (!members.contains(other)) {
            return Optional.empty();
        }
        return Optional.of(new SignalRelay(other, type, meetingId, sdp, candidate));
    }

    private Meeting requireAcceptedParticipant(UUID userId, UUID meetingId) {
        Meeting meeting = meetingRepository
                .findDetailedById(meetingId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Meeting not found"));
        if (meeting.getStatus() != MeetingStatus.ACCEPTED) {
            throw new ApiException(HttpStatus.CONFLICT, "The meeting has to be accepted before the call opens");
        }
        boolean participant = meeting.getRequester().getId().equals(userId)
                || meeting.getProfessional().getUser().getId().equals(userId);
        if (!participant) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You are not part of this call");
        }
        return meeting;
    }

    private static UUID otherUser(Meeting meeting, UUID userId) {
        if (meeting.getRequester().getId().equals(userId)) {
            return meeting.getProfessional().getUser().getId();
        }
        return meeting.getRequester().getId();
    }

    public record JoinResult(String role, boolean peerPresent, UUID peerId) {
    }

    public record SignalRelay(UUID recipientId, String type, UUID meetingId, String sdp, String candidate) {
    }
}
