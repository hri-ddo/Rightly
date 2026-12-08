package bd.rightly.model.service;

import bd.rightly.controller.dto.WeatherResponse;
import bd.rightly.middleware.ApiException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.util.UriComponentsBuilder;

@Service
public class WeatherService {

    private static final Logger log = LoggerFactory.getLogger(WeatherService.class);
    private static final Duration CACHE_TTL = Duration.ofMinutes(30);
    private static final String FORECAST_URL = UriComponentsBuilder
            .fromUriString("https://api.open-meteo.com/v1/forecast")
            .queryParam("latitude", "23.8103")
            .queryParam("longitude", "90.4125")
            .queryParam("current", "temperature_2m,weather_code")
            .queryParam("daily", "weather_code,temperature_2m_max,temperature_2m_min")
            .queryParam("timezone", "Asia/Dhaka")
            .queryParam("forecast_days", 5)
            .build()
            .encode()
            .toUriString();

    private final ObjectMapper objectMapper;
    private final RestClient restClient;
    private volatile Cache cache;

    public WeatherService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5));
        factory.setReadTimeout(Duration.ofSeconds(8));
        this.restClient = RestClient.builder().requestFactory(factory).build();
    }

    public WeatherResponse dhaka() {
        Cache current = cache;
        if (current != null && current.expiresAt().isAfter(Instant.now())) {
            return current.forecast();
        }
        synchronized (this) {
            current = cache;
            if (current != null && current.expiresAt().isAfter(Instant.now())) {
                return current.forecast();
            }
            try {
                WeatherResponse forecast = fetch();
                cache = new Cache(Instant.now().plus(CACHE_TTL), forecast);
                return forecast;
            } catch (ApiException ex) {
                if (current != null) {
                    return current.forecast();
                }
                throw ex;
            }
        }
    }

    private WeatherResponse fetch() {
        String body;
        try {
            body = restClient.get().uri(URI.create(FORECAST_URL)).retrieve().body(String.class);
        } catch (RestClientResponseException ex) {
            log.warn("Weather fetch failed: {}", ex.getStatusCode());
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "The forecast is unavailable right now");
        } catch (RuntimeException ex) {
            log.warn("Weather fetch failed: {}", ex.getClass().getSimpleName());
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "The forecast is unavailable right now");
        }
        try {
            JsonNode root = objectMapper.readTree(body == null ? "{}" : body);
            JsonNode current = root.path("current");
            JsonNode daily = root.path("daily");
            List<WeatherResponse.Day> days = new ArrayList<>();
            JsonNode dates = daily.path("time");
            JsonNode codes = daily.path("weather_code");
            JsonNode highs = daily.path("temperature_2m_max");
            JsonNode lows = daily.path("temperature_2m_min");
            int count = Math.min(5, dates.size());
            for (int i = 0; i < count; i++) {
                LocalDate date = LocalDate.parse(dates.get(i).asText());
                String label = i == 0
                        ? "Today"
                        : date.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
                days.add(new WeatherResponse.Day(
                        date.format(DateTimeFormatter.ISO_LOCAL_DATE),
                        label,
                        (int) Math.round(highs.get(i).asDouble()),
                        (int) Math.round(lows.get(i).asDouble()),
                        condition(codes.get(i).asInt())));
            }
            return new WeatherResponse(
                    "Dhaka",
                    (int) Math.round(current.path("temperature_2m").asDouble()),
                    condition(current.path("weather_code").asInt()),
                    List.copyOf(days));
        } catch (ApiException ex) {
            throw ex;
        } catch (Exception ex) {
            log.warn("Weather payload could not be read: {}", ex.getClass().getSimpleName());
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "The forecast is unavailable right now");
        }
    }

    static String condition(int code) {
        if (code == 0) return "Clear";
        if (code <= 3) return "Cloudy";
        if (code <= 48) return "Fog";
        if (code <= 57) return "Drizzle";
        if (code <= 67) return "Rain";
        if (code <= 77) return "Snow";
        if (code <= 82) return "Showers";
        if (code <= 86) return "Snow showers";
        return "Thunder";
    }

    private record Cache(Instant expiresAt, WeatherResponse forecast) {}
}
