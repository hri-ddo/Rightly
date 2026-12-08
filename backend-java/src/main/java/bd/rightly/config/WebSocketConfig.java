package bd.rightly.config;

import bd.rightly.controller.ws.CallSignalingController;
import bd.rightly.controller.ws.ChatWebSocketController;
import bd.rightly.controller.ws.SessionHandshakeInterceptor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {

    private final ChatWebSocketController chatWebSocketController;
    private final CallSignalingController callSignalingController;
    private final SessionHandshakeInterceptor handshakeInterceptor;
    private final RightlyCorsProperties corsProperties;

    public WebSocketConfig(
            ChatWebSocketController chatWebSocketController,
            CallSignalingController callSignalingController,
            SessionHandshakeInterceptor handshakeInterceptor,
            RightlyCorsProperties corsProperties) {
        this.chatWebSocketController = chatWebSocketController;
        this.callSignalingController = callSignalingController;
        this.handshakeInterceptor = handshakeInterceptor;
        this.corsProperties = corsProperties;
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        String[] origins = corsProperties.allowedOrigins() == null
                ? new String[] {"http://localhost:5173"}
                : corsProperties.allowedOrigins().toArray(String[]::new);
        registry.addHandler(chatWebSocketController, "/ws/chat")
                .addInterceptors(handshakeInterceptor)
                .setAllowedOrigins(origins);
        registry.addHandler(callSignalingController, "/ws/call")
                .addInterceptors(handshakeInterceptor)
                .setAllowedOrigins(origins);
    }
}
