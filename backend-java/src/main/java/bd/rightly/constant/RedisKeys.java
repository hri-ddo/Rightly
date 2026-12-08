package bd.rightly.constant;

import java.time.Duration;
import java.util.UUID;

public final class RedisKeys {

    public static final String OTP_PREFIX = "rightly:otp:";
    public static final String OTP_SEND_PREFIX = "rightly:otp-send:";
    public static final String DIRECTORY_DEFAULT = "rightly:directory:default";
    public static final String PRESENCE_PREFIX = "rightly:presence:";
    public static final String GOOGLE_STATE_PREFIX = "rightly:google-state:";
    public static final Duration PRESENCE_TTL = Duration.ofSeconds(60);

    public static String otp(UUID userId) {
        return OTP_PREFIX + userId;
    }

    public static String otpSend(UUID userId) {
        return OTP_SEND_PREFIX + userId;
    }

    public static String presence(UUID userId) {
        return PRESENCE_PREFIX + userId;
    }

    public static String googleState(String state) {
        return GOOGLE_STATE_PREFIX + state;
    }

    private RedisKeys() {
    }
}