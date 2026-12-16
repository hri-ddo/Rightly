package bd.rightly.controller.dto;

import java.util.List;
import java.util.UUID;

public record InitEvidenceUploadResponse(UUID uploadId, List<EvidenceUploadPartResponse> parts) {
}