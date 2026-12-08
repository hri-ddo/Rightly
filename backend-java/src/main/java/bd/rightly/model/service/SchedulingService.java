package bd.rightly.model.service;

import bd.rightly.controller.dto.AvailabilityReplaceRequest;
import bd.rightly.controller.dto.AvailabilitySlotResponse;
import bd.rightly.controller.dto.MeetingResponse;
import bd.rightly.middleware.ApiException;
import bd.rightly.model.entity.AvailabilitySlot;
import bd.rightly.model.entity.Meeting;
import bd.rightly.model.entity.MeetingStatus;
import bd.rightly.model.entity.ProfessionalProfile;
import bd.rightly.model.entity.Role;
import bd.rightly.model.entity.User;
import bd.rightly.model.repository.AvailabilitySlotRepository;
import bd.rightly.model.repository.MeetingRepository;
import bd.rightly.model.repository.ProfessionalProfileRepository;
import bd.rightly.model.repository.UserRepository;
import java.security.SecureRandom;
import java.time.DateTimeException;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SchedulingService {

    public static final ZoneId DHAKA = ZoneId.of("Asia/Dhaka");
    private static final DateTimeFormatter DHAKA_FORMAT = DateTimeFormatter.ISO_OFFSET_DATE_TIME;
    private static final Duration REMINDER_LEAD = Duration.ofMinutes(30);
    private static final String ROOM_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    private static final Logger log = LoggerFactory.getLogger(SchedulingService.class);
    private final SecureRandom random = new SecureRandom();

    private final AvailabilitySlotRepository slotRepository;
    private final MeetingRepository meetingRepository;
    private final ProfessionalProfileRepository profileRepository;
    private final UserRepository userRepository;
    private final NotificationGateway notificationGateway;
    private final AppNotificationService appNotifications;

    public SchedulingService(
            AvailabilitySlotRepository slotRepository,
            MeetingRepository meetingRepository,
            ProfessionalProfileRepository profileRepository,
            UserRepository userRepository,
            NotificationGateway notificationGateway,
            AppNotificationService appNotifications) {
        this.slotRepository = slotRepository;
        this.meetingRepository = meetingRepository;
        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
        this.notificationGateway = notificationGateway;
        this.appNotifications = appNotifications;
    }

    @Transactional
    public List<AvailabilitySlotResponse> replaceSlots(UUID userId, AvailabilityReplaceRequest request) {
        ProfessionalProfile profile = requireOwnProfile(userId);
        List<AvailabilitySlot> booked = slotRepository.findByProfessionalId(profile.getId()).stream()
                .filter(AvailabilitySlot::isBooked)
                .toList();
        booked.forEach(slot -> slot.getProfessional().getId());
        List<ParsedWindow> windows = parseWindows(request.slots());
        for (int i = 0; i < windows.size(); i++) {
            for (int j = i + 1; j < windows.size(); j++) {
                if (overlaps(windows.get(i).start(), windows.get(i).end(), windows.get(j).start(), windows.get(j).end())) {
                    throw new ApiException(HttpStatus.CONFLICT, "Those hours overlap. Adjust them and save again.");
                }
            }
            ParsedWindow window = windows.get(i);
            for (AvailabilitySlot held : booked) {
                if (held.overlaps(window.start(), window.end())) {
                    throw new ApiException(
                            HttpStatus.CONFLICT, "A booked hour is already on the calendar. Leave that time alone.");
                }
            }
        }
        slotRepository.deleteUnbooked(profile.getId());
        List<AvailabilitySlot> saved = new ArrayList<>();
        for (ParsedWindow window : windows) {
            AvailabilitySlot slot = new AvailabilitySlot();
            slot.setProfessional(profile);
            slot.setStartTimeUtc(window.start());
            slot.setEndTimeUtc(window.end());
            slot.setBooked(false);
            saved.add(slotRepository.save(slot));
        }
        List<AvailabilitySlotResponse> responses = new ArrayList<>();
        booked.forEach(slot -> responses.add(toSlotResponse(slot)));
        saved.forEach(slot -> responses.add(toSlotResponse(slot)));
        responses.sort((a, b) -> a.startTimeUtc().compareTo(b.startTimeUtc()));
        return responses;
    }

    @Transactional(readOnly = true)
    public List<AvailabilitySlotResponse> listForProfessional(UUID professionalId) {
        if (!profileRepository.existsById(professionalId)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Professional not found");
        }
        return slotRepository.findByProfessionalId(professionalId).stream()
                .map(this::toSlotResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AvailabilitySlotResponse> listMine(UUID userId) {
        ProfessionalProfile profile = requireOwnProfile(userId);
        return listForProfessional(profile.getId());
    }

    @Transactional
    public MeetingResponse requestMeeting(UUID requesterId, UUID slotId) {
        AvailabilitySlot slot = slotRepository
                .findByIdForUpdate(slotId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "That hour is no longer listed"));
        if (slot.isBooked()) {
            throw new ApiException(HttpStatus.CONFLICT, "That hour is already booked");
        }
        if (!slot.getEndTimeUtc().isAfter(Instant.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "That hour has already ended");
        }
        User requester = userRepository
                .findById(requesterId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        if (!requester.isVerified()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Verify your identity before booking");
        }
        if (slot.getProfessional().getUser().getId().equals(requesterId)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "You cannot book your own hour");
        }
        slot.markBooked();
        Meeting meeting = new Meeting();
        meeting.setSlot(slot);
        meeting.setRequester(requester);
        meeting.setProfessional(slot.getProfessional());
        meeting.setStatus(MeetingStatus.REQUESTED);
        meeting.setReminderSent(false);
        meeting.setCreatedAt(Instant.now());
        Meeting saved = meetingRepository.save(meeting);
        User professional = slot.getProfessional().getUser();
        appNotifications.recordForPair(
                professional.getId(),
                requesterId,
                requester.getFullName(),
                "Requested an hour with you");
        return toMeetingResponse(saved);
    }

    @Transactional
    public MeetingResponse accept(UUID userId, UUID meetingId) {
        Meeting meeting = requireMeeting(meetingId);
        if (!meeting.getProfessional().getUser().getId().equals(userId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only the professional can accept this request");
        }
        if (meeting.getStatus() != MeetingStatus.REQUESTED) {
            throw new ApiException(HttpStatus.CONFLICT, "This request is no longer waiting");
        }
        meeting.accept(roomCode());
        User professional = meeting.getProfessional().getUser();
        appNotifications.recordForPair(
                meeting.getRequester().getId(),
                professional.getId(),
                professional.getFullName(),
                "Accepted your meeting");
        return toMeetingResponse(meeting);
    }

    @Transactional
    public MeetingResponse decline(UUID userId, UUID meetingId) {
        Meeting meeting = requireMeeting(meetingId);
        boolean professional = meeting.getProfessional().getUser().getId().equals(userId);
        boolean requester = meeting.getRequester().getId().equals(userId);
        if (!professional && !requester) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You are not part of this meeting");
        }
        if (meeting.getStatus() != MeetingStatus.REQUESTED) {
            throw new ApiException(HttpStatus.CONFLICT, "This request is no longer waiting");
        }
        meeting.decline();
        if (meeting.getSlot() != null) {
            meeting.getSlot().release();
        }
        User actor = professional ? meeting.getProfessional().getUser() : meeting.getRequester();
        User other = professional ? meeting.getRequester() : meeting.getProfessional().getUser();
        appNotifications.recordForPair(
                other.getId(),
                actor.getId(),
                actor.getFullName(),
                professional ? "Declined your meeting" : "Cancelled the meeting request");
        return toMeetingResponse(meeting);
    }

    @Transactional(readOnly = true)
    public List<MeetingResponse> listMeetings(UUID userId) {
        return meetingRepository.findForUser(userId).stream().map(this::toMeetingResponse).toList();
    }

    @Transactional(readOnly = true)
    public MeetingResponse getMeeting(UUID userId, UUID meetingId) {
        Meeting meeting = requireMeeting(meetingId);
        boolean professional = meeting.getProfessional().getUser().getId().equals(userId);
        boolean requester = meeting.getRequester().getId().equals(userId);
        if (!professional && !requester) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You are not part of this meeting");
        }
        return toMeetingResponse(meeting);
    }

    @Transactional
    public int sendDueReminders() {
        Instant now = Instant.now();
        List<Meeting> due = meetingRepository.findDueReminders(now.minus(Duration.ofMinutes(1)), now.plus(REMINDER_LEAD));
        int sent = 0;
        for (Meeting meeting : due) {
            if (meeting.isReminderSent()) {
                continue;
            }
            try {
                remind(meeting);
                meeting.setReminderSent(true);
                sent++;
            } catch (RuntimeException ex) {
                log.warn("Reminder failed for meeting {}: {}", meeting.getId(), ex.getMessage());
            }
        }
        return sent;
    }

    public static Instant parseDhaka(String raw) {
        String value = raw == null ? "" : raw.trim();
        if (value.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Each hour needs a start and an end");
        }
        try {
            if (value.endsWith("Z") || value.matches(".*[+-]\\d\\d:\\d\\d$")) {
                return OffsetDateTime.parse(value).toInstant();
            }
            return LocalDateTime.parse(value).atZone(DHAKA).toInstant();
        } catch (DateTimeException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Use a Bangladesh date and time");
        }
    }

    private void remind(Meeting meeting) {
        String when = meeting.getSlot() == null ? "soon" : formatDhaka(meeting.getSlot().getStartTimeUtc());
        String body = "Your Rightly meeting starts at " + when + " (Bangladesh time). Room " + meeting.getRoomCode() + ".";
        User requester = meeting.getRequester();
        User professional = meeting.getProfessional().getUser();
        notify(requester, "Rightly meeting reminder", body);
        notify(professional, "Rightly meeting reminder", body);
    }

    private void notify(User user, String subject, String body) {
        if (user.getEmail() != null && !user.getEmail().isBlank()) {
            notificationGateway.sendEmail(user.getEmail(), subject, body);
        } else if (user.getPhone() != null && !user.getPhone().isBlank()) {
            notificationGateway.sendSms(user.getPhone(), body);
        }
    }

    private ProfessionalProfile requireOwnProfile(UUID userId) {
        User user = userRepository
                .findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        if (user.getRole() != Role.LAWYER && user.getRole() != Role.PSYCHIATRIST) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only professionals publish hours");
        }
        return profileRepository
                .findByUserId(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Save your directory profile before setting hours"));
    }

    private Meeting requireMeeting(UUID meetingId) {
        return meetingRepository
                .findDetailedById(meetingId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Meeting not found"));
    }

    private List<ParsedWindow> parseWindows(List<AvailabilityReplaceRequest.SlotWindow> slots) {
        List<ParsedWindow> windows = new ArrayList<>();
        for (AvailabilityReplaceRequest.SlotWindow slot : slots) {
            Instant start = parseDhaka(slot.start());
            Instant end = parseDhaka(slot.end());
            if (!end.isAfter(start)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "An hour must end after it starts");
            }
            windows.add(new ParsedWindow(start, end));
        }
        return windows;
    }

    private static boolean overlaps(Instant start, Instant end, Instant otherStart, Instant otherEnd) {
        return start.isBefore(otherEnd) && end.isAfter(otherStart);
    }

    private String roomCode() {
        StringBuilder code = new StringBuilder(8);
        for (int i = 0; i < 8; i++) {
            code.append(ROOM_ALPHABET.charAt(random.nextInt(ROOM_ALPHABET.length())));
        }
        return code.toString();
    }

    private AvailabilitySlotResponse toSlotResponse(AvailabilitySlot slot) {
        return new AvailabilitySlotResponse(
                slot.getId(),
                slot.getProfessional().getId(),
                slot.getStartTimeUtc(),
                slot.getEndTimeUtc(),
                formatDhaka(slot.getStartTimeUtc()),
                formatDhaka(slot.getEndTimeUtc()),
                slot.isBooked());
    }

    private MeetingResponse toMeetingResponse(Meeting meeting) {
        AvailabilitySlot slot = meeting.getSlot();
        return new MeetingResponse(
                meeting.getId(),
                slot == null ? null : slot.getId(),
                meeting.getRequester().getId(),
                meeting.getRequester().getFullName(),
                meeting.getProfessional().getId(),
                meeting.getProfessional().getUser().getId(),
                meeting.getProfessional().getDisplayName(),
                meeting.getStatus(),
                meeting.getRoomCode(),
                slot == null ? null : slot.getStartTimeUtc(),
                slot == null ? null : formatDhaka(slot.getStartTimeUtc()),
                slot == null ? null : slot.getEndTimeUtc(),
                slot == null ? null : formatDhaka(slot.getEndTimeUtc()),
                meeting.isReminderSent(),
                meeting.getCreatedAt());
    }

    private static String formatDhaka(Instant instant) {
        return DHAKA_FORMAT.format(instant.atZone(DHAKA));
    }

    private record ParsedWindow(Instant start, Instant end) {
    }
}
