import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import test from 'node:test';
import { POST } from '../api/inquiry.mjs';

const root = new URL('../', import.meta.url);
const origin = 'https://morais-legacy-real-estate.vercel.app';
const recipients = ['moraislegacyrealestate@gmail.com', 'cassion.moraislegacyrealestate@gmail.com'];

function generalInquiry() {
  return {
    kind: 'general',
    id: randomUUID(),
    submittedAt: new Date().toISOString(),
    fields: {
      'Full name': 'Test Visitor',
      Email: 'visitor@example.com',
      Phone: '',
      'Inquiry category': 'General Inquiry',
      Message: '<b>First line</b>\nSecond line',
      website: ''
    }
  };
}

function request(payload, requestOrigin = origin) {
  return new Request(origin + '/api/inquiry', {
    method: 'POST',
    headers: { Origin: requestOrigin, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
}

function useTestSender(t) {
  const settings = {
    RESEND_API_KEY: 'test-not-a-real-key',
    RESEND_FROM_EMAIL: 'Morais Legacy Real Estate <inquiries@example.com>',
    RESEND_TO_EMAILS: ` ${recipients[0]}, ${recipients[1]} `
  };
  const previous = Object.keys(settings).map((key) => [key, process.env[key]]);
  Object.assign(process.env, settings);
  t.after(() => {
    for (const [key, value] of previous) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
}

test('all five forms submit to the shared API and the website uses the new email address', async () => {
  const pages = (await readdir(root)).filter((path) => path.endsWith('.html'));
  let count = 0;
  for (const page of pages) {
    const html = await readFile(new URL(page, root), 'utf8');
    assert.ok(html.includes(recipients[0]), page);
    assert.doesNotMatch(html, /mailto:|info@moraislegacyrealestate\.com|email (draft|app)/i, page);
    for (const form of html.matchAll(/<form\b[^>]*class="inquiry-form"[^>]*>/g)) {
      assert.match(form[0], /action="\/api\/inquiry"/);
      count++;
    }
  }
  assert.equal(count, 5);
});

test('sends a branded notification to both recipients and reuses the key on retry', async (t) => {
  useTestSender(t);
  const send = t.mock.method(globalThis, 'fetch', async () => Response.json({ id: 'test-email' }));
  const payload = generalInquiry();
  assert.equal((await POST(request(payload))).status, 200);
  assert.equal((await POST(request(payload))).status, 200);

  const [url, options] = send.mock.calls[0].arguments;
  const mail = JSON.parse(options.body);
  assert.equal(url, 'https://api.resend.com/emails');
  assert.deepEqual(mail.to, recipients);
  assert.equal(mail.from, process.env.RESEND_FROM_EMAIL);
  assert.equal(mail.reply_to, 'visitor@example.com');
  assert.equal(mail.subject, 'New Website Inquiry – Morais Legacy Real Estate');
  assert.match(mail.html, /&lt;b&gt;First line&lt;\/b&gt;<br>Second line/);
  assert.match(mail.text, /Submission Date and Time:.+E[DS]T/);
  assert.equal(options.headers['Idempotency-Key'], send.mock.calls[1].arguments[1].headers['Idempotency-Key']);
  assert.equal(options.body, send.mock.calls[1].arguments[1].body);
});

test('sends to the single configured recipient in Resend testing mode', async (t) => {
  useTestSender(t);
  process.env.RESEND_FROM_EMAIL = 'onboarding@resend.dev';
  process.env.RESEND_TO_EMAILS = 'cassion.moraislegacyrealestate@gmail.com';
  const send = t.mock.method(globalThis, 'fetch', async () => Response.json({ id: 'test-email' }));
  assert.equal((await POST(request(generalInquiry()))).status, 200);
  const mail = JSON.parse(send.mock.calls[0].arguments[1].body);
  assert.equal(mail.from, 'onboarding@resend.dev');
  assert.deepEqual(mail.to, ['cassion.moraislegacyrealestate@gmail.com']);
  assert.equal(mail.reply_to, 'visitor@example.com');
  assert.match(mail.text, /Full Name: Test Visitor/);
  assert.match(mail.text, /Inquiry Category: General Inquiry/);
});

test('rejects missing or invalid recipient settings before sending', async (t) => {
  useTestSender(t);
  t.mock.method(console, 'error', () => {});
  const send = t.mock.method(globalThis, 'fetch');
  for (const recipients of ['', ' , ', 'valid@example.com,bad-address']) {
    process.env.RESEND_TO_EMAILS = recipients;
    assert.equal((await POST(request(generalInquiry()))).status, 503);
  }
  assert.equal(send.mock.callCount(), 0);
});

test('includes the details collected by seller and investor forms', async (t) => {
  useTestSender(t);
  const send = t.mock.method(globalThis, 'fetch', async () => Response.json({ id: 'test-email' }));
  const seller = generalInquiry();
  seller.kind = 'seller';
  Object.assign(seller.fields, {
    Phone: '555-0100', 'Property address': '10 Example Street', 'Property type': 'Condo',
    'Property condition': 'Unsure', 'Selling timeline': 'Flexible', 'Contact consent': 'Yes'
  });
  const investor = generalInquiry();
  investor.kind = 'investor';
  investor.fields['Partnership interest'] = 'Renovation partnership';
  assert.equal((await POST(request(seller))).status, 200);
  assert.equal((await POST(request(investor))).status, 200);
  assert.match(JSON.parse(send.mock.calls[0].arguments[1].body).text, /Property address: 10 Example Street/);
  assert.match(JSON.parse(send.mock.calls[1].arguments[1].body).text, /Message: Renovation partnership/);
});

test('rejects spam and malformed requests before calling Resend', async (t) => {
  useTestSender(t);
  const send = t.mock.method(globalThis, 'fetch');
  assert.equal((await POST(request(generalInquiry(), 'https://example.com'))).status, 403);
  const spam = generalInquiry();
  spam.fields.website = 'bot.example.com';
  assert.equal((await POST(request(spam))).status, 400);
  const invalid = generalInquiry();
  invalid.fields.Email = 'invalid email';
  assert.equal((await POST(request(invalid))).status, 400);
  assert.equal(send.mock.callCount(), 0);
});

test('routes appointments to inquiry recipients and carries the time preference', async (t) => {
  useTestSender(t);
  const send = t.mock.method(globalThis, 'fetch', async () => Response.json({ id: 'test-email' }));
  const appointment = generalInquiry();
  appointment.kind = 'appointment';
  delete appointment.fields['Inquiry category'];
  appointment.fields['Preferred day or time'] = 'Wednesday after 2 p.m.';

  assert.equal((await POST(request(appointment))).status, 200);
  const mail = JSON.parse(send.mock.calls[0].arguments[1].body);
  assert.deepEqual(mail.to, recipients);
  assert.equal(mail.reply_to, 'visitor@example.com');
  assert.match(mail.text, /Inquiry Category: Project Management Appointment/);
  assert.match(mail.text, /Preferred day or time: Wednesday after 2 p\.m\./);
  appointment.fields['Preferred day or time'] = 'a'.repeat(121);
  assert.equal((await POST(request(appointment))).status, 400);
  assert.equal(send.mock.callCount(), 1);
});

test('returns an error when Resend does not accept the inquiry', async (t) => {
  useTestSender(t);
  t.mock.method(console, 'error', () => {});
  t.mock.method(globalThis, 'fetch', async () => Response.json({ error: 'rejected' }, { status: 422 }));
  const response = await POST(request(generalInquiry()));
  assert.equal(response.status, 502);
  assert.deepEqual(await response.json(), { ok: false });
});
