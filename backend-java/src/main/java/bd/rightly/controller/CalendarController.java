package bd.rightly.controller;

import bd.rightly.config.RightlyGoogleProperties;
import bd.rightly.controller.dto.CalendarOverviewResponse;
import bd.rightly.model.service.GoogleCalendarService;
import bd.rightly.util.SecurityUtils;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/calendar")
public class CalendarController {

    private static final Logger log = LoggerFactory.getLogger(CalendarController.class);

    private final GoogleCalendarService calendarService;
    private final RightlyGoogleProperties properties;

    public CalendarController(GoogleCalendarService calendarService, RightlyGoogleProperties properties) {
        this.calendarService = calendarService;
        this.properties = properties;
    }

    @GetMapping
    public CalendarOverviewResponse overview() {
        return calendarService.overview(SecurityUtils.requireUserId());
    }

    @GetMapping("/google/start")
    public CalendarConnectResponse start() {
        return new CalendarConnectResponse(calendarService.connectUrl(SecurityUtils.requireUserId()));
    }

    @DeleteMapping("/google")
    public void disconnect() {
        calendarService.disconnect(SecurityUtils.requireUserId());
    }

    @GetMapping("/google/callback")
    public void callback(
            @RequestParam(required = false) String code,
            @RequestParam(required = false) String state,
            @RequestParam(required = false) String error,
            HttpServletResponse response) throws IOException {
        String home = properties.appHome();
        if (home.endsWith("/")) {
            home = home.substring(0, home.length() - 1);
        }
        if (error != null || code == null || state == null) {
            response.sendRedirect(home + "/?calendar=denied");
            return;
        }
        try {
            calendarService.complete(code, state);
            response.sendRedirect(home + "/?calendar=connected");
        } catch (RuntimeException ex) {
            log.warn("Google calendar callback failed: {}", ex.getClass().getSimpleName());
            response.sendRedirect(home + "/?calendar=error");
        }
    }

    public record CalendarConnectResponse(String url) {}
}
