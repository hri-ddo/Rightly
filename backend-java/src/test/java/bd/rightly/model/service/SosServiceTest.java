package bd.rightly.model.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.contains;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import bd.rightly.controller.dto.SosAlertRequest;
import bd.rightly.model.entity.SosAlert;
import bd.rightly.model.entity.TrustedContact;
import bd.rightly.model.entity.User;
import bd.rightly.model.entity.VerificationStatus;
import bd.rightly.model.repository.SosAlertRepository;
import bd.rightly.model.repository.TrustedContactRepository;
import bd.rightly.model.repository.UserRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class SosServiceTest {

    @Mock
    private TrustedContactRepository contactRepository;

    @Mock
    private SosAlertRepository alertRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private NotificationGateway notificationGateway;

    private SosService sosService;
    private UUID userId;
    private User user;

    @BeforeEach
    void setUp() {
        sosService = new SosService(contactRepository, alertRepository, userRepository, notificationGateway);
        userId = UUID.randomUUID();
        user = new User();
        user.setId(userId);
        user.setFullName("Amina");
        user.setVerificationStatus(VerificationStatus.VERIFIED);
    }

    @Test
    void sosSmsContainsMapLink() {
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        TrustedContact contact = new TrustedContact();
        contact.setPhone("+8801700000000");
        contact.setName("Friend");
        when(contactRepository.findByUserIdOrderByCreatedAtAsc(userId)).thenReturn(List.of(contact));
        when(alertRepository.save(org.mockito.ArgumentMatchers.any()))
                .thenAnswer(inv -> {
                    SosAlert alert = inv.getArgument(0);
                    alert.setId(UUID.randomUUID());
                    return alert;
                });

        sosService.sendSos(userId, new SosAlertRequest(23.78, 90.41, null));

        ArgumentCaptor<String> smsCaptor = ArgumentCaptor.forClass(String.class);
        verify(notificationGateway).sendSms(anyString(), smsCaptor.capture());
        assertThat(smsCaptor.getValue()).contains("https://maps.google.com/?q=23.78,90.41");
    }

    @Test
    void sosSmsUsesTypedAddressWhenNoGeo() {
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        TrustedContact contact = new TrustedContact();
        contact.setPhone("+8801700000000");
        when(contactRepository.findByUserIdOrderByCreatedAtAsc(userId)).thenReturn(List.of(contact));
        when(alertRepository.save(org.mockito.ArgumentMatchers.any()))
                .thenAnswer(inv -> inv.getArgument(0));

        sosService.sendSos(userId, new SosAlertRequest(null, null, "Dhaka, Dhanmondi"));

        verify(notificationGateway).sendSms(anyString(), contains("Dhaka, Dhanmondi"));
    }
}