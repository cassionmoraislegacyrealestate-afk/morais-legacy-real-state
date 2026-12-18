import { createHash } from 'node:crypto';

const subject = 'New Website Inquiry – Morais Legacy Real Estate';
const emailPattern = /^[^\s@<>,;:\\"()]+@[^\s@<>,;:\\"()]+\.[^\s@<>,;:\\"()]+$/;
const maxRequestBytes = 16_384;
const day = 24 * 60 * 60 * 1000;
const categories = new Set([
  'Sell My Property', 'Investment Opportunities', 'Property Acquisition',
  'Construction and Development', 'Contractor Partnership', 'General Inquiry',
  'Construction Management', 'Project Management', 'Real Estate Development',
  'Real Estate Investment'
]);
const sellerOptions = {
  'Property type': ['Single-family', 'Multi-family', 'Condo', 'Commercial', 'Land', 'Other'],
  'Property condition': ['Move-in ready', 'Needs some repairs', 'Needs major repairs', 'Unsure'],
  'Selling timeline': ['As soon as possible', 'Within 30 days', 'Within 90 days', 'Flexible', 'Still deciding']
};
const dateFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'long',
  timeStyle: 'long',
  timeZone: 'America/New_York'
});
const htmlEntities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => htmlEntities[character]);
}

function respond(status, extraHeaders) {
  return Response.json({ ok: status === 200 }, {
    status,
    headers: { 'Cache-Control': 'no-store', ...extraHeaders }
  });
}

function readText(fields, name, max, required = true) {
  if (!Object.hasOwn(fields, name) && !required) return '';
  const value = fields[name];
  if (typeof value !== 'string' || value.length > max || (required && !value.trim())) {
    throw new Error('Invalid inquiry field');
  }
  return value.trim();
}

function parseInquiry(payload) {
  const { kind, id, submittedAt, fields } = payload ?? {};
  if (!['general', 'seller', 'investor', 'appointment'].includes(kind) || !fields || typeof fields !== 'object' ||
      Array.isArray(fields) || fields.website !== '' || typeof id !== 'string' ||
      !/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(id) ||
      typeof submittedAt !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(submittedAt)) {
    throw new Error('Invalid inquiry');
  }
  const time = Date.parse(submittedAt);
  const age = Date.now() - time;
  if (!Number.isFinite(time) || age < -300_000 || age >= day) throw new Error('Invalid submission time');

  const fullName = readText(fields, 'Full name', 120);
  const email = readText(fields, 'Email', 254);
  const phone = readText(fields, 'Phone', 35, kind === 'seller');
  if (!emailPattern.test(email)) {
    throw new Error('Invalid email');
  }

  let category;
  let message;
  const details = [];
  switch (kind) {
    case 'seller':
      category = 'Sell My Property';
      message = readText(fields, 'Additional information', 1800, false);
      details.push(['Property address', readText(fields, 'Property address', 200)]);
      for (const [field, options] of Object.entries(sellerOptions)) {
        const selected = readText(fields, field, 100);
        if (!options.includes(selected)) throw new Error('Invalid property detail');
        details.push([field, selected]);
      }
      details.push(['Asking price', readText(fields, 'Asking price', 30, false)]);
      if (fields['Contact consent'] !== 'Yes') throw new Error('Missing contact consent');
      details.push(['Contact consent', 'Yes']);
      break;
    case 'investor':
      category = 'Investment Opportunities';
      message = readText(fields, 'Partnership interest', 1800);
      break;
    case 'appointment':
      category = 'Project Management Appointment';
      message = readText(fields, 'Message', 1800);
      details.push(['Preferred day or time', readText(fields, 'Preferred day or time', 120, false)]);
      break;
    default:
      category = readText(fields, 'Inquiry category', 80);
      if (!categories.has(category)) throw new Error('Invalid inquiry category');
      message = readText(fields, 'Message', 1800);
  }

  return {
    id,
    email,
    rows: [
      ['Full Name', fullName],
      ['Email Address', email],
      ['Phone Number', phone],
      ['Inquiry Category', category],
      ['Message', message],
      ['Submission Date and Time', dateFormatter.format(time)],
      ...details
    ]
  };
}

function renderEmail(rows) {
  const items = rows.map(([label, value]) => `
    <tr><th scope="row" align="left" valign="top" style="padding:12px 16px;border-bottom:1px solid #e9dfcd;color:#685119;font-weight:600">${escapeHtml(label)}</th>
    <td valign="top" style="padding:12px 16px;border-bottom:1px solid #e9dfcd;color:#4A3D1F;word-break:break-word">${escapeHtml(value || 'Not provided').replace(/\r?\n/g, '<br>')}</td></tr>`).join('');
  return `<!doctype html><html lang="en"><body style="margin:0;background:#FAF8F3;font-family:Arial,sans-serif">
    <table role="presentation" align="center" width="100%" style="max-width:640px;margin:24px auto;background:#fff">
    <tr><td style="padding:24px;background:#4A3918;border-top:4px solid #BF9249;color:#fff">
    <p style="margin:0 0 8px;color:#F0E6CF">Morais Legacy Real Estate</p>
    <h1 style="margin:0;font:normal 30px Georgia,serif">New website inquiry</h1></td></tr>
    <tr><td style="padding:12px"><table width="100%" style="border-collapse:collapse">${items}</table></td></tr>
    <tr><td style="padding:12px 24px 24px;color:#594517">Reply to this email to respond to the visitor.</td></tr>
    </table></body></html>`;
}

export async function POST(request) {
  if (request.headers.get('origin') !== new URL(request.url).origin) return respond(403);
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return respond(415);
  }
  if (Number(request.headers.get('content-length')) > maxRequestBytes) return respond(413);

  let inquiry;
  try {
    const body = await request.text();
    if (Buffer.byteLength(body) > maxRequestBytes) return respond(413);
    inquiry = parseInquiry(JSON.parse(body));
  } catch {
    return respond(400);
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  const recipients = [...new Set((process.env.RESEND_TO_EMAILS ?? '')
    .split(',')
    .map((email) => email.trim())
    .filter(Boolean))];
  if (!apiKey || !from || recipients.length === 0 || recipients.some((email) => !emailPattern.test(email))) {
    console.error('Inquiry delivery settings are missing or invalid');
    return respond(503);
  }
  const senderAddress = from.match(/^[^<>\r\n]+ <([^<>]+)>$/)?.[1] ?? from;
  if (!emailPattern.test(senderAddress)) {
    console.error('Inquiry delivery has an invalid RESEND_FROM_EMAIL format');
    return respond(503);
  }

  const { email, id, rows } = inquiry;
  const hash = createHash('sha256').update(JSON.stringify([id, rows])).digest('hex');
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `mlre-inquiry/${hash}`
      },
      body: JSON.stringify({
        from,
        to: recipients,
        reply_to: email,
        subject,
        html: renderEmail(rows),
        text: rows.map(([label, value]) => `${label}: ${value || 'Not provided'}`).join('\n\n')
      }),
      signal: AbortSignal.timeout(10_000)
    });
    const result = await response.json().catch(() => null);
    if (response.ok && typeof result?.id === 'string') return respond(200);
    const reason = typeof result?.name === 'string' && /^[a-z_]{1,48}$/.test(result.name) ? result.name : 'unknown';
    const detail = typeof result?.message === 'string' ? result.message : '';
    const field = detail.match(/(?:`|")(from|to|reply_to|subject|html|text)(?:`|")/i)?.[1] ?? 'unknown';
    console.error('Resend did not accept the inquiry', response.status, reason, field);
  } catch {
    console.error('Resend inquiry request failed');
  }
  return respond(502);
}
