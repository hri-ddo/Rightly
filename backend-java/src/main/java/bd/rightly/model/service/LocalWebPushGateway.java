package bd.rightly.model.service;

import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

/** Local stand-in. Browser push is not delivered in the MVP. */
@Service
public class LocalWebPushGateway implements WebPushGateway {

    private static final Logger log = LoggerFactory.getLogger(LocalWebPushGateway.class);

    @Override
    public void push(UUID userId, String title, String body) {
        log.info("Web Push stub for {}: {}", userId, title);
    }
}
