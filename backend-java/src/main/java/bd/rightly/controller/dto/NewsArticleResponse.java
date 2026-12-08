package bd.rightly.controller.dto;

public record NewsArticleResponse(
        String id,
        String title,
        String description,
        String url,
        String imageUrl,
        String source,
        String publishedAt,
        String place) {
}
