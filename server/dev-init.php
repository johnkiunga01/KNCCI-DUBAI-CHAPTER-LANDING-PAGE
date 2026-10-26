<?php
if(PHP_SAPI!=='cli')exit;
require __DIR__.'/bootstrap.php';
if(config()['environment']!=='development')throw new RuntimeException('Development only');
$pdo=db();$pdo->exec("CREATE TABLE IF NOT EXISTS enquiries(id INTEGER PRIMARY KEY AUTOINCREMENT,idempotency_key TEXT UNIQUE,reference TEXT UNIQUE,request_type TEXT,answers TEXT,payload_hash TEXT,created_at TEXT,status TEXT,attempts INTEGER,next_attempt_at TEXT,provider_id TEXT,last_error TEXT)");
echo "Development database ready. Notifications are stored locally; no live emails are sent.\n";
