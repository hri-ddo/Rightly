package bd.rightly.model.repository;

import bd.rightly.model.entity.EvidenceItem;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EvidenceItemRepository extends JpaRepository<EvidenceItem, UUID> {

    List<EvidenceItem> findByUserIdOrderByCreatedAtDesc(UUID userId);
}