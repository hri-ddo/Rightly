package bd.rightly.controller.dto;

import java.util.List;

public record CalendarOverviewResponse(boolean configured, boolean connected, List<CalendarEventResponse> events) {}
