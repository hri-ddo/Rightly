package bd.rightly.controller;

import bd.rightly.controller.dto.NotificationResponse;
import bd.rightly.model.service.AppNotificationService;
import bd.rightly.util.SecurityUtils;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final AppNotificationService notificationService;

    public NotificationController(AppNotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public NotificationResponse.Inbox inbox() {
        return notificationService.inbox(SecurityUtils.requireUserId());
    }

    @PostMapping("/{id}/read")
    public void markRead(@PathVariable UUID id) {
        notificationService.markRead(SecurityUtils.requireUserId(), id);
    }

    @PostMapping("/read-all")
    public void markAllRead() {
        notificationService.markAllRead(SecurityUtils.requireUserId());
    }
}
