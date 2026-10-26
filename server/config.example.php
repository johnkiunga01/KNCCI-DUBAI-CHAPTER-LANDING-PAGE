<?php
return [
 'environment'=>'production',
 'app_url'=>'https://YOUR-CHAPTER-DOMAIN',
 'dsn'=>'mysql:host=localhost;dbname=CPANEL_DATABASE;charset=utf8mb4',
 'db_user'=>'CPANEL_DATABASE_USER',
 'db_password'=>'',
 'request_inbox'=>'', // KNCCI_REQUEST_INBOX: supply the dedicated recipient.
 'sender'=>'', // Verified Resend sending address.
 'resend_api_key'=>'',
 'storage_dir'=>__DIR__.'/storage',
 'rate_limit'=>8,
 'rate_secret'=>'', // Generate with: php -r 'echo bin2hex(random_bytes(32));'
];
