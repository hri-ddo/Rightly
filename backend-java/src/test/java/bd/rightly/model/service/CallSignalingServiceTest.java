package bd.rightly.model.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

import bd.rightly.middleware.ApiException;
import bd.rightly.model.entity.Meeting;
import bd.rightly.model.entity.MeetingStatus;
import bd.rightly.model.entity.ProfessionalProfile;
import bd.rightly.model.entity.User;
import bd.rightly.model.repository.MeetingRepository;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class CallSignalingServiceTest {

    @Mock
    private MeetingRepository meetingRepository;

    private CallSignalingService signalingService;

    @BeforeEach
    void setUp() {
        signalingService = new CallSignalingService(meetingRepository);
    }

    @Test
    void offerIsRelayedToTheOtherParticipantAndMediaIsRejected() {
        UUID requesterId = UUID.randomUUID();
        UUID professionalId = UUID.randomUUID();
        Meeting meeting = acceptedMeeting(requesterId, professionalId);
        when(meetingRepository.findDetailedById(meeting.getId())).thenReturn(Optional.of(meeting));

        signalingService.join(requesterId, meeting.getId());
        signalingService.join(professionalId, meeting.getId());

        var relay = signalingService
                .relay(requesterId, meeting.getId(), "offer", "sdp-offer", null)
                .orElseThrow();
        assertThat(relay.recipientId()).isEqualTo(professionalId);
        assertThat(relay.type()).isEqualTo("offer");
        assertThat(relay.sdp()).isEqualTo("sdp-offer");

        var answer = signalingService
                .relay(professionalId, meeting.getId(), "answer", "sdp-answer", null)
                .orElseThrow();
        assertThat(answer.recipientId()).isEqualTo(requesterId);
        assertThat(answer.sdp()).isEqualTo("sdp-answer");

        var ice = signalingService
                .relay(requesterId, meeting.getId(), "ice-candidate", null, "candidate-1")
                .orElseThrow();
        assertThat(ice.candidate()).isEqualTo("candidate-1");
        assertThat(ice.sdp()).isNull();

        assertThatThrownBy(() -> signalingService.relay(requesterId, meeting.getId(), "media", "bytes", null))
                .isInstanceOf(ApiException.class);
    }

    private static Meeting acceptedMeeting(UUID requesterId, UUID professionalUserId) {
        User requester = new User();
        requester.setId(requesterId);
        requester.setFullName("Client");
        User professionalUser = new User();
        professionalUser.setId(professionalUserId);
        professionalUser.setFullName("Amina Rahman");
        ProfessionalProfile profile = new ProfessionalProfile();
        profile.setId(UUID.randomUUID());
        profile.setUser(professionalUser);
        profile.setDisplayName("Amina Rahman");
        Meeting meeting = new Meeting();
        meeting.setId(UUID.randomUUID());
        meeting.setRequester(requester);
        meeting.setProfessional(profile);
        meeting.setStatus(MeetingStatus.ACCEPTED);
        meeting.setRoomCode("ROOM1234");
        meeting.setCreatedAt(Instant.now());
        return meeting;
    }
}
