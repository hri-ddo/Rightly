package bd.rightly.model.repository;

import bd.rightly.model.entity.Message;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MessageRepository extends JpaRepository<Message, UUID> {

    @Query("""
            SELECT m FROM Message m
            JOIN FETCH m.sender
            WHERE m.thread.id = :threadId
            ORDER BY m.sentAt ASC
            """)
    List<Message> findByThreadId(@Param("threadId") UUID threadId);

    Optional<Message> findFirstByThread_IdOrderBySentAtDesc(UUID threadId);
}
