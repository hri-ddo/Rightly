package bd.rightly.model.repository;

import bd.rightly.model.entity.AvailabilitySlot;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AvailabilitySlotRepository extends JpaRepository<AvailabilitySlot, UUID> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM AvailabilitySlot s JOIN FETCH s.professional p JOIN FETCH p.user WHERE s.id = :id")
    Optional<AvailabilitySlot> findByIdForUpdate(@Param("id") UUID id);

    @Query("""
            SELECT s FROM AvailabilitySlot s
            WHERE s.professional.id = :professionalId
            ORDER BY s.startTimeUtc ASC
            """)
    List<AvailabilitySlot> findByProfessionalId(@Param("professionalId") UUID professionalId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("DELETE FROM AvailabilitySlot s WHERE s.professional.id = :professionalId AND s.booked = false")
    int deleteUnbooked(@Param("professionalId") UUID professionalId);
}
