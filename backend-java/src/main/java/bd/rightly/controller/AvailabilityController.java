package bd.rightly.controller;

import bd.rightly.controller.dto.AvailabilityReplaceRequest;
import bd.rightly.controller.dto.AvailabilitySlotResponse;
import bd.rightly.model.service.SchedulingService;
import bd.rightly.util.SecurityUtils;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/availability")
public class AvailabilityController {

    private final SchedulingService schedulingService;

    public AvailabilityController(SchedulingService schedulingService) {
        this.schedulingService = schedulingService;
    }

    @PutMapping
    public List<AvailabilitySlotResponse> replace(@Valid @RequestBody AvailabilityReplaceRequest request) {
        return schedulingService.replaceSlots(SecurityUtils.requireUserId(), request);
    }

    @GetMapping("/me")
    public List<AvailabilitySlotResponse> mine() {
        return schedulingService.listMine(SecurityUtils.requireUserId());
    }

    @GetMapping("/{professionalId}")
    public List<AvailabilitySlotResponse> list(@PathVariable UUID professionalId) {
        return schedulingService.listForProfessional(professionalId);
    }
}
