// Vẽ tranh Part 1 (Listening) → assets/part1/<khoá>.webp + src/data/part1-pictures.ts
//   node scripts/build-part1-pictures.mjs <thư-mục-có-@resvg/resvg-js>                 (cần cwebp: brew install webp)
//   node scripts/build-part1-pictures.mjs <thư-mục-có-@resvg/resvg-js> --png <thư-mục>  chỉ xuất PNG xem thử
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const [resvgDir, flag, pngDir] = process.argv.slice(2);
if (!resvgDir) throw new Error('Thiếu thư mục chứa node_modules/@resvg/resvg-js');
const { Resvg } = createRequire(join(resvgDir, 'package.json'))('@resvg/resvg-js');
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SRC = join(ROOT, 'scripts/illustrations/part1');
const OUT = join(ROOT, 'assets/part1');
const PX = 1080; // 360pt trên màn hình 3x

const art = {};
for (const f of readdirSync(SRC).filter((x) => x.endsWith('.mjs')).sort()) {
  for (const [k, a] of Object.entries((await import(pathToFileURL(join(SRC, f)))).default)) {
    if (art[k]) throw new Error(`Trùng tranh "${k}"`);
    art[k] = [a].flat(9).join('');
    if (/undefined|NaN|\[object|=>/.test(art[k])) throw new Error(`Tranh "${k}" có giá trị hỏng`);
  }
}
const render = (body) =>
  new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 360"><g stroke="#22315A" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`, {
    fitTo: { mode: 'width', value: PX },
    font: { loadSystemFonts: true, defaultFontFamily: 'Arial' },
  }).render().asPng();

const names = Object.keys(art).sort();
const tmp = flag === '--png' ? pngDir : mkdtempSync(join(tmpdir(), 'part1-'));
mkdirSync(tmp, { recursive: true });
for (const k of names) writeFileSync(join(tmp, `${k}.png`), render(art[k]));
if (flag !== '--png') {
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
  for (const k of names) execFileSync('cwebp', ['-quiet', '-q', '82', '-m', '6', '-sharp_yuv', join(tmp, `${k}.png`), '-o', join(OUT, `${k}.webp`)]);
  rmSync(tmp, { recursive: true });
  const index = names.map((k) => `  '${k}': require('../../assets/part1/${k}.webp'),`).join('\n');
  writeFileSync(join(ROOT, 'src/data/part1-pictures.ts'), `// TỰ SINH bởi scripts/build-part1-pictures.mjs, đừng sửa tay.\nexport const PART1_PICTURES: Record<string, number> = {\n${index}\n};\n`);
  const kb = names.reduce((s, k) => s + statSync(join(OUT, `${k}.webp`)).size, 0) / 1024;
  console.log(`✔ ${names.length} tranh, ${kb.toFixed(0)} KB`);
} else console.log(`✔ ${names.length} PNG → ${tmp}`);
