# Production launch runbook — kenyadubaipavilion.com

**Release target:** `https://kenyadubaipavilion.com/`.  
**Current posture:** Do not replace the Coming Soon page until the preflight is green and the chapter has approved public content and data handling.

## 1. cPanel readiness checklist

In the logged-in cPanel account:

1. **Domains:** find `kenyadubaipavilion.com` and record its **exact document root**. If the root is nested under another site's public_html, plan a safe alternate arrangement or explicitly configure `KNCCI_SERVER_DIR` for PHP.
2. **SSL/TLS Status:** verify the certificate is installed and valid for `kenyadubaipavilion.com`, and test a working HTTPS request. The SSL Wizard showing a selected/validated domain is not by itself proof that the certificate is served.
3. **MultiPHP Manager / Select PHP Version:** use PHP **8.2 or newer**; verify PDO MySQL, cURL, JSON and OpenSSL. Confirm outbound connections to `https://api.resend.com` are permitted.
4. **MySQL Databases:** create a database and dedicated application user with minimum necessary privileges. Import `server/schema.sql` once using phpMyAdmin.
5. **File Manager:** create a private `kncci-server` directory outside *every* public webroot. It needs a writable `storage` child.
6. **SSH Access:** check that terminal/SSH access is enabled for this hosting account; if unavailable, ask HostPinnacle to enable shell access or provision a deployment-compatible account.
7. **Cron Jobs:** confirm PHP CLI path and that a one-minute cron job is permitted.
8. **Backups:** take a copy of the current webroot and database before production cutover, and identify a rollback mechanism.

### Important document-root mapping

The current PHP endpoint at `/api/submit.php` defaults to a `kncci-server` directory **beside** the domain document root, using `dirname(__DIR__, 2)`. For example:

- public: `/home/ACCOUNT/kenyadubaipavilion.com/`
- private: `/home/ACCOUNT/kncci-server/`

If the actual cPanel document root is nested inside `public_html`, **do not** place private files inside public_html. Change the application's bootstrap path/host `KNCCI_SERVER_DIR` setting and validate it on staging before attempting the production deployment. The GitHub release action checks paths and deliberately refuses unsafe private locations.

## 2. Configure the private backend before deployment

The repository's `npm run package:cpanel` output contains:

- `cpanel/public_html`: generated Astro site, API entry point, assets and `.htaccess`.
- `cpanel/kncci-server`: PHP application, database schema, worker, `config.example.php`.

Using File Manager or a secure SSH terminal:

1. Upload a **private** copy of `config.example.php` as `kncci-server/config.php` outside the webroot.
2. Fill the actual HTTPS `app_url`, MySQL DSN, database user and password, verified Resend sender, dedicated enquiry inbox, Resend API key and a strong `rate_secret`.
3. Keep `config.php` out of Git. Set owner-only readable permissions as supported by cPanel.
4. Restrict writable storage to the PHP/cPanel account identity. Do not store user submissions, SQL dumps or secrets in public_html.
5. Verify the database schema is imported and that a test enquiry can be saved and retrieved on staging.
6. Add the cron command with the correct PHP CLI path, e.g.:

```cron
* * * * * /usr/local/bin/php /home/ACCOUNT/kncci-server/worker.php
```

Confirm the actual PHP binary; never assume the example path exists.

## 3. Prepare GitHub for gated SSH releases

After reviewing and merging the cPanel deployment workflow, add these secrets to the repository's **production** environment or Actions secrets:

| Secret | Meaning |
| --- | --- |
| `CPANEL_SSH_HOST` | Hosting provider's authorized SSH hostname (not the cPanel login URL) |
| `CPANEL_SSH_PORT` | Authorized SSH port |
| `CPANEL_SSH_USER` | cPanel SSH username |
| `CPANEL_SSH_PRIVATE_KEY` | Dedicated deployment private key |
| `CPANEL_SSH_KNOWN_HOSTS` | **Verified** server host key entry, pinned independently |
| `CPANEL_PUBLIC_ROOT` | Absolute domain document root |
| `CPANEL_PRIVATE_ROOT` | Absolute nonpublic PHP server path |

Generate a dedicated deploy key on a trusted workstation/SSH-capable execution environment. Install only its **public** key in cPanel SSH Access, and restrict the private key to GitHub encrypted secrets. Obtain and confirm the server's actual SSH host key fingerprint with HostPinnacle before storing it in `CPANEL_SSH_KNOWN_HOSTS`; do not blindly trust unverified `ssh-keyscan` output.

No SSH secrets are committed to the repository. Configure a required reviewer for the GitHub `production` environment where your plan permits it.

## 4. Run the release

1. Let CI run `npm ci`, `npm run check`, `npm test`, PHP syntax checks, `npm run build` and `npm run package:cpanel`.
2. Complete host setup and take a webroot backup.
3. From **Actions → Validate and deploy Kenya Pavilion to cPanel → Run workflow**, choose `main` and explicitly check the production confirmation box.
4. The deployment first verifies SSH and checks that an existing private `config.php` is present; only then does it transfer the private and public files.
5. Public `index.html`, registration page, the PDF and PHP endpoint are smoke-tested. Form delivery to the inbox is a separate required staging acceptance test.
6. This workflow does **not** use `rsync --delete` and does not transfer/overwrite `config.php` or runtime storage. Review old files separately before cleanup.

## 5. Required business and technical sign-off

- Verify official Kenya Pavilion / KNCCI naming, domain, email, telephone, membership benefits, discount eligibility and terms with the approving chapter representative.
- Verify that the public **Download Pavilion Profile** action points at the correct PDF. The current repository records it as an export-protection guide; this needs explicit confirmation.
- Add a privacy notice covering form-collected personal data, handling, recipients, retention and contact rights before collecting public enquiries.
- Complete browser checks at narrow mobile widths, desktop, keyboard navigation, 200% zoom and reduced-motion settings.
- Submit each of the five forms with **synthetic test data** against production-like MySQL, check one persisted record, the correct reference and email provider acceptance, and confirm final inbox delivery independently.
- Check HTTPS and canonical URLs, redirect policy for `www`, anti-spam/rate limits, cron alerts, logs, backup and rollback.
- If an initial release fails, restore the backed-up public root. Keep the private database intact unless a reviewed migration explicitly requires rollback.

**Definition of launched:** verified HTTPS production pages + working submissions + stored enquiries + functioning email worker + approved public policies and content. A successful static upload alone is not launch completion.
