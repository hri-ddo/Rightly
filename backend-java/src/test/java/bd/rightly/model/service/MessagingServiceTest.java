package bd.rightly.model.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import bd.rightly.controller.dto.ThreadResponse;
import bd.rightly.model.entity.Message;
import bd.rightly.model.entity.Thread;
import bd.rightly.model.entity.User;
import bd.rightly.model.entity.VerificationStatus;
import bd.rightly.model.repository.MessageRepository;
import bd.rightly.model.repository.ProfessionalProfileRepository;
import bd.rightly.model.repository.ThreadRepository;
import bd.rightly.model.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;
import org.springframework.mock.web.MockMultipartFile;

@ExtendWith(MockitoExtension.class)
class MessagingServiceTest {

    private static final UUID LOW = UUID.fromString("00000000-0000-0000-0000-000000000001");
    private static final UUID HIGH = UUID.fromString("00000000-0000-0000-0000-000000000002");

    @Mock
    private ThreadRepository threadRepository;

    @Mock
    private MessageRepository messageRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private ProfessionalProfileRepository profileRepository;

    @Mock
    private StringRedisTemplate redisTemplate;

    @Mock
    private ValueOperations<String, String> valueOperations;

    @Mock
    private NotificationGateway notificationGateway;

    @Mock
    private WebPushGateway webPushGateway;

    @Mock
    private MessagePush messagePush;

    @Mock
    private ObjectStorage objectStorage;

    @Mock
    private AppNotificationService appNotifications;

    private MessagingService messagingService;
    private User lowUser;
    private User highUser;

    @BeforeEach
    void setUp() {
        ObjectMapper objectMapper = new ObjectMapper().registerModule(new JavaTimeModule());
        messagingService = new MessagingService(
                threadRepository,
                messageRepository,
                userRepository,
                profileRepository,
                redisTemplate,
                notificationGateway,
                webPushGateway,
                messagePush,
                objectMapper,
                objectStorage,
                appNotifications);
        lowUser = verifiedUser(LOW, "ada@rightly.local", null);
        highUser = verifiedUser(HIGH, "bo@rightly.local", null);
    }

    @Test
    void pairThreadIsTheSameRegardlessOfWhoOpensIt() {
        Thread existing = new Thread();
        existing.setId(UUID.randomUUID());
        existing.setParticipantA(lowUser);
        existing.setParticipantB(highUser);
        when(userRepository.findById(LOW)).thenReturn(Optional.of(lowUser));
        when(userRepository.findById(HIGH)).thenReturn(Optional.of(highUser));
        when(threadRepository.findPair(LOW, HIGH)).thenReturn(Optional.empty(), Optional.of(existing));
        when(threadRepository.saveAndFlush(any(Thread.class))).thenAnswer(invocation -> {
            Thread thread = invocation.getArgument(0);
            thread.setId(existing.getId());
            return thread;
        });
        when(profileRepository.findByUserId(any())).thenReturn(Optional.empty());
        when(messageRepository.findFirstByThread_IdOrderBySentAtDesc(any())).thenReturn(Optional.empty());

        ThreadResponse first = messagingService.openPair(HIGH, LOW);
        ThreadResponse second = messagingService.openPair(LOW, HIGH);

        assertThat(first.id()).isEqualTo(second.id());
        assertThat(first.otherUserId()).isEqualTo(LOW);
        assertThat(second.otherUserId()).isEqualTo(HIGH);
        verify(threadRepository, times(1)).saveAndFlush(any(Thread.class));
    }

    @Test
    void closedRecipientGetsOneOfflineNotice() {
        Thread thread = new Thread();
        thread.setId(UUID.randomUUID());
        thread.setParticipantA(lowUser);
        thread.setParticipantB(highUser);
        when(userRepository.findById(LOW)).thenReturn(Optional.of(lowUser));
        when(threadRepository.findDetailedById(thread.getId())).thenReturn(Optional.of(thread));
        when(messageRepository.save(any(Message.class))).thenAnswer(invocation -> {
            Message message = invocation.getArgument(0);
            message.setId(UUID.randomUUID());
            return message;
        });
        when(redisTemplate.hasKey("rightly:presence:" + HIGH)).thenReturn(false);

        messagingService.send(LOW, thread.getId(), "Are you free tomorrow?");

        verify(notificationGateway, times(1))
                .sendEmail("bo@rightly.local", "New Rightly message", "You have a new Rightly message: Are you free tomorrow?");
        verify(notificationGateway, never()).sendSms(any(), any());
        verify(webPushGateway, times(1)).push(any(), any(), any());
        verify(messagePush, times(1)).push(any(), any());
    }

    @Test
    void onlineRecipientIsNotEmailed() {
        Thread thread = new Thread();
        thread.setId(UUID.randomUUID());
        thread.setParticipantA(lowUser);
        thread.setParticipantB(highUser);
        when(userRepository.findById(LOW)).thenReturn(Optional.of(lowUser));
        when(threadRepository.findDetailedById(thread.getId())).thenReturn(Optional.of(thread));
        when(messageRepository.save(any(Message.class))).thenAnswer(invocation -> {
            Message message = invocation.getArgument(0);
            message.setId(UUID.randomUUID());
            return message;
        });
        when(redisTemplate.hasKey("rightly:presence:" + HIGH)).thenReturn(true);

        messagingService.send(LOW, thread.getId(), "I am here");

        verify(notificationGateway, never()).sendEmail(any(), any(), any());
        verify(notificationGateway, never()).sendSms(any(), any());
        verify(messagePush, times(2)).push(any(), any());
    }

    @Test
    void attachmentOnlyMessageStoresTheFile() {
        Thread thread = new Thread();
        thread.setId(UUID.randomUUID());
        thread.setParticipantA(lowUser);
        thread.setParticipantB(highUser);
        when(userRepository.findById(LOW)).thenReturn(Optional.of(lowUser));
        when(threadRepository.findDetailedById(thread.getId())).thenReturn(Optional.of(thread));
        when(messageRepository.save(any(Message.class))).thenAnswer(invocation -> {
            Message message = invocation.getArgument(0);
            message.setId(UUID.randomUUID());
            return message;
        });
        when(redisTemplate.hasKey("rightly:presence:" + HIGH)).thenReturn(true);

        var file = new MockMultipartFile("file", "note.pdf", "application/pdf", new byte[] {1, 2, 3});
        var response = messagingService.send(LOW, thread.getId(), "  ", file);

        assertThat(response.body()).isEmpty();
        assertThat(response.attachment().fileName()).isEqualTo("note.pdf");
        assertThat(response.attachment().contentType()).isEqualTo("application/pdf");
        assertThat(response.attachment().sizeBytes()).isEqualTo(3);
        verify(objectStorage).put(any(), any(), org.mockito.ArgumentMatchers.eq(3L), org.mockito.ArgumentMatchers.eq("application/pdf"));
    }

    private static User verifiedUser(UUID id, String email, String phone) {
        User user = new User();
        user.setId(id);
        user.setFullName("Member " + id);
        user.setEmail(email);
        user.setPhone(phone);
        user.setVerificationStatus(VerificationStatus.VERIFIED);
        return user;
    }
}
