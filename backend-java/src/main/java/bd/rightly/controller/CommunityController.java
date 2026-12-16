package bd.rightly.controller;

import bd.rightly.controller.dto.CommunityCommentResponse;
import bd.rightly.controller.dto.CommunityPostResponse;
import bd.rightly.controller.dto.CreateCommunityCommentRequest;
import bd.rightly.controller.dto.CreateCommunityPostRequest;
import bd.rightly.controller.dto.ReportCommunityPostRequest;
import bd.rightly.model.service.CommunityService;
import bd.rightly.util.SecurityUtils;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/community")
public class CommunityController {

    private final CommunityService communityService;

    public CommunityController(CommunityService communityService) {
        this.communityService = communityService;
    }

    @GetMapping("/posts")
    public List<CommunityPostResponse> listPosts() {
        return communityService.listPosts(SecurityUtils.requireUserId());
    }

    @PostMapping("/posts")
    public CommunityPostResponse createPost(@Valid @RequestBody CreateCommunityPostRequest request) {
        return communityService.createPost(SecurityUtils.requireUserId(), request);
    }

    @PostMapping("/posts/{id}/comments")
    public CommunityCommentResponse addComment(
            @PathVariable UUID id, @Valid @RequestBody CreateCommunityCommentRequest request) {
        return communityService.addComment(SecurityUtils.requireUserId(), id, request);
    }

    @PostMapping("/posts/{id}/report")
    public void reportPost(@PathVariable UUID id, @Valid @RequestBody ReportCommunityPostRequest request) {
        communityService.reportPost(SecurityUtils.requireUserId(), id, request);
    }
}