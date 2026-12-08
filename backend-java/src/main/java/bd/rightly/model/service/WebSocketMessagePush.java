package bd.rightly.model.service;

import java.util.UUID;
import org.springframework.stereotype.Component;

@Component
public class WebSocketMessagePush implements MessagePush {

    private final RealtimeSessionRegistry registry;

    public WebSocketMessagePush(RealtimeSessionRegistry registry) {
        this.registry = registry;
    }

    @Override
    public void push(UUID userId, String json) {
        registry.send(RealtimeSessionRegistry.Channel.CHAT, userId, json);
    }
}
