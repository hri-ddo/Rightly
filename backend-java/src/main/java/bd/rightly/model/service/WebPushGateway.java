package bd.rightly.model.service;

import java.util.UUID;

public interface WebPushGateway {

    void push(UUID userId, String title, String body);
}
