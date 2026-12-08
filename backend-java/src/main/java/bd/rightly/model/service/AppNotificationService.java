package bd.rightly.model.service;

import bd.rightly.controller.dto.NotificationResponse;
import bd.rightly.middleware.ApiException;
import bd.rightly.model.entity.AppNotification;
import bd.rightly.model.entity.User;
import bd.rightly.model.repository.AppNotificationRepository;
import bd.rightly.model.repository.ThreadRepository;
import bd.rightly.model.repository.UserRepository;
import java.time.Instant;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AppNotificationService {

    private final AppNotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final ThreadRepository threadRepository;

    public AppNotificationService(
            AppNotificationRepository notificationRepository,
            UserRepository userRepository,
            ThreadRepository threadRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.threadRepository = threadRepository;
    }

    @Transactional
    public void record(UUID recipientId, String title, String body, String href) {
        String safeTitle = clip(title, 160, "Rightly");
        String safeBody = clip(body, 280, "");
        notificationRepository
                .findByRecipient_IdAndHrefAndReadAtIsNull(recipientId, href)
                .ifPresentOrElse(
                        existing -> {
                            existing.setTitle(safeTitle);
                            existing.setBody(safeBody);
                            existing.setCreatedAt(Instant.now());
                        },
                        () -> {
                            User recipient = userRepository
                                    .findById(recipientId)
                                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
                            AppNotification created = new AppNotification();
                            created.setRecipient(recipient);
                            created.setTitle(safeTitle);
                            created.setBody(safeBody);
                            created.setHref(href);
                            created.setCreatedAt(Instant.now());
                            notificationRepository.save(created);
                        });
    }

    @Transactional
    public void recordForPair(UUID recipientId, UUID otherUserId, String title, String body) {
        record(recipientId, title, body, threadHref(recipientId, otherUserId));
    }

    @Transactional(readOnly = true)
    public NotificationResponse.Inbox inbox(UUID userId) {
        var items = notificationRepository.findTop20ByRecipient_IdOrderByCreatedAtDesc(userId).stream()
                .map(this::toResponse)
                .toList();
        long unread = notificationRepository.countByRecipient_IdAndReadAtIsNull(userId);
        return new NotificationResponse.Inbox(unread, items);
    }

    @Transactional
    public void markRead(UUID userId, UUID notificationId) {
        AppNotification notification = notificationRepository
                .findById(notificationId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Notification not found"));
        if (!userId.equals(notification.getRecipient().getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "That notification is not yours");
        }
        if (notification.getReadAt() == null) {
            notification.setReadAt(Instant.now());
        }
    }

    @Transactional
    public void markAllRead(UUID userId) {
        Instant now = Instant.now();
        for (AppNotification notification : notificationRepository.findByRecipient_IdAndReadAtIsNull(userId)) {
            notification.setReadAt(now);
        }
    }

    private String threadHref(UUID left, UUID right) {
        UUID first = left.compareTo(right) < 0 ? left : right;
        UUID second = first.equals(left) ? right : left;
        return threadRepository
                .findPair(first, second)
                .map(thread -> "/threads/" + thread.getId())
                .orElse("/threads");
    }

    private NotificationResponse toResponse(AppNotification notification) {
        return new NotificationResponse(
                notification.getId(),
                notification.getTitle(),
                notification.getBody(),
                notification.getHref(),
                notification.getCreatedAt(),
                notification.getReadAt() == null);
    }

    private static String clip(String value, int max, String fallback) {
        String trimmed = value == null ? "" : value.trim();
        if (trimmed.isEmpty()) {
            return fallback;
        }
        if (trimmed.length() <= max) {
            return trimmed;
        }
        return trimmed.substring(0, max - 1) + "…";
    }
}
