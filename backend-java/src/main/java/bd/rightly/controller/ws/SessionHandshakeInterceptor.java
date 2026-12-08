package bd.rightly.controller.ws;

import bd.rightly.util.SecurityUtils;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.http.server.ServletServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.HandshakeInterceptor;

@Component
public class SessionHandshakeInterceptor implements HandshakeInterceptor {

    public static final String USER_ID = "userId";

    @Override
    public boolean beforeHandshake(
            ServerHttpRequest request,
            ServerHttpResponse response,
            WebSocketHandler wsHandler,
            Map<String, Object> attributes) {
        if (!(request instanceof ServletServerHttpRequest)) {
            return false;
        }
        return SecurityUtils.currentUserId()
                .map(userId -> {
                    attributes.put(USER_ID, userId);
                    return true;
                })
                .orElse(false);
    }

    @Override
    public void afterHandshake(
            ServerHttpRequest request, ServerHttpResponse response, WebSocketHandler wsHandler, Exception exception) {
        // Session attributes already carry the user id.
    }

    public static UUID userId(org.springframework.web.socket.WebSocketSession session) {
        Object value = session.getAttributes().get(USER_ID);
        if (value instanceof UUID userId) {
            return userId;
        }
        throw new IllegalStateException("WebSocket session has no user");
    }
}
