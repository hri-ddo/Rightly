package bd.rightly.controller;

import bd.rightly.controller.dto.AiConversationDetailResponse;
import bd.rightly.controller.dto.AiConversationResponse;
import bd.rightly.model.service.LegalAssistantService;
import bd.rightly.util.SecurityUtils;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/assistant")
public class LegalAssistantController {

    private final LegalAssistantService legalAssistantService;

    public LegalAssistantController(LegalAssistantService legalAssistantService) {
        this.legalAssistantService = legalAssistantService;
    }

    @GetMapping("/conversations")
    public List<AiConversationResponse> listConversations() {
        return legalAssistantService.listConversations(SecurityUtils.requireUserId());
    }

    @GetMapping("/conversations/{id}")
    public AiConversationDetailResponse getConversation(@PathVariable UUID id) {
        return legalAssistantService.getConversation(SecurityUtils.requireUserId(), id);
    }
}