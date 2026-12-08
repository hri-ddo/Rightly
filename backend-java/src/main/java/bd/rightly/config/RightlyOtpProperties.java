package bd.rightly.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

@ConfigurationProperties(prefix = "rightly.otp")
public record RightlyOtpProperties(
        int ttlMinutes, int sendCooldownSeconds, @DefaultValue("") String devCode) {
}