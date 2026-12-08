package bd.rightly.model.repository;

import bd.rightly.model.entity.Thread;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ThreadRepository extends JpaRepository<Thread, UUID> {

    @Query("""
            SELECT t FROM Thread t
            JOIN FETCH t.participantA
            JOIN FETCH t.participantB
            WHERE t.participantA.id = :a AND t.participantB.id = :b
            """)
    Optional<Thread> findPair(@Param("a") UUID participantA, @Param("b") UUID participantB);

    @Query("""
            SELECT DISTINCT t FROM Thread t
            JOIN FETCH t.participantA
            JOIN FETCH t.participantB
            WHERE t.participantA.id = :userId OR t.participantB.id = :userId
            ORDER BY t.createdAt DESC
            """)
    List<Thread> findForUser(@Param("userId") UUID userId);

    @Query("""
            SELECT t FROM Thread t
            JOIN FETCH t.participantA
            JOIN FETCH t.participantB
            WHERE t.id = :id
            """)
    Optional<Thread> findDetailedById(@Param("id") UUID id);
}
