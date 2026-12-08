package bd.rightly.model.service;

import java.util.UUID;

public interface MessagePush {

    void push(UUID userId, String json);
}
