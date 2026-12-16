package bd.rightly.model.service;

import bd.rightly.controller.dto.CreateTrustedContactRequest;
import bd.rightly.controller.dto.SosAlertRequest;
import bd.rightly.controller.dto.TrustedContactResponse;
import bd.rightly.middleware.ApiException;
import bd.rightly.model.entity.SosAlert;
import bd.rightly.model.entity.TrustedContact;
import bd.rightly.model.entity.User;
import bd.rightly.model.repository.SosAlertRepository;
import bd.rightly.model.repository.TrustedContactRepository;
import bd.rightly.model.repository.UserRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SosService {

    private final TrustedContactRepository contactRepository;
    private final SosAlertRepository alertRepository;
    private final UserRepository userRepository;
    private final NotificationGateway notificationGateway;

    public SosService(
            TrustedContactRepository contactRepository,
            SosAlertRepository alertRepository,
            UserRepository userRepository,
            NotificationGateway notificationGateway) {
        this.contactRepository = contactRepository;
        this.alertRepository = alertRepository;
        this.userRepository = userRepository;
        this.notificationGateway = notificationGateway;
    }

    @Transactional(readOnly = true)
    public List<TrustedContactResponse> listContacts(UUID userId) {
        requireVerified(userId);
        return contactRepository.findByUserIdOrderByCreatedAtAsc(userId).stream()
                .map(c -> new TrustedContactResponse(c.getId(), c.getName(), c.getPhone()))
                .toList();
    }

    @Transactional
    public TrustedContactResponse addContact(UUID userId, CreateTrustedContactRequest request) {
        User user = requireVerified(userId);
        TrustedContact contact = new TrustedContact();
        contact.setUser(user);
        contact.setName(request.name().trim());
        contact.setPhone(request.phone().trim());
        contact = contactRepository.save(contact);
        return new TrustedContactResponse(contact.getId(), contact.getName(), contact.getPhone());
    }

    @Transactional
    public void removeContact(UUID userId, UUID contactId) {
        requireVerified(userId);
        TrustedContact contact = contactRepository
                .findByIdAndUserId(contactId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Contact not found"));
        contactRepository.delete(contact);
    }

    @Transactional
    public void sendSos(UUID userId, SosAlertRequest request) {
        User user = requireVerified(userId);
        boolean hasGeo = request.latitude() != null && request.longitude() != null;
        String address = request.typedAddress() != null ? request.typedAddress().trim() : null;
        if (!hasGeo && (address == null || address.isBlank())) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST, "Share a location or type an address before sending SOS");
        }

        SosAlert alert = new SosAlert();
        alert.setUser(user);
        if (hasGeo) {
            alert.setLatitude(request.latitude());
            alert.setLongitude(request.longitude());
        }
        if (address != null && !address.isBlank()) {
            alert.setTypedAddress(address);
        }
        alert = alertRepository.save(alert);

        String location = alert.buildMapLink();
        if (location == null) {
            location = alert.getTypedAddress();
        }
        String message = "RIGHTLY SOS from "
                + user.getFullName()
                + ". Location: "
                + location
                + ". Sent at "
                + alert.getSentAt();

        List<TrustedContact> contacts = contactRepository.findByUserIdOrderByCreatedAtAsc(userId);
        if (contacts.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Add at least one trusted contact first");
        }
        for (TrustedContact contact : contacts) {
            notificationGateway.sendSms(contact.getPhone(), message);
        }
    }

    private User requireVerified(UUID userId) {
        User user = userRepository
                .findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        if (!user.isVerified()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Verify your identity before using SOS");
        }
        return user;
    }
}