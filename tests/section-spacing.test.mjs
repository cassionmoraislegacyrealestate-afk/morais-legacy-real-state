import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const css = readFileSync(new URL('../css/styles.css', import.meta.url), 'utf8');

test('section padding stays at the approved device sizes', () => {
  const values = [...css.matchAll(/--section-padding\s*:\s*([^;{}]+)/g)]
    .map((match) => match[1].trim());
  assert.deepEqual(values, ['72px', '56px', '40px']);
  assert.match(css, /:root\s*\{[^{}]*--section-padding:\s*72px/);
  assert.match(css, /@media\s*\(max-width:\s*900px\)\s*\{\s*:root\s*\{[^{}]*--section-padding:\s*56px/);
  assert.match(css, /@media\s*\(max-width:\s*600px\)\s*\{\s*:root\s*\{[^{}]*--section-padding:\s*40px/);
});

test('section layouts reuse the shared padding and preserve existing exceptions', () => {
  assert.match(css, /\.section,\s*\.page-hero,\s*\.cta\s*\{\s*padding-block:\s*var\(--section-padding\)/);
  assert.match(css, /\.hero \.wrap\s*\{[^{}]*padding-block:\s*var\(--section-padding\)/);
  assert.match(css, /\.about-hero-copy\s*\{[^{}]*padding-block:\s*var\(--section-padding\)/);
  assert.match(css, /\.footer-grid\s*\{[^{}]*padding-block:\s*var\(--section-padding\) min\(var\(--section-padding\), 48px\)/);
  assert.match(css, /@media\s*\(max-width:\s*760px\)\s*\{\s*#property-transformations\s*\{[^{}]*padding-block-end:\s*calc\(50vw \+ 24px\)/);
});
