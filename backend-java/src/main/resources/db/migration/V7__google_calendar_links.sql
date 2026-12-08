CREATE TABLE google_calendar_links (
    user_id UUID PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    refresh_token TEXT NOT NULL,
    access_token TEXT,
    access_expires_at TIMESTAMPTZ
);
