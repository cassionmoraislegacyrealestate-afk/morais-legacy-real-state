import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const origin = 'https://moraislegacyrealestate.com';
const read = (file) => readFile(new URL(file, root), 'utf8');

test('indexable pages use the custom domain consistently in metadata and sitemap', async () => {
  const pages = (await readdir(root)).filter((file) => file.endsWith('.html'));
  const sitemap = await read('sitemap.xml');
  const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  const canonicalUrls = [];

  for (const page of pages) {
    const html = await read(page);
    const preview = `${origin}/assets/og-logo-transparent.png`;
    assert.ok(html.includes(`<meta property="og:image" content="${preview}">`), page);
    assert.ok(html.includes(`<meta name="twitter:image" content="${preview}">`), page);
    const canonical = [...html.matchAll(/<link rel="canonical" href="([^"]+)">/g)];
    if (html.includes('<meta name="robots" content="noindex">')) {
      assert.equal(canonical.length, 0, page);
      continue;
    }
    const expected = origin + (page === 'index.html' ? '/' : '/' + page.slice(0, -5));
    assert.deepEqual(canonical.map((match) => match[1]), [expected], page);
    assert.ok(html.includes(`<meta property="og:url" content="${expected}">`), page);
    canonicalUrls.push(expected);
  }

  assert.deepEqual(sitemapUrls.sort(), canonicalUrls.sort());
  assert.ok((await read('robots.txt')).includes(`Sitemap: ${origin}/sitemap.xml`));
});
