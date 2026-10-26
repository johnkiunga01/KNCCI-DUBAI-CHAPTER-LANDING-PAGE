# KNCCI Dubai Pavilion

Astro + TypeScript + custom CSS frontend; PHP + PDO MySQL enquiry backend; Resend notification worker. Built against the approved editable Penpot Chamber Editorial design.

Run `npm ci` and `npm run dev`. Start the PHP test backend using `sh scripts/dev-backend.sh` in a separate terminal. Open http://localhost:4321. Local requests are durably stored in a development SQLite database; no live emails are sent.

Five routes: /register/, /activate-gold/, /apply-prime/, /export-consultation/, /service-quote/. Both profile actions directly download the newly supplied export-protection PDF unchanged; see PROFILE-SOURCE.md.

See DEPLOYMENT.md for cPanel requirements and configuration, DESIGN.md for source references and motion, and design-qa.md for browser evidence. Server config and recipient credentials remain unset until supplied.
