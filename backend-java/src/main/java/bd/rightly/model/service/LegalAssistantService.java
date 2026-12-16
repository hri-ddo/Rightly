package bd.rightly.model.service;

import bd.rightly.controller.dto.AiConversationDetailResponse;
import bd.rightly.controller.dto.AiConversationResponse;
import bd.rightly.controller.dto.AiMessageResponse;
import bd.rightly.controller.dto.ProfessionalProfileResponse;
import bd.rightly.middleware.ApiException;
import bd.rightly.model.entity.AiConversation;
import bd.rightly.model.entity.AiMessage;
import bd.rightly.model.entity.ProfessionalProfile;
import bd.rightly.model.entity.Role;
import bd.rightly.model.repository.AiConversationRepository;
import bd.rightly.model.repository.AiMessageRepository;
import bd.rightly.model.repository.ProfessionalProfileRepository;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LegalAssistantService {

    private final AiConversationRepository conversationRepository;
    private final AiMessageRepository messageRepository;
    private final ProfessionalProfileRepository profileRepository;

    public LegalAssistantService(
            AiConversationRepository conversationRepository,
            AiMessageRepository messageRepository,
            ProfessionalProfileRepository profileRepository) {
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
        this.profileRepository = profileRepository;
    }

    @Transactional(readOnly = true)
    public List<AiConversationResponse> listConversations(UUID userId) {
        return conversationRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(c -> {
                    List<AiMessage> messages = messageRepository.findByConversationIdOrderByCreatedAtAsc(c.getId());
                    String preview = messages.isEmpty() ? null : truncate(messages.getFirst().getContent(), 120);
                    return new AiConversationResponse(c.getId(), c.isDistressFlagged(), c.getCreatedAt(), preview);
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public AiConversationDetailResponse getConversation(UUID userId, UUID conversationId) {
        AiConversation conversation = conversationRepository
                .findByIdAndUserId(conversationId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Conversation not found"));
        List<AiMessageResponse> messages = messageRepository
                .findByConversationIdOrderByCreatedAtAsc(conversationId)
                .stream()
                .map(m -> new AiMessageResponse(
                        m.getId(), m.getSenderType(), m.getContent(), m.getCitationsJson(), m.getCreatedAt()))
                .toList();
        List<ProfessionalProfileResponse> recommendations = recommendProfessionals(conversation.isDistressFlagged());
        return new AiConversationDetailResponse(
                conversation.getId(),
                conversation.isDistressFlagged(),
                conversation.getCreatedAt(),
                messages,
                recommendations);
    }

    @Transactional(readOnly = true)
    public List<ProfessionalProfileResponse> recommendProfessionals(boolean includePsychiatrist) {
        List<ProfessionalProfileResponse> out = new ArrayList<>();
        profileRepository
                .search(Role.LAWYER, null, null, null, null, PageRequest.of(0, 2))
                .getContent()
                .stream()
                .map(LegalAssistantService::toProfileResponse)
                .forEach(out::add);
        if (includePsychiatrist) {
            profileRepository
                    .search(Role.PSYCHIATRIST, null, null, null, null, PageRequest.of(0, 2))
                    .getContent()
                    .stream()
                    .map(LegalAssistantService::toProfileResponse)
                    .forEach(out::add);
        }
        return out;
    }

    private static ProfessionalProfileResponse toProfileResponse(ProfessionalProfile profile) {
        return new ProfessionalProfileResponse(
                profile.getId(),
                profile.getUser().getId(),
                profile.getDisplayName(),
                profile.getDistrict(),
                profile.getSpecialty(),
                profile.getFeeBdt(),
                profile.getLanguages(),
                profile.getBio(),
                profile.getUser().getRole());
    }

    private static String truncate(String text, int max) {
        if (text == null) return null;
        String trimmed = text.trim();
        return trimmed.length() <= max ? trimmed : trimmed.substring(0, max - 1) + "…";
    }
}