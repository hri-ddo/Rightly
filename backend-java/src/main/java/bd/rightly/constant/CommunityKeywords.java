package bd.rightly.constant;

import java.util.List;
import java.util.Locale;

public final class CommunityKeywords {

    private static final List<String> AUTO_HIDE = List.of(
            "kill yourself",
            "kys",
            "rape threat",
            "bomb threat",
            "murder you");

    public static boolean shouldAutoHide(String title, String body) {
        String haystack = (title + " " + body).toLowerCase(Locale.ROOT);
        return AUTO_HIDE.stream().anyMatch(haystack::contains);
    }

    private CommunityKeywords() {
    }
}