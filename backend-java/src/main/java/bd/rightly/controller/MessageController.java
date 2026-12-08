package bd.rightly.controller;

import bd.rightly.controller.dto.CreateThreadRequest;
import bd.rightly.controller.dto.MessageResponse;
import bd.rightly.controller.dto.SendMessageRequest;
import bd.rightly.controller.dto.ThreadResponse;
import bd.rightly.model.service.MessagingService;
import bd.rightly.model.service.MessagingService.AttachmentFile;
import bd.rightly.util.SecurityUtils;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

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

    @PostMapping(path = "/{id}/messages", consumes = MediaType.APPLICATION_JSON_VALUE)
    public MessageResponse send(@PathVariable UUID id, @Valid @RequestBody SendMessageRequest request) {
        return messagingService.send(SecurityUtils.requireUserId(), id, request.body());
    }

    @PostMapping(path = "/{id}/messages", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public MessageResponse sendWithAttachment(
            @PathVariable UUID id,
            @RequestParam(value = "body", required = false) String body,
            @RequestParam("file") MultipartFile file) {
        return messagingService.send(SecurityUtils.requireUserId(), id, body, file);
    }

    @GetMapping("/{id}/messages/{messageId}/attachment")
    public ResponseEntity<InputStreamResource> attachment(@PathVariable UUID id, @PathVariable UUID messageId) {
        AttachmentFile file = messagingService.openAttachment(SecurityUtils.requireUserId(), id, messageId);
        String disposition = (file.contentType() != null && file.contentType().startsWith("image/") ? "inline" : "attachment")
                + "; filename=\"" + file.fileName().replace("\"", "") + "\"";
        ResponseEntity.BodyBuilder builder = ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition)
                .contentType(MediaType.parseMediaType(
                        file.contentType() == null ? MediaType.APPLICATION_OCTET_STREAM_VALUE : file.contentType()));
        if (file.sizeBytes() >= 0) {
            builder.contentLength(file.sizeBytes());
        }
        return builder.body(new InputStreamResource(file.stream()));
    }
}
