CREATE TABLE IF NOT EXISTS enquiries (
 id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
 idempotency_key CHAR(36) NOT NULL UNIQUE,
 reference VARCHAR(40) NOT NULL UNIQUE,
 request_type VARCHAR(24) NOT NULL,
 answers MEDIUMTEXT NOT NULL,
 payload_hash CHAR(64) NOT NULL,
 created_at DATETIME NOT NULL,
 status VARCHAR(24) NOT NULL DEFAULT 'pending',
 attempts INT NOT NULL DEFAULT 0,
 next_attempt_at DATETIME NOT NULL,
 provider_id VARCHAR(200) NULL,
 last_error VARCHAR(100) NULL,
 INDEX pending_delivery (status,next_attempt_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
