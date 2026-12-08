package bd.rightly.controller.dto;

public record AttachmentResponse(String fileName, String contentType, long sizeBytes) {
}
