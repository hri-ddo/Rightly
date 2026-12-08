package bd.rightly.controller.ws;

import bd.rightly.middleware.ApiException;
import bd.rightly.model.service.CallSignalingService;
import bd.rightly.model.service.RealtimeSessionRegistry;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

@Component
public class CallSignalingController extends TextWebSocketHandler {

    private final CallSignalingService signalingService;
    private final RealtimeSessionRegistry registry;
    private final ObjectMapper objectMapper;

    public CallSignalingController(
            CallSignalingService signalingService, RealtimeSessionRegistry registry, ObjectMapper objectMapper) {
        this.signalingService = signalingService;
        this.registry = registry;
        this.objectMapper = objectMapper;
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        UUID userId = SessionHandshakeInterceptor.userId(session);
        registry.add(RealtimeSessionRegistry.Channel.CALL, userId, session);
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        UUID userId = SessionHandshakeInterceptor.userId(session);
        JsonNode node = objectMapper.readTree(message.getPayload());
        String type = node.path("type").asText();
        if (!node.hasNonNull("meetingId")) {
            send(session, Map.of("type", "error", "message", "A meeting is required"));
            return;
        }
        UUID meetingId = UUID.fromString(node.path("meetingId").asText());
        try {
            if ("join".equals(type)) {
                Object previous = session.getAttributes().get("meetingId");
                if (previous instanceof UUID previousId && !previousId.equals(meetingId)) {
                    signalingService.leave(userId, previousId);
                }
                CallSignalingService.JoinResult joined = signalingService.join(userId, meetingId);
                session.getAttributes().put("meetingId", meetingId);
                send(session, Map.of(
                        "type", "joined",
                        "role", joined.role(),
                        "peerPresent", joined.peerPresent(),
                        "meetingId", meetingId.toString()));
                if (joined.peerPresent()) {
                    registry.send(
                            RealtimeSessionRegistry.Channel.CALL,
                            joined.peerId(),
                            objectMapper.writeValueAsString(
                                    Map.of("type", "peer-ready", "meetingId", meetingId.toString())));
                }
                return;
            }
            Optional<CallSignalingService.SignalRelay> relay = signalingService.relay(
                    userId,
                    meetingId,
                    type,
                    textOrNull(node, "sdp"),
                    textOrNull(node, "candidate"));
            if (relay.isEmpty()) {
                send(session, Map.of("type", "peer-offline", "meetingId", meetingId.toString()));
                return;
            }
            CallSignalingService.SignalRelay frame = relay.get();
            Map<String, Object> outbound = new LinkedHashMap<>();
            outbound.put("type", frame.type());
            outbound.put("meetingId", frame.meetingId().toString());
            if (frame.sdp() != null) {
                outbound.put("sdp", frame.sdp());
            }
            if (frame.candidate() != null) {
                outbound.put("candidate", frame.candidate());
            }
            registry.send(
                    RealtimeSessionRegistry.Channel.CALL,
                    frame.recipientId(),
                    objectMapper.writeValueAsString(outbound));
        } catch (ApiException ex) {
            send(session, Map.of("type", "error", "message", ex.getMessage()));
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        UUID userId = SessionHandshakeInterceptor.userId(session);
        registry.remove(RealtimeSessionRegistry.Channel.CALL, userId, session);
        Object meetingValue = session.getAttributes().get("meetingId");
        if (meetingValue instanceof UUID meetingId) {
            signalingService.leave(userId, meetingId);
        }
    }

    private void send(WebSocketSession session, Map<String, ?> payload) throws Exception {
        if (session.isOpen()) {
            session.sendMessage(new TextMessage(objectMapper.writeValueAsString(payload)));
        }
    }

    private static String textOrNull(JsonNode node, String field) {
        JsonNode value = node.get(field);
        if (value == null || value.isNull()) {
            return null;
        }
        return value.isTextual() ? value.asText() : value.toString();
    }
}
