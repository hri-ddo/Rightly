package bd.rightly.model.repository;

import bd.rightly.model.entity.LegalDocument;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LegalDocumentRepository extends JpaRepository<LegalDocument, UUID> {
}