ALTER TABLE messages
    ADD COLUMN attachment_name VARCHAR(255),
    ADD COLUMN attachment_content_type VARCHAR(127),
    ADD COLUMN attachment_size_bytes BIGINT,
    ADD COLUMN attachment_key VARCHAR(512);
