package bd.rightly.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

@ConfigurationProperties(prefix = "rightly.news")
public record RightlyNewsProperties(@DefaultValue("") String apiKey) {
}
