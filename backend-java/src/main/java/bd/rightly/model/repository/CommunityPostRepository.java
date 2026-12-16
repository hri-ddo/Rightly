package bd.rightly.model.repository;

import bd.rightly.model.entity.CommunityPost;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface CommunityPostRepository extends JpaRepository<CommunityPost, UUID> {

    @Query(
            """
            select p from CommunityPost p
            join fetch p.alias
            where p.hidden = false
            order by p.createdAt desc
            """)
    List<CommunityPost> findVisibleFeed();

    @Query(
            """
            select p from CommunityPost p
            join fetch p.alias
            where p.id = :id
            """)
    Optional<CommunityPost> findDetailedById(UUID id);
}