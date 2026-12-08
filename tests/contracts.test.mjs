import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const content = JSON.parse(read('src/data/content.json'));
const forms = JSON.parse(read('src/data/forms.json'));
test('All exact authoritative copy and qualification paragraphs preserved', () => {
  assert.deepEqual(content, JSON.parse(read('tests/fixtures/content.json')));
  assert.equal(content.benefits.length, 19);
  assert.equal(content.terms.length, 3);
});
test('Six distinct form contracts with required contacts', () => {
  assert.equal(new Set(forms.map((f) => f.route)).size, 6);
  assert.equal(forms.find((f) => f.requestType === 'buyer')?.route, '/buyer-registration');
  assert.ok(forms.find((f) => f.requestType === 'buyer')?.fields.some((v) => v.key === 'productsRequired'));
  assert.deepEqual(forms, JSON.parse(read('server/forms.json')));
  for (const f of forms)
    for (const key of ['contactName', 'company', 'email', 'telephone'])
      assert.equal(f.fields.find((v) => v.key === key)?.required, true);
  assert.match(
    forms.find((f) => f.requestType === 'gold').success,
    /pending membership verification/,
  );
});
test('Direct brochure is unchanged', () => {
  const hash = (p) =>
    createHash('sha256')
      .update(readFileSync(new URL('../' + p, import.meta.url)))
      .digest('hex');
  assert.equal(
    hash('public/assets/kncci-dubai-chapter-profile.pdf'),
    read('tests/fixtures/brochure.sha256').trim(),
  );
});
