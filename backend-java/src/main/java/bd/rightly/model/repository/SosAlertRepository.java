package bd.rightly.model.repository;

import bd.rightly.model.entity.SosAlert;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SosAlertRepository extends JpaRepository<SosAlert, UUID> {
}