package bd.rightly.model.repository;

import bd.rightly.model.entity.ContentReport;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ContentReportRepository extends JpaRepository<ContentReport, UUID> {

    long countByPostId(UUID postId);

    boolean existsByPostIdAndReporterId(UUID postId, UUID reporterId);
}