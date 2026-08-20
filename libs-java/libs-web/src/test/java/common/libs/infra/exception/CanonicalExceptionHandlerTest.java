package common.libs.infra.exception;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.server.ResponseStatusException;

import java.time.OffsetDateTime;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.http.HttpStatus.FORBIDDEN;

class CanonicalExceptionHandlerTest {
    @Test
    void shouldReturnCanonicalErrorFields() {
        CanonicalExceptionHandler handler = new CanonicalExceptionHandler();
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setRequestURI("/role/list-roles-by-email");

        var response = handler.handleException(new RuntimeException("boom"), request);

        assertEquals(500, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertEquals("INTERNAL_ERROR", response.getBody().getError());
        assertEquals("服务器内部错误", response.getBody().getMessage());
        assertEquals("/role/list-roles-by-email", response.getBody().getPath());
        assertNotNull(response.getBody().getTimestamp());
        assertDoesNotThrow(() -> OffsetDateTime.parse(response.getBody().getTimestamp()));
    }

    @Test
    void shouldReturnCanonicalForbiddenForResponseStatusException() {
        CanonicalExceptionHandler handler = new CanonicalExceptionHandler();
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setRequestURI("/app/list-app-codes-by-email");

        var response = handler.handleResponseStatusException(new ResponseStatusException(FORBIDDEN, "forbidden"), request);

        assertEquals(403, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertEquals("FORBIDDEN", response.getBody().getError());
        assertEquals("forbidden", response.getBody().getMessage());
        assertEquals("/app/list-app-codes-by-email", response.getBody().getPath());
        assertDoesNotThrow(() -> OffsetDateTime.parse(response.getBody().getTimestamp()));
    }

    @Test
    void shouldUseApplicationSpecificErrorCodeStatus() {
        CanonicalExceptionHandler handler = new CanonicalExceptionHandler();
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setRequestURI("/domain/action");

        var response = handler.handleBusinessException(
                new BusinessException(TestErrorCode.DOMAIN_RESOURCE_LOCKED, "resource locked"),
                request
        );

        assertEquals(423, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertEquals("DOMAIN_RESOURCE_LOCKED", response.getBody().getError());
        assertEquals("resource locked", response.getBody().getMessage());
        assertEquals("/domain/action", response.getBody().getPath());
    }

    private enum TestErrorCode implements AppErrorCode {
        DOMAIN_RESOURCE_LOCKED;

        @Override
        public String getCode() {
            return name();
        }

        @Override
        public org.springframework.http.HttpStatus getStatus() {
            return org.springframework.http.HttpStatus.LOCKED;
        }
    }
}
