package bd.rightly.model.service;

import java.io.IOException;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;

@Component
public class RealtimeSessionRegistry {

    private static final Logger log = LoggerFactory.getLogger(RealtimeSessionRegistry.class);

    public enum Channel {
        CHAT,
        CALL
    }

    private final ConcurrentHashMap<String, Set<WebSocketSession>> sessions = new ConcurrentHashMap<>();

    public void add(Channel channel, UUID userId, WebSocketSession session) {
        sessions.computeIfAbsent(key(channel, userId), ignored -> ConcurrentHashMap.newKeySet()).add(session);
    }

    public void remove(Channel channel, UUID userId, WebSocketSession session) {
        Set<WebSocketSession> open = sessions.get(key(channel, userId));
        if (open == null) {
            return;
        }
        open.remove(session);
        if (open.isEmpty()) {
            sessions.remove(key(channel, userId), open);
        }
    }

    public boolean isConnected(Channel channel, UUID userId) {
        Set<WebSocketSession> open = sessions.get(key(channel, userId));
        return open != null && open.stream().anyMatch(WebSocketSession::isOpen);
    }

    public void send(Channel channel, UUID userId, String json) {
        Set<WebSocketSession> open = sessions.get(key(channel, userId));
        if (open == null) {
            return;
        }
        TextMessage message = new TextMessage(json);
        for (WebSocketSession session : open) {
            if (!session.isOpen()) {
                continue;
            }
            try {
                session.sendMessage(message);
            } catch (IOException ex) {
                log.debug("Could not push to {}: {}", userId, ex.getMessage());
            }
        }
    }

    private static String key(Channel channel, UUID userId) {
        return channel.name() + ":" + userId;
    }
}
