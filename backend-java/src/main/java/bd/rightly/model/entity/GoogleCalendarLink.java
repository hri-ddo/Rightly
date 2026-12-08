package bd.rightly.model.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "google_calendar_links")
public class GoogleCalendarLink {

    @Id
    @Column(name = "user_id")
    private UUID userId;

    @Column(name = "refresh_token", nullable = false, columnDefinition = "text")
    private String refreshToken;

    @Column(name = "access_token", columnDefinition = "text")
    private String accessToken;

    @Column(name = "access_expires_at")
    private Instant accessExpiresAt;

    protected GoogleCalendarLink() {}

    public GoogleCalendarLink(UUID userId, String refreshToken, String accessToken, Instant accessExpiresAt) {
        this.userId = userId;
        this.refreshToken = refreshToken;
        this.accessToken = accessToken;
        this.accessExpiresAt = accessExpiresAt;
    }

    public UUID getUserId() {
        return userId;
    }

    public String getRefreshToken() {
        return refreshToken;
    }

    public String getAccessToken() {
        return accessToken;
    }

    public Instant getAccessExpiresAt() {
        return accessExpiresAt;
    }

    public void replaceTokens(String refreshToken, String accessToken, Instant accessExpiresAt) {
        if (refreshToken != null && !refreshToken.isBlank()) {
            this.refreshToken = refreshToken;
        }
        this.accessToken = accessToken;
        this.accessExpiresAt = accessExpiresAt;
    }
}
