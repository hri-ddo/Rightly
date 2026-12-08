package bd.rightly.controller.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record NotificationResponse(
        UUID id, String title, String body, String href, Instant createdAt, boolean unread) {

    public record Inbox(long unreadCount, List<NotificationResponse> items) {}
}
