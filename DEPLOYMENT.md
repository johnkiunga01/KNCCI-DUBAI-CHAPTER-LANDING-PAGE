# Deploy KNCCI Dubai to cPanel

The website is an Astro static build with a PHP enquiry backend. Node is needed for building locally, not for production hosting.

## Hosting requirements

PHP 8.2+ with PDO MySQL, cURL, JSON, filter and OpenSSL; MySQL 8 or compatible MariaDB; HTTPS; outbound HTTPS to api.resend.com; cron execution; private writable storage outside the website document root. Verify these with the hosting provider before upload.

## Prepare and upload

1. Run `npm ci`, `npm run check`, `npm test`, `npm run build`, then `npm run package:cpanel`.
2. Upload the contents of `cpanel/public_html` into the domain document root. Keep the separate `cpanel/kncci-server` folder beside `public_html`, outside public access. Do not put it inside public_html. An addon domain can use a different root; set KNCCI_SERVER_DIR in the host environment or adjust the one bootstrap path in api/submit.php.
3. Create a database and user in cPanel, grant that user access, then import `kncci-server/schema.sql` using phpMyAdmin.
4. Copy config.example.php to config.php in the private kncci-server folder. Configure app_url to the exact HTTPS origin (no path), DSN, database user/password, a random rate_secret, dedicated request_inbox, verified sender and Resend API key. Do not use the brochure's contact email as the inbox without explicit chapter approval. Leave environment as production.
5. Restrict config.php permissions to the account owner and required PHP service identity (typically 0600 or 0640). Make storage writable only by that identity. Do not distribute config.php or database exports.
6. Add a cPanel cron job every minute: `* * * * * /usr/local/bin/php /home/ACCOUNT/kncci-server/worker.php`. Confirm your provider's PHP CLI path. Worker output goes to the operational cron log/mail; arrange alerts for failures and `needs_review` enquiries.
7. Verify all five forms in a sandbox inbox, sender domain authentication, references, Reply-To, profile download, mobile menu, retry and keyboard behaviour before launch.

## Email delivery semantics

Form success means the enquiry was stored in the database. The cron worker sends the notification asynchronously and records `provider_accepted` when Resend accepts it; that is not a claim it reached the recipient's inbox. Inspect provider delivery/bounce logs for delivery status. Rows retain all answers until the chapter's retention policy is implemented.

A unique submission key prevents duplicate records. The email reference is reused as the Resend idempotency key. A timed-out or failed send is retried with backoff. Ambiguous requests older than 23 hours and requests with eight failed attempts become `needs_review` so they do not replay beyond the provider's duplicate-protection window. Resolve them after reviewing provider logs. Cron uses a process lock and should run on one server instance.

## Local development

`npm run dev` serves http://localhost:4321. PHP is served at 127.0.0.1:8788 and proxied under /api. `scripts/dev-backend.sh` starts a Docker PHP runtime using a local SQLite database, fictitious test submissions and no live email delivery. This is a development substitute for MySQL; verify MySQL and host-specific configuration on staging.

Do not upload local storage/dev.sqlite, test fixtures, generated email previews or source node_modules. Secrets and actual submitted personal information belong only in private server storage. Confirm membership categories and publish the chapter's privacy/retention notice before public launch.
