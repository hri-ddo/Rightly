package bd.rightly.controller;

import bd.rightly.controller.dto.CreateThreadRequest;
import bd.rightly.controller.dto.MessageResponse;
import bd.rightly.controller.dto.SendMessageRequest;
import bd.rightly.controller.dto.ThreadResponse;
import bd.rightly.model.service.MessagingService;
import bd.rightly.util.SecurityUtils;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/threads")
public class MessageController {

    private final MessagingService messagingService;

    public MessageController(MessagingService messagingService) {
        this.messagingService = messagingService;
    }

    @PostMapping
    public ThreadResponse open(@Valid @RequestBody CreateThreadRequest request) {
        return messagingService.openPair(SecurityUtils.requireUserId(), request.participantId());
    }

    @GetMapping
    public List<ThreadResponse> list() {
        return messagingService.listThreads(SecurityUtils.requireUserId());
    }

    @GetMapping("/{id}/messages")
    public List<MessageResponse> messages(@PathVariable UUID id) {
        return messagingService.listMessages(SecurityUtils.requireUserId(), id);
    }

    @PostMapping("/{id}/messages")
    public MessageResponse send(@PathVariable UUID id, @Valid @RequestBody SendMessageRequest request) {
        return messagingService.send(SecurityUtils.requireUserId(), id, request.body());
    }
}
