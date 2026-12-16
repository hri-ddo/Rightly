package bd.rightly.model.service;

import bd.rightly.config.RightlyMinioProperties;
import bd.rightly.middleware.ApiException;
import io.minio.GetPresignedObjectUrlArgs;
import io.minio.MinioClient;
import io.minio.http.Method;
import java.util.Optional;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "rightly.storage.driver", havingValue = "minio", matchIfMissing = true)
public class EvidencePresignService {

    private final MinioClient minioClient;
    private final RightlyMinioProperties properties;

    public EvidencePresignService(MinioClient minioClient, RightlyMinioProperties properties) {
        this.minioClient = minioClient;
        this.properties = properties;
    }

    public Optional<String> presignedPutUrl(String objectKey) {
        try {
            String url = minioClient.getPresignedObjectUrl(GetPresignedObjectUrlArgs.builder()
                    .method(Method.PUT)
                    .bucket(properties.bucket())
                    .object(objectKey)
                    .expiry(3600)
                    .build());
            return Optional.of(url);
        } catch (Exception e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not prepare upload URL");
        }
    }
}