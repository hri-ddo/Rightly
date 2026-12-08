package bd.rightly.model.entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "threads")
public class Thread {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "participant_a", nullable = false)
    private User participantA;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "participant_b", nullable = false)
    private User participantB;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @OneToMany(mappedBy = "thread", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("sentAt ASC")
    private List<Message> messages = new ArrayList<>();

    public Message addMessage(User sender, String body) {
        Message message = new Message();
        message.setThread(this);
        message.setSender(sender);
        message.setBody(body);
        message.setSentAt(Instant.now());
        messages.add(message);
        return message;
    }

    public boolean hasParticipant(UUID userId) {
        return (participantA != null && userId.equals(participantA.getId()))
                || (participantB != null && userId.equals(participantB.getId()));
    }

    public User otherParticipant(UUID userId) {
        if (participantA != null && userId.equals(participantA.getId())) {
            return participantB;
        }
        return participantA;
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public User getParticipantA() {
        return participantA;
    }

    public void setParticipantA(User participantA) {
        this.participantA = participantA;
    }

    public User getParticipantB() {
        return participantB;
    }

    public void setParticipantB(User participantB) {
        this.participantB = participantB;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public List<Message> getMessages() {
        return messages;
    }
}
