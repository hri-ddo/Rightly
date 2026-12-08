package bd.rightly.controller;

import bd.rightly.controller.dto.NewsArticleResponse;
import bd.rightly.model.service.NewsService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/news")
public class NewsController {

    private final NewsService newsService;

    public NewsController(NewsService newsService) {
        this.newsService = newsService;
    }

    @GetMapping
    public List<NewsArticleResponse> latest(
            @RequestParam(required = false) String place, @RequestParam(required = false) String topic) {
        return newsService.latest(place, topic);
    }
}
