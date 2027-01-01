package bd.rightly.model.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

class NewsServiceTest {

    @Test
    void filtersOutArticlesFromOtherCountries() throws Exception {
        ObjectMapper mapper = new ObjectMapper();
        JsonNode bangladesh = mapper.readTree("{\"country\":[\"Bangladesh\"]}");
        JsonNode india = mapper.readTree("{\"country\":[\"India\"]}");

        assertThat(NewsService.matches(bangladesh, "bd", "all")).isTrue();
        assertThat(NewsService.matches(india, "bd", "all")).isFalse();
    }
}
