import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
const forms = JSON.parse(readFileSync('src/data/forms.json', 'utf8'));
const send = async (payload, origin = 'http://localhost:4321') => {
  const r = await fetch('http://127.0.0.1:8788/api/submit.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin },
    body: JSON.stringify(payload),
  });
  return { status: r.status, body: await r.json() };
};
for (const form of forms) {
  const answers = {};
  for (const f of form.fields)
    answers[f.key] =
      {
        contactName: 'Amina Kamau',
        company: 'Example Export Company',
        email: 'amina@example.com',
        telephone: '+254700000000',
      }[f.key] ??
      (f.control === 'checkbox-group'
        ? ['Ambient storage']
        : f.control === 'select'
          ? 'Gold'
          : f.control === 'number'
            ? '250'
            : f.control === 'date'
              ? '2026-11-15'
              : 'Sample answer');
  const data = {
    requestType: form.requestType,
    idempotencyKey: randomUUID(),
    answers,
  };
  const a = await send(data);
  assert.equal(a.status, 201, JSON.stringify(a));
  assert.match(a.body.reference, /^KNCCI-/);
  const repeat = await send(data);
  assert.equal(repeat.status, 200);
  assert.equal(repeat.body.reference, a.body.reference);
  const changed = await send({
    ...data,
    answers: { ...answers, company: 'Changed company' },
  });
  assert.equal(changed.status, 409);
  const invalid = await send({
    ...data,
    idempotencyKey: randomUUID(),
    answers: { ...answers, email: 'invalid' },
  });
  assert.equal(invalid.status, 422);
  assert.ok(invalid.body.errors.email);
  const cross = await send(data, 'https://unrelated.example');
  assert.equal(cross.status, 403);
  console.log(
    `PASS ${form.requestType}: durable acceptance, idempotency, conflict, validation, origin`,
  );
}
