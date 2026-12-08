package bd.rightly.controller.ws;

import bd.rightly.middleware.ApiException;
import bd.rightly.model.service.MessagingService;
import bd.rightly.model.service.RealtimeSessionRegistry;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

@Component
public class ChatWebSocketController extends TextWebSocketHandler {

    private static final Logger log = LoggerFactory.getLogger(ChatWebSocketController.class);

    private final MessagingService messagingService;
    private final RealtimeSessionRegistry registry;
    private final ObjectMapper objectMapper;

    public ChatWebSocketController(
            MessagingService messagingService, RealtimeSessionRegistry registry, ObjectMapper objectMapper) {
        this.messagingService = messagingService;
        this.registry = registry;
        this.objectMapper = objectMapper;
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        UUID userId = SessionHandshakeInterceptor.userId(session);
        registry.add(RealtimeSessionRegistry.Channel.CHAT, userId, session);
        messagingService.heartbeat(userId);
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        UUID userId = SessionHandshakeInterceptor.userId(session);
        JsonNode node = objectMapper.readTree(message.getPayload());
        String type = node.path("type").asText();
        if ("heartbeat".equals(type)) {
            messagingService.heartbeat(userId);
            return;
        }
        if ("message".equals(type)) {
            try {
                UUID threadId = UUID.fromString(node.path("threadId").asText());
                messagingService.send(userId, threadId, node.path("body").asText());
            } catch (ApiException ex) {
                session.sendMessage(new TextMessage(
                        objectMapper.writeValueAsString(java.util.Map.of("type", "error", "message", ex.getMessage()))));
            }
            return;
        }
        log.debug("Ignored chat frame type {}", type);
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        UUID userId = SessionHandshakeInterceptor.userId(session);
        registry.remove(RealtimeSessionRegistry.Channel.CHAT, userId, session);
        if (!registry.isConnected(RealtimeSessionRegistry.Channel.CHAT, userId)) {
            messagingService.clearPresence(userId);
        }
    }
}
