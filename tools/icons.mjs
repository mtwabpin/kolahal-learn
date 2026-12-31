#!/usr/bin/env node
// Makes the PNG icons of the website from site/icon.svg, with ImageMagick: node tools/icons.mjs. Only after the drawing changed.
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { ROOT } from './data.mjs';

for (const size of [180, 192, 512]) {
  execFileSync('magick', ['-background', 'none', '-density', String(size * 72 / 512 * 4), join(ROOT, 'site/icon.svg'), '-resize', `${size}x${size}`, '-colors', '64', '-strip', `PNG8:${join(ROOT, `site/icons/${size}.png`)}`]);
}
