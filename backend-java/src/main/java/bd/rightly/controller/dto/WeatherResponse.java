package bd.rightly.controller.dto;

import java.util.List;

public record WeatherResponse(String place, int temperatureC, String condition, List<Day> days) {

    public record Day(String date, String label, int highC, int lowC, String condition) {}
}
