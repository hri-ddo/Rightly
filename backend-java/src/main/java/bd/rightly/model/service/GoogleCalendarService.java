package bd.rightly.model.service;

import bd.rightly.config.RightlyGoogleProperties;
import bd.rightly.constant.RedisKeys;
import bd.rightly.controller.dto.CalendarEventResponse;
import bd.rightly.controller.dto.CalendarOverviewResponse;
import bd.rightly.middleware.ApiException;
import bd.rightly.model.entity.GoogleCalendarLink;
import bd.rightly.model.repository.GoogleCalendarLinkRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;

@Service
public class GoogleCalendarService {

    private static final Logger log = LoggerFactory.getLogger(GoogleCalendarService.class);
    private static final Duration STATE_TTL = Duration.ofMinutes(10);
    private static final String SCOPE = "https://www.googleapis.com/auth/calendar.readonly";

    private final RightlyGoogleProperties properties;
    private final GoogleCalendarLinkRepository links;
    private final StringRedisTemplate redis;
    private final ObjectMapper objectMapper;
    private final RestClient restClient;

    public GoogleCalendarService(
            RightlyGoogleProperties properties,
            GoogleCalendarLinkRepository links,
            StringRedisTemplate redis,
            ObjectMapper objectMapper) {
        this.properties = properties;
        this.links = links;
        this.redis = redis;
        this.objectMapper = objectMapper;
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5));
        factory.setReadTimeout(Duration.ofSeconds(8));
        this.restClient = RestClient.builder().requestFactory(factory).build();
    }

    public CalendarOverviewResponse overview(UUID userId) {
        if (!properties.configured()) {
            return new CalendarOverviewResponse(false, false, List.of());
        }
        return links.findById(userId)
                .map(link -> new CalendarOverviewResponse(true, true, events(link)))
                .orElseGet(() -> new CalendarOverviewResponse(true, false, List.of()));
    }

    public String connectUrl(UUID userId) {
        if (!properties.configured()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Google Calendar is not configured");
        }
        String state = UUID.randomUUID().toString();
        redis.opsForValue().set(RedisKeys.googleState(state), userId.toString(), STATE_TTL);
        return UriComponentsBuilder.fromUriString("https://accounts.google.com/o/oauth2/v2/auth")
                .queryParam("client_id", properties.clientId())
                .queryParam("redirect_uri", properties.redirectUri())
                .queryParam("response_type", "code")
                .queryParam("scope", SCOPE)
                .queryParam("access_type", "offline")
                .queryParam("prompt", "consent")
                .queryParam("state", state)
                .build()
                .encode()
                .toUriString();
    }

    @Transactional
    public void complete(String code, String state) {
        String key = RedisKeys.googleState(state);
        String raw = redis.opsForValue().get(key);
        redis.delete(key);
        if (raw == null || raw.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "That calendar connection expired. Try again.");
        }
        UUID userId = UUID.fromString(raw);
        JsonNode token = tokenRequest(form(
                "code", code,
                "client_id", properties.clientId(),
                "client_secret", properties.clientSecret(),
                "redirect_uri", properties.redirectUri(),
                "grant_type", "authorization_code"));
        String access = text(token, "access_token");
        String refresh = text(token, "refresh_token");
        Instant expiry = expiry(token);
        if (access == null) {
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Google Calendar did not return access");
        }
        links.findById(userId).ifPresentOrElse(existing -> {
            if (refresh == null) {
                existing.replaceTokens(existing.getRefreshToken(), access, expiry);
            } else {
                existing.replaceTokens(refresh, access, expiry);
            }
            links.save(existing);
        }, () -> {
            if (refresh == null) {
                throw new ApiException(HttpStatus.BAD_GATEWAY, "Google Calendar did not grant offline access");
            }
            links.save(new GoogleCalendarLink(userId, refresh, access, expiry));
        });
    }

    @Transactional
    public void disconnect(UUID userId) {
        links.deleteById(userId);
    }

    private List<CalendarEventResponse> events(GoogleCalendarLink link) {
        try {
            String access = freshAccess(link);
            String uri = UriComponentsBuilder
                    .fromUriString("https://www.googleapis.com/calendar/v3/calendars/primary/events")
                    .queryParam("timeMin", Instant.now().toString())
                    .queryParam("maxResults", 8)
                    .queryParam("singleEvents", true)
                    .queryParam("orderBy", "startTime")
                    .build()
                    .encode()
                    .toUriString();
            String body = restClient.get()
                    .uri(uri)
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + access)
                    .retrieve()
                    .body(String.class);
            JsonNode items = objectMapper.readTree(body == null ? "{}" : body).path("items");
            List<CalendarEventResponse> events = new ArrayList<>();
            for (JsonNode item : items) {
                String title = text(item, "summary");
                JsonNode start = item.path("start");
                String when = text(start, "dateTime");
                if (when == null) {
                    when = text(start, "date");
                }
                events.add(new CalendarEventResponse(
                        text(item, "id"),
                        title == null ? "Busy" : title,
                        when,
                        text(item, "htmlLink")));
            }
            return List.copyOf(events);
        } catch (RuntimeException ex) {
            log.warn("Google Calendar events failed: {}", ex.getClass().getSimpleName());
            return List.of();
        } catch (Exception ex) {
            log.warn("Google Calendar events failed: {}", ex.getClass().getSimpleName());
            return List.of();
        }
    }

    private String freshAccess(GoogleCalendarLink link) {
        if (link.getAccessToken() != null
                && link.getAccessExpiresAt() != null
                && link.getAccessExpiresAt().isAfter(Instant.now().plusSeconds(30))) {
            return link.getAccessToken();
        }
        JsonNode token = tokenRequest(form(
                "client_id", properties.clientId(),
                "client_secret", properties.clientSecret(),
                "refresh_token", link.getRefreshToken(),
                "grant_type", "refresh_token"));
        String access = text(token, "access_token");
        if (access == null) {
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Google Calendar did not refresh access");
        }
        link.replaceTokens(text(token, "refresh_token"), access, expiry(token));
        links.save(link);
        return access;
    }

    private JsonNode tokenRequest(MultiValueMap<String, String> form) {
        try {
            String body = restClient.post()
                    .uri("https://oauth2.googleapis.com/token")
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(form)
                    .retrieve()
                    .body(String.class);
            return objectMapper.readTree(body == null ? "{}" : body);
        } catch (RuntimeException ex) {
            log.warn("Google token exchange failed: {}", ex.getClass().getSimpleName());
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Google Calendar could not be reached");
        } catch (Exception ex) {
            log.warn("Google token exchange failed: {}", ex.getClass().getSimpleName());
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Google Calendar could not be reached");
        }
    }

    private static MultiValueMap<String, String> form(String... pairs) {
        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        for (int i = 0; i + 1 < pairs.length; i += 2) {
            if (pairs[i + 1] != null) {
                form.add(pairs[i], pairs[i + 1]);
            }
        }
        return form;
    }

    private static String text(JsonNode node, String field) {
        JsonNode value = node.path(field);
        if (value.isMissingNode() || value.isNull()) return null;
        String text = value.asText();
        return text.isBlank() ? null : text;
    }

    private static Instant expiry(JsonNode token) {
        int seconds = token.path("expires_in").asInt(3600);
        return Instant.now().plusSeconds(Math.max(60, seconds - 60));
    }
}
