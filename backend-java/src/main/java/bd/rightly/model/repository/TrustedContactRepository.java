package bd.rightly.model.repository;

import bd.rightly.model.entity.TrustedContact;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TrustedContactRepository extends JpaRepository<TrustedContact, UUID> {

    List<TrustedContact> findByUserIdOrderByCreatedAtAsc(UUID userId);

    Optional<TrustedContact> findByIdAndUserId(UUID id, UUID userId);
}