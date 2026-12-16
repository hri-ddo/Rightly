package bd.rightly.controller.dto;

public record EvidenceUploadPartResponse(int partNumber, String uploadUrl, String presignedUrl) {
}