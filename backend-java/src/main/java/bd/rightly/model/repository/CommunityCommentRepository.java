package bd.rightly.model.repository;

import bd.rightly.model.entity.CommunityComment;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface CommunityCommentRepository extends JpaRepository<CommunityComment, UUID> {

    @Query(
            """
            select c from CommunityComment c
            join fetch c.alias
            where c.post.id = :postId
            order by c.createdAt asc
            """)
    List<CommunityComment> findByPostId(UUID postId);
}