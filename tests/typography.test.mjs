import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../', import.meta.url);
const css = readFileSync(new URL('css/styles.css', root), 'utf8');
const typographyProperty = /\b(?:font(?:-family|-size|-style|-weight)?|line-height|letter-spacing)\s*:/i;

test('the shared typography tokens match the locked design', () => {
  const expected = {
    'font-heading': "'Instrument Serif', Georgia, serif",
    'font-body': "'Geist', Arial, sans-serif",
    'type-tablet-step': 'clamp(0rem, (100vw - 37.5rem) / 168, .0625rem)',
    'type-desktop-step': 'clamp(0rem, (100vw - 56.25rem) / 300, .0625rem)',
    'text-h1': 'calc(2.5rem + 16 * var(--type-tablet-step) + 9 * var(--type-desktop-step))',
    'text-h2': '2.8125rem',
    'text-h3': 'calc(1.5rem + 4 * var(--type-tablet-step) + 2 * var(--type-desktop-step))',
    'text-h4': 'calc(1.25rem + 2 * var(--type-tablet-step) - 2 * var(--type-desktop-step))',
    'text-body': 'calc(1rem + 2 * var(--type-desktop-step))',
    'text-faq': 'calc(1.125rem + 2 * var(--type-desktop-step))',
    'text-nav': 'calc(1rem - var(--type-tablet-step) + var(--type-desktop-step))',
    'text-button': '1rem',
    'text-label': 'calc(.75rem + var(--type-desktop-step))',
    'text-footer': '.875rem',
    'leading-heading': '1.1',
    'leading-body': '1.65',
    'weight-regular': '400',
    'weight-medium': '500',
    'weight-semibold': '600',
    'tracking-title': '-.015em',
    'tracking-subheading': '-.01em',
    'tracking-nav': '.02em',
    'tracking-button': '.04em',
    'tracking-link': '.08em',
    'tracking-label': '2px',
  };

  for (const [name, value] of Object.entries(expected)) {
    const declarations = [...css.matchAll(new RegExp(`--${name}\\s*:\\s*([^;{}]+)`, 'g'))];
    assert.deepEqual(declarations.map(match => match[1].trim()), [value], `--${name}`);
  }
});

test('core selectors use their approved type roles', () => {
  for (const level of [1, 2, 3, 4]) {
    assert.match(css, new RegExp(`:is\\(h${level}, \\.type-h${level}\\)\\s*\\{\\s*font-size: var\\(--text-h${level}\\)`));
  }
  assert.match(css, /body\s*\{[^{}]*font: var\(--weight-regular\) var\(--text-body\)\/var\(--leading-body\) var\(--font-body\)/);
  assert.match(css, /\.type-highlight\s*\{[^{}]*font-family: var\(--font-heading\);[^{}]*font-style: italic;[^{}]*font-weight: var\(--weight-regular\)/);
  assert.match(css, /\.label\s*\{[^{}]*font: var\(--weight-semibold\) var\(--text-label\)\/var\(--leading-body\) var\(--font-body\);[^{}]*letter-spacing: var\(--tracking-label\)/);
  assert.match(css, /\.nav-links a\s*\{[^{}]*font: var\(--weight-medium\) var\(--text-nav\)\/var\(--leading-body\) var\(--font-body\)/);
  assert.match(css, /button, \.btn, \.featured-project-link\s*\{[^{}]*font: var\(--weight-semibold\) var\(--text-button\)\/var\(--leading-body\) var\(--font-body\)/);
  assert.match(css, /\.faq summary\s*\{[^{}]*font: var\(--weight-semibold\) var\(--text-faq\)\/var\(--leading-body\) var\(--font-body\)/);
  assert.match(css, /\.faq details p\s*\{[^{}]*font-size: var\(--text-body\)/);
  assert.match(css, /\.site-footer\s*\{[^{}]*font-size: var\(--text-footer\)/);
});

test('font declarations reuse shared tokens rather than local values', () => {
  const withoutComments = css.replaceAll(/\/\*[\s\S]*?\*\//g, '');
  const fontShorthand = /^(?:italic )?var\(--weight-(?:regular|medium|semibold)\) var\(--text-[\w-]+\)\/var\(--leading-(?:heading|body)\) var\(--font-(?:heading|body)\)$/;
  const allowed = {
    font: fontShorthand,
    'font-family': /^var\(--font-(?:heading|body)\)$/,
    'font-size': /^var\(--text-[\w-]+\)$/,
    'font-style': /^(?:italic|normal)$/,
    'font-weight': /^(?:bolder|var\(--weight-(?:regular|medium|semibold)\))$/,
    'line-height': /^var\(--leading-(?:heading|body)\)$/,
    'letter-spacing': /^(?:0|normal|var\(--tracking-[\w-]+\))$/,
  };

  assert.doesNotMatch(withoutComments, /@(?:font-face|import)\b/);
  for (const [, property, value] of withoutComments.matchAll(/[;{]\s*(font(?:-family|-size|-style|-weight)?|line-height|letter-spacing)\s*:\s*([^;{}]+)/g)) {
    assert.match(value.trim(), allowed[property], `${property}: ${value.trim()}`);
  }
});

test('all pages load the shared type system without page-level overrides', () => {
  const pages = readdirSync(root).filter(name => name.endsWith('.html'));
  assert.ok(pages.length > 0, 'Expected to find website pages');
  const fonts = new URL('https://fonts.googleapis.com/css2');
  fonts.searchParams.append('family', 'Geist:wght@400..700');
  fonts.searchParams.append('family', 'Instrument Serif:ital,wght@0,400;1,400');
  fonts.searchParams.set('display', 'swap');

  for (const page of pages) {
    const html = readFileSync(new URL(page, root), 'utf8');
    const pageUrl = new URL(page, 'https://mlre.test/');
    const styleLinks = [...html.matchAll(/<link\s+rel="stylesheet"\s+href="([^"]+)"/gi)]
      .map(match => new URL(match[1].replaceAll('&amp;', '&'), pageUrl));
    assert.equal(styleLinks.length, 2, page);
    assert.equal(styleLinks[1].href, new URL('/css/styles.css', pageUrl).href, page);

    const [fontLink] = styleLinks;
    assert.equal(fontLink.origin + fontLink.pathname, fonts.href.split('?')[0], page);
    assert.deepEqual([...fontLink.searchParams], [...fonts.searchParams], page);

    for (const match of html.matchAll(/\bstyle\s*=\s*["']([^"']*)["']|<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
      assert.doesNotMatch(match[1] ?? match[2], typographyProperty, `${page} has page-level typography`);
    }
  }
});
