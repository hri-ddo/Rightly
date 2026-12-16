package bd.rightly.controller;

import bd.rightly.controller.dto.CreateTrustedContactRequest;
import bd.rightly.controller.dto.SosAlertRequest;
import bd.rightly.controller.dto.TrustedContactResponse;
import bd.rightly.model.service.SosService;
import bd.rightly.util.SecurityUtils;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/safety")
public class SosController {

    private final SosService sosService;

    public SosController(SosService sosService) {
        this.sosService = sosService;
    }

    @GetMapping("/contacts")
    public List<TrustedContactResponse> listContacts() {
        return sosService.listContacts(SecurityUtils.requireUserId());
    }

    @PostMapping("/contacts")
    public TrustedContactResponse addContact(@Valid @RequestBody CreateTrustedContactRequest request) {
        return sosService.addContact(SecurityUtils.requireUserId(), request);
    }

    @DeleteMapping("/contacts/{id}")
    public void removeContact(@PathVariable UUID id) {
        sosService.removeContact(SecurityUtils.requireUserId(), id);
    }

    @PostMapping("/sos")
    public void sendSos(@Valid @RequestBody SosAlertRequest request) {
        sosService.sendSos(SecurityUtils.requireUserId(), request);
    }
}