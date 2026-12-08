package bd.rightly.model.repository;

import bd.rightly.model.entity.GoogleCalendarLink;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GoogleCalendarLinkRepository extends JpaRepository<GoogleCalendarLink, UUID> {}
