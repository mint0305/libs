package common.libs.infra.exception;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CanonicalErrorResponse {
    private String error;
    private String message;
    private Object details;
    private String path;
    private String timestamp;
    private String requestId;
}
