// Vẽ hình minh hoạ từ vựng → assets/illustrations/*.webp + src/data/illustrations.ts
//   scripts/illustrations/scenes/*.mjs  cảnh có nhân vật, khung 256 (kiểu dùng cho hình mới)
//   scripts/illustrations/*.mjs         hình biểu tượng, khung 128 (kiểu cũ, sẽ thay dần)
// Chạy: node scripts/build-illustrations.mjs <thư-mục-có-@resvg/resvg-js>   (cần cwebp: brew install webp)
//   --sheet <file.png> [từ1,từ2…]  chỉ xuất bảng xem thử, không ghi vào app
//   --only <từ1,từ2…>               chỉ vẽ lại các từ này, giữ nguyên hình khác
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { N } from './illustrations/kit.mjs';

const [resvgDir, flag, sheetOut, only] = process.argv.slice(2);
if (!resvgDir) throw new Error('Thiếu thư mục chứa node_modules/@resvg/resvg-js');
const { Resvg } = createRequire(join(resvgDir, 'package.json'))('@resvg/resvg-js');
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = join(ROOT, 'assets/illustrations');
// Hiện tối đa 140pt trên màn hình 3x. Cảnh có nền chuyển màu nên nén mất dữ liệu nhẹ hơn hẳn; hình phẳng thì ngược lại
const ICON = { px: 288, webp: ['-lossless', '-z', '7'] };
const SCENE = { px: 432, webp: ['-q', '80', '-m', '6', '-sharp_yuv'] };

const ART = {};
const scenes = new Set();
for (const sub of ['', 'scenes']) {
  const dir = join(ROOT, 'scripts/illustrations', sub);
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.mjs') && x !== 'kit.mjs').sort()) {
    for (const [w, a] of Object.entries((await import(pathToFileURL(join(dir, f)))).default)) {
      if (ART[w]) throw new Error(`Trùng hình "${w}" (${join(sub, f)})`);
      ART[w] = a;
      if (sub) scenes.add(w);
    }
  }
}

const read = (f) => JSON.parse(readFileSync(join(ROOT, 'src/data', f), 'utf8')).words;
const words = [...read('toeic600.json'), ...read('exam-vocab.json'), ...read('extra-vocab.json')];
// Khoá hình: từ viết thường, hoặc id của từ ("chủ-đề:từ") khi cùng mặt chữ mà khác nghĩa
const known = new Set(words.flatMap((w) => [w.word.toLowerCase(), w.id]));
const has = (w) => !!(ART[w.id] ?? ART[w.word.toLowerCase()]);
for (const w of Object.keys(ART)) if (!known.has(w)) throw new Error(`Hình "${w}" không khớp từ nào`);

const BG = ['#DBEAFE', '#FEF3C7', '#EDE9FE', '#FCE7F3', '#DCFCE7', '#FFEDD5', '#CFFAFE'];
const hash = (s) => createHash('sha1').update(s).digest();
// Nạp cả bộ font hệ thống rất chậm: máy Mac có sẵn Arial thì chỉ nạp đúng các file đó
const ARIAL = ['Arial.ttf', 'Arial Bold.ttf', 'Arial Unicode.ttf'].map((f) => `/System/Library/Fonts/Supplemental/${f}`);
const FONT = ARIAL.every(existsSync) ? { loadSystemFonts: false, fontFiles: ARIAL, defaultFontFamily: 'Arial' } : { loadSystemFonts: true };
let uid = 0;
const tile = (w) => {
  const id = `c${uid++}`;
  const body = [ART[w]].flat(9).join('');
  if (/undefined|NaN|\[object|=>/.test(body)) throw new Error(`Hình "${w}" có giá trị hỏng`);
  if (scenes.has(w)) return `<clipPath id="${id}"><rect width="256" height="256" rx="46"/></clipPath><g transform="scale(.5)"><g clip-path="url(#${id})" stroke="#22315A" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${body}</g></g>`;
  return `<clipPath id="${id}"><rect width="128" height="128" rx="24"/></clipPath><g clip-path="url(#${id})"><rect width="128" height="128" fill="${BG[hash(w)[0] % BG.length]}"/><g stroke="${N}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${body}</g></g>`;
};
const render = (w, h, body, px) => new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`, { fitTo: { mode: 'width', value: px }, font: body.includes('<text') ? FONT : { loadSystemFonts: false } }).render().asPng();

if (flag === '--sheet') {
  const list = only ? only.split(',') : Object.keys(ART);
  const cols = 9, cw = 140, ch = 156, H = Math.ceil(list.length / cols) * ch + 8;
  const body = list.map((w, i) => `<g transform="translate(${8 + (i % cols) * cw} ${8 + Math.floor(i / cols) * ch})">${tile(w)}<text x="64" y="143" font-size="14" font-family="Arial" font-weight="700" text-anchor="middle">${w}</text></g>`).join('');
  writeFileSync(sheetOut, render(cols * cw + 8, H, `<rect width="100%" height="100%" fill="#fff"/>${body}`, cols * cw + 8));
  console.log(`✔ ${sheetOut}: ${list.length} hình`);
} else {
  const tmp = mkdtempSync(join(tmpdir(), 'illus-'));
  const redo = flag === '--only' ? sheetOut.split(',') : null;
  if (!redo) rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
  const names = Object.keys(ART).sort();
  const fileOf = (w) => `${w.replace(/[^a-z0-9]+/g, '_')}.webp`;
  const queue = [...(redo ?? names)];
  const worker = async () => {
    for (let w = queue.shift(); w; w = queue.shift()) {
      const { px, webp } = scenes.has(w) ? SCENE : ICON;
      const png = join(tmp, `${fileOf(w)}.png`);
      writeFileSync(png, render(128, 128, tile(w), px));
      await promisify(execFile)('cwebp', ['-quiet', ...webp, png, '-o', join(OUT, fileOf(w))]);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, availableParallelism() - 2) }, worker));
  const index = names.map((w) => `  ${JSON.stringify(w)}: require('../../assets/illustrations/${fileOf(w)}'),`);
  rmSync(tmp, { recursive: true });
  writeFileSync(join(ROOT, 'src/data/illustrations.ts'), `// TỰ SINH bởi scripts/build-illustrations.mjs, đừng sửa tay.\n// Khoá: từ tiếng Anh viết thường, hoặc id của từ khi cùng mặt chữ mà khác nghĩa.\nexport const ILLUSTRATIONS: Record<string, number> = {\n${index.join('\n')}\n};\n`);
  const bytes = readdirSync(OUT).reduce((s, f) => s + statSync(join(OUT, f)).size, 0);
  const missing = words.filter((w) => !has(w)).map((w) => w.word);
  console.log(`✔ ${index.length} hình, ${(bytes / 1048576).toFixed(2)} MB`);
  console.log(`Mục từ có hình: ${words.filter(has).length}/${words.length}. Chưa có (${missing.length}): ${missing.join(', ')}`);
}
