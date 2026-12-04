import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const imageUrl = 'https://aariv.xyz/floodline/og-image.png';

test('social preview metadata uses an absolute committed 1200 by 630 PNG', () => {
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  assert.ok(html.includes(`<meta property="og:image" content="${imageUrl}">`));
  assert.ok(html.includes(`<meta name="twitter:image" content="${imageUrl}">`));
  assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image">'));

  const png = readFileSync(join(root, 'og-image.png'));
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
});
