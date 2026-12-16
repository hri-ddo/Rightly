package bd.rightly.model.repository;

import bd.rightly.model.entity.CommunityAlias;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CommunityAliasRepository extends JpaRepository<CommunityAlias, UUID> {

    Optional<CommunityAlias> findByUserId(UUID userId);

    boolean existsByAliasName(String aliasName);
}