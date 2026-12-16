package bd.rightly.model.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import bd.rightly.controller.dto.CreateCommunityPostRequest;
import bd.rightly.controller.dto.ReportCommunityPostRequest;
import bd.rightly.model.entity.CommunityAlias;
import bd.rightly.model.entity.CommunityPost;
import bd.rightly.model.entity.User;
import bd.rightly.model.entity.VerificationStatus;
import bd.rightly.model.repository.CommunityAliasRepository;
import bd.rightly.model.repository.CommunityCommentRepository;
import bd.rightly.model.repository.CommunityPostRepository;
import bd.rightly.model.repository.ContentReportRepository;
import bd.rightly.model.repository.UserRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class CommunityServiceTest {

    @Mock
    private CommunityAliasRepository aliasRepository;

    @Mock
    private CommunityPostRepository postRepository;

    @Mock
    private CommunityCommentRepository commentRepository;

    @Mock
    private ContentReportRepository reportRepository;

    @Mock
    private UserRepository userRepository;

    private CommunityService communityService;
    private UUID userId;
    private User user;

    @BeforeEach
    void setUp() {
        communityService = new CommunityService(
                aliasRepository, postRepository, commentRepository, reportRepository, userRepository);
        userId = UUID.randomUUID();
        user = new User();
        user.setId(userId);
        user.setFullName("Test User");
        user.setVerificationStatus(VerificationStatus.VERIFIED);
    }

    @Test
    void keywordAutoHidesPostOnCreate() {
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        CommunityAlias alias = new CommunityAlias();
        alias.setId(UUID.randomUUID());
        alias.setUser(user);
        alias.setAliasName("Seeker-1000");
        when(aliasRepository.findByUserId(userId)).thenReturn(Optional.of(alias));
        when(postRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        communityService.createPost(
                userId, new CreateCommunityPostRequest("Help", "Someone sent a bomb threat yesterday"));

        ArgumentCaptor<CommunityPost> captor = ArgumentCaptor.forClass(CommunityPost.class);
        org.mockito.Mockito.verify(postRepository).save(captor.capture());
        assertThat(captor.getValue().isHidden()).isTrue();
    }

    @Test
    void thirdReportHidesPost() {
        UUID postId = UUID.randomUUID();
        CommunityPost post = new CommunityPost();
        post.setId(postId);
        post.setHidden(false);
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(postRepository.findDetailedById(postId)).thenReturn(Optional.of(post));
        when(reportRepository.existsByPostIdAndReporterId(postId, userId)).thenReturn(false);
        when(reportRepository.countByPostId(postId)).thenReturn(3L);

        communityService.reportPost(userId, postId, new ReportCommunityPostRequest("Spam"));

        assertThat(post.isHidden()).isTrue();
        org.mockito.Mockito.verify(postRepository).save(post);
    }

    @Test
    void aliasNameIsDeterministicForUser() {
        UUID fixed = UUID.fromString("11111111-1111-1111-1111-111111111111");
        String alias = CommunityService.deterministicAliasName(fixed);
        assertThat(alias).matches("^(Seeker|Neighbor|Witness|Advocate|Guardian)-\\d{4}$");
        assertThat(CommunityService.deterministicAliasName(fixed)).isEqualTo(alias);
    }
}