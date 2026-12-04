import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const printStart = css.indexOf('@media print');
const print = css.slice(printStart, css.indexOf('@media (max-width: 720px)', printStart));

test('the favicon embeds the local SVG without a network request', () => {
  const icon = index.match(/<link\b[^>]*\brel="icon"[^>]*>/)?.[0];
  assert.ok(icon);
  const href = icon.match(/\bhref="([^"]+)"/)?.[1];
  assert.match(href, /^data:image\/svg\+xml,/);
  assert.equal(decodeURIComponent(href.slice(href.indexOf(',') + 1)),
    readFileSync(new URL('../favicon.svg', import.meta.url), 'utf8').trim());
});

test('the meta CSP permits the inline icon without unsupported frame-ancestors', () => {
  const policy = index.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1];
  assert.ok(policy);
  assert.doesNotMatch(policy, /(?:^|;)\s*frame-ancestors\b/i);
  assert.match(policy, /(?:^|;)\s*img-src 'self' data:(?:;|$)/);
  assert.match(policy, /(?:^|;)\s*connect-src 'none'(?:;|$)/);
});

test('the judge demo cannot submit a form and its proof is announced politely', () => {
  const button = index.match(/<button\b[^>]*\bid="judge-demo"[^>]*>/)?.[0];
  const proof = index.match(/<div\b[^>]*\bid="judge-proof"[^>]*>/)?.[0];
  assert.ok(button);
  assert.ok(proof);
  assert.match(button, /\btype="button"/);
  assert.match(proof, /\brole="status"/);
  assert.match(proof, /\baria-live="polite"/);
});

test('the stacked mobile proof uses its content height rather than a 32rem flex basis', () => {
  const mobile = css.slice(css.lastIndexOf('@media (max-width: 720px)'));
  assert.match(mobile, /\.judge-strip \{[^}]*flex-direction: column;/);
  assert.match(mobile, /\.judge-proof \{[^}]*flex-basis: auto;/);
});

test('form controls and disclosure rows use a high contrast control border', () => {
  assert.match(css, /--control-line: #657260;/);
  assert.match(css, /input\[type="text"\],\nselect,\ntextarea \{[\s\S]*?border: 1px solid var\(--control-line\)/);
  assert.match(css, /\.secondary > summary \{[^}]*border-bottom: 1px solid var\(--control-line\)/);
  assert.match(css, /\.advanced summary \{[^}]*border-bottom: 1px solid var\(--control-line\)/);
});

test('mobile pointer targets reserve at least 44px of height', () => {
  const mobileStart = css.lastIndexOf('@media (max-width: 720px)');
  const mobile = css.slice(mobileStart);
  assert.match(mobile, /\.btn, \.btn\.small \{ min-height: 44px; \}/);
  assert.match(mobile, /input\[type="text"\], select \{ min-height: 44px; \}/);
  assert.match(mobile, /input\[type="range"\] \{ min-height: 44px; \}/);
  assert.match(mobile, /summary \{ min-height: 44px; \}/);
  assert.match(mobile, /\.check \{ min-height: 44px; align-items: center; \}/);
});

test('workbench print hides controls and the dark map plate', () => {
  assert.match(print, /\.plate, \.tier-row, \.slider-row/);
  assert.match(print, /input, select, textarea, summary \{ display: none !important; \}/);
  assert.match(print, /label\[for="bookmark-url"\], label\[for="verify-input"\]/);
});

test('print tables are allowed to wrap within the letter page', () => {
  assert.match(print, /\.sheet \{ font-size: 7\.2pt; \}/);
  assert.match(print, /\.sheet th, \.sheet td \{ white-space: normal; overflow-wrap: break-word/);
  assert.match(print, /\.sheet td:first-child, \.sheet th:first-child \{ min-width: 0; \}/);
  assert.match(print, /#compare-table \{ width: 100%; min-width: 0; table-layout: fixed; \}/);
  assert.match(print, /#compare-table th:nth-child\(8\) \{ width: 12%; \}/);
});
