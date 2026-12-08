CREATE TABLE app_notifications (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_id  UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    title         VARCHAR(160) NOT NULL,
    body          VARCHAR(280) NOT NULL,
    href          VARCHAR(255) NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    read_at       TIMESTAMPTZ
);

CREATE INDEX idx_app_notifications_recipient ON app_notifications (recipient_id, created_at DESC);
CREATE UNIQUE INDEX idx_app_notifications_unread_href
    ON app_notifications (recipient_id, href)
    WHERE read_at IS NULL;
