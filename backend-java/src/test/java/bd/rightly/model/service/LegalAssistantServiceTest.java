package bd.rightly.model.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

import bd.rightly.controller.dto.AiConversationDetailResponse;
import bd.rightly.middleware.ApiException;
import bd.rightly.model.entity.AiConversation;
import bd.rightly.model.entity.AiMessage;
import bd.rightly.model.entity.AiSenderType;
import bd.rightly.model.entity.ProfessionalProfile;
import bd.rightly.model.entity.Role;
import bd.rightly.model.entity.User;
import bd.rightly.model.repository.AiConversationRepository;
import bd.rightly.model.repository.AiMessageRepository;
import bd.rightly.model.repository.ProfessionalProfileRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;

@ExtendWith(MockitoExtension.class)
class LegalAssistantServiceTest {

    @Mock
    private AiConversationRepository conversationRepository;

    @Mock
    private AiMessageRepository messageRepository;

    @Mock
    private ProfessionalProfileRepository profileRepository;

    private LegalAssistantService service;
    private UUID userId;

    @BeforeEach
    void setUp() {
        service = new LegalAssistantService(conversationRepository, messageRepository, profileRepository);
        userId = UUID.randomUUID();
    }

    @Test
    void getConversationIncludesPsychiatristWhenDistressFlagged() {
        UUID convId = UUID.randomUUID();
        AiConversation conversation = new AiConversation();
        conversation.setId(convId);
        conversation.setDistressFlagged(true);

        AiMessage msg = new AiMessage();
        msg.setId(UUID.randomUUID());
        msg.setSenderType(AiSenderType.USER);
        msg.setContent("I am scared and need help");

        ProfessionalProfile lawyer = profile(Role.LAWYER, "Adv. Rahim");
        ProfessionalProfile psychiatrist = profile(Role.PSYCHIATRIST, "Dr. Tasnim");

        when(conversationRepository.findByIdAndUserId(convId, userId)).thenReturn(Optional.of(conversation));
        when(messageRepository.findByConversationIdOrderByCreatedAtAsc(convId)).thenReturn(List.of(msg));
        when(profileRepository.search(eq(Role.LAWYER), any(), any(), any(), any(), any()))
                .thenReturn(new PageImpl<>(List.of(lawyer)));
        when(profileRepository.search(eq(Role.PSYCHIATRIST), any(), any(), any(), any(), any()))
                .thenReturn(new PageImpl<>(List.of(psychiatrist)));

        AiConversationDetailResponse detail = service.getConversation(userId, convId);
        assertThat(detail.distressFlagged()).isTrue();
        assertThat(detail.messages()).hasSize(1);
        assertThat(detail.recommendedProfessionals()).extracting("role")
                .containsExactly(Role.LAWYER, Role.PSYCHIATRIST);
    }

    @Test
    void getConversationThrowsNotFoundForOtherUsers() {
        UUID convId = UUID.randomUUID();
        when(conversationRepository.findByIdAndUserId(convId, userId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.getConversation(userId, convId))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("Conversation not found");
    }

    private static ProfessionalProfile profile(Role role, String name) {
        User u = new User();
        u.setId(UUID.randomUUID());
        u.setRole(role);
        ProfessionalProfile p = new ProfessionalProfile();
        p.setId(UUID.randomUUID());
        p.setUser(u);
        p.setDisplayName(name);
        p.setDistrict("Dhaka");
        p.setSpecialty("Family");
        p.setFeeBdt(1000);
        p.setLanguages("Bengali, English");
        return p;
    }
}