package bd.rightly.model.service;

import bd.rightly.config.RightlyNewsProperties;
import bd.rightly.controller.dto.NewsArticleResponse;
import bd.rightly.middleware.ApiException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;

@Service
public class NewsService {

    private static final Logger log = LoggerFactory.getLogger(NewsService.class);
    private static final Duration CACHE_TTL = Duration.ofMinutes(15);
    private static final int LIMIT = 12;
    private static final Set<String> PLACES = Set.of("bd", "in", "pk", "us", "gb", "au", "ca");
    private static final Set<String> TOPICS = Set.of(
            "politics", "world", "business", "technology", "health", "science", "sports", "entertainment");

    private final RightlyNewsProperties properties;
    private final ObjectMapper objectMapper;
    private final RestClient restClient;
    private final Map<String, Cache> caches = new ConcurrentHashMap<>();

    public NewsService(RightlyNewsProperties properties, ObjectMapper objectMapper) {
        this.properties = properties;
        this.objectMapper = objectMapper;
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5));
        factory.setReadTimeout(Duration.ofSeconds(8));
        this.restClient = RestClient.builder().requestFactory(factory).build();
    }

    public List<NewsArticleResponse> latest(String place, String topic) {
        String country = normalize(place, PLACES);
        String category = normalize(topic, TOPICS);
        String key = country + "|" + category;
        Cache current = caches.get(key);
        if (fresh(current)) {
            return current.articles();
        }
        synchronized (this) {
            current = caches.get(key);
            if (fresh(current)) {
                return current.articles();
            }
            try {
                List<NewsArticleResponse> articles = fetch(country, category);
                caches.put(key, new Cache(Instant.now().plus(CACHE_TTL), articles));
                return articles;
            } catch (ApiException ex) {
                if (current != null) {
                    return current.articles();
                }
                throw ex;
            }
        }
    }

    private List<NewsArticleResponse> fetch(String country, String category) {
        String apiKey = properties.apiKey() == null ? "" : properties.apiKey().trim();
        if (apiKey.isEmpty()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "News is not configured");
        }
        UriComponentsBuilder builder = UriComponentsBuilder.fromUriString("https://newsdata.io/api/1/latest")
                .queryParam("apikey", apiKey)
                .queryParam("language", "en");
        if (!"all".equals(country)) {
            builder.queryParam("country", country);
        }
        if (!"all".equals(category)) {
            builder.queryParam("category", category);
        }
        List<NewsArticleResponse> articles = new ArrayList<>();
        String page = null;
        for (int attempt = 0; attempt < 3 && articles.size() < LIMIT; attempt++) {
            if (page != null) {
                builder.replaceQueryParam("page", page);
            }
            page = readPage(builder.build().encode().toUriString(), country, category, articles);
            if (page == null) {
                break;
            }
        }
        return List.copyOf(articles);
    }

    private String readPage(String uri, String country, String category, List<NewsArticleResponse> articles) {
        String body;
        try {
            body = restClient.get().uri(URI.create(uri)).retrieve().body(String.class);
        } catch (RuntimeException ex) {
            log.warn("News fetch failed: {}", ex.getClass().getSimpleName());
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "News is unavailable right now");
        }
        try {
            JsonNode root = objectMapper.readTree(body == null ? "{}" : body);
            if (!"success".equalsIgnoreCase(text(root, "status"))) {
                log.warn("News provider returned status {}", text(root, "status"));
                throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "News is unavailable right now");
            }
            JsonNode results = root.path("results");
            if (results.isArray()) {
                for (JsonNode item : results) {
                    if (articles.size() >= LIMIT) {
                        break;
                    }
                    if (!matches(item, country, category)) {
                        continue;
                    }
                    String title = text(item, "title");
                    String url = text(item, "link");
                    if (title == null || url == null) {
                        continue;
                    }
                    String id = text(item, "article_id");
                    articles.add(new NewsArticleResponse(
                            id == null ? url : id,
                            plain(title),
                            plain(text(item, "description")),
                            url,
                            text(item, "image_url"),
                            text(item, "source_name"),
                            text(item, "pubDate"),
                            placeName(item)));
                }
            }
            return articles.size() >= LIMIT ? null : text(root, "nextPage");
        } catch (ApiException ex) {
            throw ex;
        } catch (Exception ex) {
            log.warn("News payload could not be read: {}", ex.getClass().getSimpleName());
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "News is unavailable right now");
        }
    }

    private static boolean matches(JsonNode item, String country, String category) {
        if (!"all".equals(category) && !hasCategory(item, category)) {
            return false;
        }
        return "all".equals(country) || matchesCountry(item, country);
    }

    private static boolean hasCategory(JsonNode item, String category) {
        JsonNode node = item.get("category");
        if (node == null || node.isNull()) {
            return false;
        }
        if (node.isArray()) {
            for (JsonNode value : node) {
                if (category.equalsIgnoreCase(value.asText(""))) {
                    return true;
                }
            }
            return false;
        }
        return category.equalsIgnoreCase(node.asText(""));
    }

    private static boolean matchesCountry(JsonNode item, String code) {
        String expected = switch (code) {
            case "bd" -> "bangladesh";
            case "in" -> "india";
            case "pk" -> "pakistan";
            case "us" -> "united states";
            case "gb" -> "united kingdom";
            case "au" -> "australia";
            case "ca" -> "canada";
            default -> "";
        };
        JsonNode country = item.get("country");
        if (country == null || country.isNull()) {
            return false;
        }
        String first = country.isArray()
                ? (country.isEmpty() ? "" : country.get(0).asText(""))
                : country.asText("");
        return first.toLowerCase(Locale.ROOT).contains(expected);
    }

    private static boolean fresh(Cache cache) {
        return cache != null && cache.expiresAt().isAfter(Instant.now());
    }

    private static String normalize(String value, Set<String> allowed) {
        if (value == null) {
            return "all";
        }
        String normalized = value.trim().toLowerCase(Locale.ROOT);
        return allowed.contains(normalized) ? normalized : "all";
    }

    private static String placeName(JsonNode item) {
        JsonNode country = item.get("country");
        if (country == null || country.isNull()) {
            return null;
        }
        if (country.isArray()) {
            return country.isEmpty() ? null : titleCase(country.get(0).asText(""));
        }
        return country.isTextual() ? titleCase(country.asText("")) : null;
    }

    private static String titleCase(String raw) {
        String[] words = raw.trim().toLowerCase(Locale.ROOT).split("\\s+");
        StringBuilder out = new StringBuilder();
        for (String word : words) {
            if (word.isEmpty() || "null".equals(word)) {
                continue;
            }
            if (!out.isEmpty()) {
                out.append(' ');
            }
            out.append(Character.toUpperCase(word.charAt(0)));
            if (word.length() > 1) {
                out.append(word.substring(1));
            }
        }
        return out.isEmpty() ? null : out.toString();
    }

    private static String plain(String value) {
        if (value == null) {
            return null;
        }
        String stripped = value.replaceAll("<[^>]+>", " ").replaceAll("\\s+", " ").trim();
        return stripped.isEmpty() ? null : stripped;
    }

    private static String text(JsonNode node, String field) {
        JsonNode value = node.get(field);
        if (value == null || value.isNull()) {
            return null;
        }
        String raw = value.asText("").trim();
        return raw.isEmpty() || "null".equalsIgnoreCase(raw) ? null : raw;
    }

    private record Cache(Instant expiresAt, List<NewsArticleResponse> articles) {}
}
