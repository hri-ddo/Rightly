package bd.rightly.model.repository;

import bd.rightly.model.entity.AppNotification;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AppNotificationRepository extends JpaRepository<AppNotification, UUID> {

    List<AppNotification> findTop20ByRecipient_IdOrderByCreatedAtDesc(UUID recipientId);

    long countByRecipient_IdAndReadAtIsNull(UUID recipientId);

    Optional<AppNotification> findByRecipient_IdAndHrefAndReadAtIsNull(UUID recipientId, String href);

    List<AppNotification> findByRecipient_IdAndReadAtIsNull(UUID recipientId);
}
