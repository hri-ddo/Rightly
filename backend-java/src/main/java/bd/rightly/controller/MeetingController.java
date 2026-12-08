package bd.rightly.controller;

import bd.rightly.controller.dto.CreateMeetingRequest;
import bd.rightly.controller.dto.MeetingResponse;
import bd.rightly.model.service.SchedulingService;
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
@RequestMapping("/api/meetings")
public class MeetingController {

    private final SchedulingService schedulingService;

    public MeetingController(SchedulingService schedulingService) {
        this.schedulingService = schedulingService;
    }

    @GetMapping
    public List<MeetingResponse> list() {
        return schedulingService.listMeetings(SecurityUtils.requireUserId());
    }

    @GetMapping("/{id}")
    public MeetingResponse get(@PathVariable UUID id) {
        return schedulingService.getMeeting(SecurityUtils.requireUserId(), id);
    }

    @PostMapping
    public MeetingResponse request(@Valid @RequestBody CreateMeetingRequest request) {
        return schedulingService.requestMeeting(SecurityUtils.requireUserId(), request.slotId());
    }

    @PostMapping("/{id}/accept")
    public MeetingResponse accept(@PathVariable UUID id) {
        return schedulingService.accept(SecurityUtils.requireUserId(), id);
    }

    @PostMapping("/{id}/decline")
    public MeetingResponse decline(@PathVariable UUID id) {
        return schedulingService.decline(SecurityUtils.requireUserId(), id);
    }
}
