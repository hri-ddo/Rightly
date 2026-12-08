package bd.rightly.model.repository;

import bd.rightly.model.entity.Meeting;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MeetingRepository extends JpaRepository<Meeting, UUID> {

    @Query("""
            SELECT m FROM Meeting m
            JOIN FETCH m.requester
            JOIN FETCH m.professional p
            JOIN FETCH p.user
            LEFT JOIN FETCH m.slot
            WHERE m.requester.id = :userId OR p.user.id = :userId
            ORDER BY m.createdAt DESC
            """)
    List<Meeting> findForUser(@Param("userId") UUID userId);

    @Query("""
            SELECT m FROM Meeting m
            JOIN FETCH m.requester
            JOIN FETCH m.professional p
            JOIN FETCH p.user
            LEFT JOIN FETCH m.slot
            WHERE m.id = :id
            """)
    Optional<Meeting> findDetailedById(@Param("id") UUID id);

    @Query("""
            SELECT m FROM Meeting m
            JOIN FETCH m.requester
            JOIN FETCH m.professional p
            JOIN FETCH p.user
            JOIN FETCH m.slot s
            WHERE m.status = bd.rightly.model.entity.MeetingStatus.ACCEPTED
              AND m.reminderSent = false
              AND s.startTimeUtc > :notBefore
              AND s.startTimeUtc <= :until
            """)
    List<Meeting> findDueReminders(@Param("notBefore") Instant notBefore, @Param("until") Instant until);
}
