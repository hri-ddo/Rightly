package bd.rightly.model.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import bd.rightly.controller.dto.AvailabilityReplaceRequest;
import bd.rightly.middleware.ApiException;
import bd.rightly.model.entity.AvailabilitySlot;
import bd.rightly.model.entity.Meeting;
import bd.rightly.model.entity.MeetingStatus;
import bd.rightly.model.entity.ProfessionalProfile;
import bd.rightly.model.entity.Role;
import bd.rightly.model.entity.User;
import bd.rightly.model.entity.VerificationStatus;
import bd.rightly.model.repository.AvailabilitySlotRepository;
import bd.rightly.model.repository.MeetingRepository;
import bd.rightly.model.repository.ProfessionalProfileRepository;
import bd.rightly.model.repository.UserRepository;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

@ExtendWith(MockitoExtension.class)
class SchedulingServiceTest {

    @Mock
    private AvailabilitySlotRepository slotRepository;

    @Mock
    private MeetingRepository meetingRepository;

    @Mock
    private ProfessionalProfileRepository profileRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private NotificationGateway notificationGateway;

    @Mock
    private AppNotificationService appNotifications;

    private SchedulingService schedulingService;

    @BeforeEach
    void setUp() {
        schedulingService = new SchedulingService(
                slotRepository,
                meetingRepository,
                profileRepository,
                userRepository,
                notificationGateway,
                appNotifications);
    }

    @Test
    void dhakaLocalTimeIsStoredAsUtc() {
        Instant parsed = SchedulingService.parseDhaka("2026-12-09T10:00:00");
        assertThat(parsed).isEqualTo(Instant.parse("2026-12-09T04:00:00Z"));
    }

    @Test
    void overlappingReplacementIsRejected() {
        User lawyer = professionalUser();
        ProfessionalProfile profile = profile(lawyer);
        when(userRepository.findById(lawyer.getId())).thenReturn(Optional.of(lawyer));
        when(profileRepository.findByUserId(lawyer.getId())).thenReturn(Optional.of(profile));
        when(slotRepository.findByProfessionalId(profile.getId())).thenReturn(List.of());

        AvailabilityReplaceRequest request = new AvailabilityReplaceRequest(List.of(
                new AvailabilityReplaceRequest.SlotWindow("2026-12-09T10:00:00", "2026-12-09T11:00:00"),
                new AvailabilityReplaceRequest.SlotWindow("2026-12-09T10:30:00", "2026-12-09T11:30:00")));

        assertThatThrownBy(() -> schedulingService.replaceSlots(lawyer.getId(), request))
                .isInstanceOf(ApiException.class)
                .extracting(ex -> ((ApiException) ex).getStatus())
                .isEqualTo(HttpStatus.CONFLICT);
        verify(slotRepository, never()).deleteUnbooked(any());
    }

    @Test
    void bookedSlotCannotBeRequestedTwice() {
        AvailabilitySlot slot = openSlot();
        slot.markBooked();
        when(slotRepository.findByIdForUpdate(slot.getId())).thenReturn(Optional.of(slot));

        assertThatThrownBy(() -> schedulingService.requestMeeting(UUID.randomUUID(), slot.getId()))
                .isInstanceOf(ApiException.class)
                .extracting(ex -> ((ApiException) ex).getStatus())
                .isEqualTo(HttpStatus.CONFLICT);
        verify(meetingRepository, never()).save(any());
    }

    @Test
    void acceptGeneratesRoomCodeAndDeclineReleasesTheSlot() {
        User client = clientUser();
        User lawyer = professionalUser();
        ProfessionalProfile profile = profile(lawyer);
        AvailabilitySlot slot = openSlot();
        slot.setProfessional(profile);
        Meeting meeting = new Meeting();
        meeting.setId(UUID.randomUUID());
        meeting.setSlot(slot);
        meeting.setRequester(client);
        meeting.setProfessional(profile);
        meeting.setStatus(MeetingStatus.REQUESTED);
        meeting.setCreatedAt(Instant.now());
        when(meetingRepository.findDetailedById(meeting.getId())).thenReturn(Optional.of(meeting));

        var accepted = schedulingService.accept(lawyer.getId(), meeting.getId());
        assertThat(accepted.status()).isEqualTo(MeetingStatus.ACCEPTED);
        assertThat(accepted.roomCode()).isNotBlank();
        assertThat(slot.isBooked()).isFalse();

        meeting.setStatus(MeetingStatus.REQUESTED);
        slot.markBooked();
        var declined = schedulingService.decline(client.getId(), meeting.getId());
        assertThat(declined.status()).isEqualTo(MeetingStatus.DECLINED);
        assertThat(slot.isBooked()).isFalse();
    }

    @Test
    void reminderIsSentOnceInsideTheHalfHourWindow() {
        User client = clientUser();
        User lawyer = professionalUser();
        ProfessionalProfile profile = profile(lawyer);
        AvailabilitySlot slot = openSlot();
        slot.setProfessional(profile);
        slot.setStartTimeUtc(Instant.now().plus(10, ChronoUnit.MINUTES));
        slot.setEndTimeUtc(slot.getStartTimeUtc().plus(1, ChronoUnit.HOURS));
        Meeting meeting = new Meeting();
        meeting.setId(UUID.randomUUID());
        meeting.setSlot(slot);
        meeting.setRequester(client);
        meeting.setProfessional(profile);
        meeting.setStatus(MeetingStatus.ACCEPTED);
        meeting.setRoomCode("ROOM1234");
        meeting.setReminderSent(false);
        when(meetingRepository.findDueReminders(any(), any())).thenReturn(List.of(meeting));

        assertThat(schedulingService.sendDueReminders()).isEqualTo(1);
        assertThat(schedulingService.sendDueReminders()).isZero();
        assertThat(meeting.isReminderSent()).isTrue();
        verify(notificationGateway, times(2)).sendEmail(any(), any(), any());
    }

    private static User professionalUser() {
        User user = new User();
        user.setId(UUID.randomUUID());
        user.setFullName("Amina Rahman");
        user.setEmail("amina@rightly.local");
        user.setRole(Role.LAWYER);
        user.setVerificationStatus(VerificationStatus.VERIFIED);
        return user;
    }

    private static User clientUser() {
        User user = new User();
        user.setId(UUID.randomUUID());
        user.setFullName("Client");
        user.setEmail("client@rightly.local");
        user.setRole(Role.USER);
        user.setVerificationStatus(VerificationStatus.VERIFIED);
        return user;
    }

    private static ProfessionalProfile profile(User user) {
        ProfessionalProfile profile = new ProfessionalProfile();
        profile.setId(UUID.randomUUID());
        profile.setUser(user);
        profile.setDisplayName(user.getFullName());
        return profile;
    }

    private static AvailabilitySlot openSlot() {
        AvailabilitySlot slot = new AvailabilitySlot();
        slot.setId(UUID.randomUUID());
        slot.setStartTimeUtc(Instant.now().plus(1, ChronoUnit.DAYS));
        slot.setEndTimeUtc(slot.getStartTimeUtc().plus(1, ChronoUnit.HOURS));
        return slot;
    }
}
