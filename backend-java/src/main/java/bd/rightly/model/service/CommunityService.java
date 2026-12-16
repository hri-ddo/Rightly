package bd.rightly.model.service;

import bd.rightly.constant.CommunityKeywords;
import bd.rightly.controller.dto.CommunityCommentResponse;
import bd.rightly.controller.dto.CommunityPostResponse;
import bd.rightly.controller.dto.CreateCommunityCommentRequest;
import bd.rightly.controller.dto.CreateCommunityPostRequest;
import bd.rightly.controller.dto.ReportCommunityPostRequest;
import bd.rightly.middleware.ApiException;
import bd.rightly.model.entity.CommunityAlias;
import bd.rightly.model.entity.CommunityComment;
import bd.rightly.model.entity.CommunityPost;
import bd.rightly.model.entity.ContentReport;
import bd.rightly.model.entity.User;
import bd.rightly.model.repository.CommunityAliasRepository;
import bd.rightly.model.repository.CommunityCommentRepository;
import bd.rightly.model.repository.CommunityPostRepository;
import bd.rightly.model.repository.ContentReportRepository;
import bd.rightly.model.repository.UserRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CommunityService {

    private static final int REPORT_HIDE_THRESHOLD = 3;
    private static final String[] ALIAS_STEMS = {"Seeker", "Neighbor", "Witness", "Advocate", "Guardian"};

    private final CommunityAliasRepository aliasRepository;
    private final CommunityPostRepository postRepository;
    private final CommunityCommentRepository commentRepository;
    private final ContentReportRepository reportRepository;
    private final UserRepository userRepository;

    public CommunityService(
            CommunityAliasRepository aliasRepository,
            CommunityPostRepository postRepository,
            CommunityCommentRepository commentRepository,
            ContentReportRepository reportRepository,
            UserRepository userRepository) {
        this.aliasRepository = aliasRepository;
        this.postRepository = postRepository;
        this.commentRepository = commentRepository;
        this.reportRepository = reportRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<CommunityPostResponse> listPosts(UUID userId) {
        requireVerified(userId);
        return postRepository.findVisibleFeed().stream()
                .map(post -> toPostResponse(post, commentRepository.findByPostId(post.getId())))
                .toList();
    }

    @Transactional
    public CommunityPostResponse createPost(UUID userId, CreateCommunityPostRequest request) {
        User user = requireVerified(userId);
        CommunityAlias alias = resolveAlias(user);

        CommunityPost post = new CommunityPost();
        post.setAlias(alias);
        post.setTitle(request.title().trim());
        post.setBody(request.body().trim());
        boolean autoHide = CommunityKeywords.shouldAutoHide(post.getTitle(), post.getBody());
        post.setHidden(autoHide);
        post = postRepository.save(post);
        return toPostResponse(post, List.of());
    }

    @Transactional
    public CommunityCommentResponse addComment(UUID userId, UUID postId, CreateCommunityCommentRequest request) {
        User user = requireVerified(userId);
        CommunityPost post = postRepository
                .findDetailedById(postId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Post not found"));
        if (post.isHidden()) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Post not found");
        }
        CommunityAlias alias = resolveAlias(user);

        CommunityComment comment = new CommunityComment();
        comment.setPost(post);
        comment.setAlias(alias);
        comment.setBody(request.body().trim());
        comment = commentRepository.save(comment);
        return new CommunityCommentResponse(
                comment.getId(), alias.getAliasName(), comment.getBody(), comment.getCreatedAt());
    }

    @Transactional
    public void reportPost(UUID userId, UUID postId, ReportCommunityPostRequest request) {
        requireVerified(userId);
        CommunityPost post = postRepository
                .findDetailedById(postId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Post not found"));
        if (post.isHidden()) {
            return;
        }
        if (reportRepository.existsByPostIdAndReporterId(postId, userId)) {
            throw new ApiException(HttpStatus.CONFLICT, "You already reported this post");
        }
        User reporter = userRepository
                .findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));

        ContentReport report = new ContentReport();
        report.setPost(post);
        report.setReporter(reporter);
        report.setReason(request.reason().trim());
        reportRepository.save(report);

        long count = reportRepository.countByPostId(postId);
        if (count >= REPORT_HIDE_THRESHOLD) {
            post.hide();
            postRepository.save(post);
        }
    }

    private CommunityAlias resolveAlias(User user) {
        return aliasRepository.findByUserId(user.getId()).orElseGet(() -> createAlias(user));
    }

    private CommunityAlias createAlias(User user) {
        String base = deterministicAliasName(user.getId());
        String candidate = base;
        int attempt = 0;
        while (aliasRepository.existsByAliasName(candidate)) {
            attempt++;
            candidate = base + "-" + attempt;
        }
        CommunityAlias alias = new CommunityAlias();
        alias.setUser(user);
        alias.setAliasName(candidate);
        return aliasRepository.save(alias);
    }

    static String deterministicAliasName(UUID userId) {
        int stem = Math.floorMod(userId.hashCode(), ALIAS_STEMS.length);
        int suffix = Math.floorMod(
                        userId.getMostSignificantBits() ^ userId.getLeastSignificantBits(), 9000)
                + 1000;
        return ALIAS_STEMS[stem] + "-" + suffix;
    }

    private CommunityPostResponse toPostResponse(CommunityPost post, List<CommunityComment> comments) {
        List<CommunityCommentResponse> commentResponses = comments.stream()
                .map(c -> new CommunityCommentResponse(
                        c.getId(), c.getAlias().getAliasName(), c.getBody(), c.getCreatedAt()))
                .toList();
        return new CommunityPostResponse(
                post.getId(),
                post.getTitle(),
                post.getBody(),
                post.getAlias().getAliasName(),
                post.getCreatedAt(),
                commentResponses);
    }

    private User requireVerified(UUID userId) {
        User user = userRepository
                .findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        if (!user.isVerified()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Verify your identity before using community features");
        }
        return user;
    }
}