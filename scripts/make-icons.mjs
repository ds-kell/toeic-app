// Sinh icon app + splash từ SVG. Chạy: node scripts/make-icons.mjs <thư-mục-có-@resvg/resvg-js>
// (resvg không nằm trong dependencies của app; cài tạm ở chỗ khác rồi truyền đường dẫn vào)
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const resvgDir = process.argv[2];
if (!resvgDir) throw new Error('Thiếu thư mục chứa node_modules/@resvg/resvg-js');
const { Resvg } = createRequire(join(resvgDir, 'package.json'))('@resvg/resvg-js');
const out = fileURLToPath(new URL('../assets/images/', import.meta.url));
mkdirSync(out, { recursive: true });

const BLUE_TOP = '#3B82F6';
const BLUE_BOTTOM = '#1D4ED8';
const ORANGE = '#F97316';

// Hình chính: 2 thẻ flashcard chồng nhau + dấu tích, nằm trong khung 1024
function glyph({ mono = false } = {}) {
  const back = mono ? '#fff' : '#BFDBFE';
  const front = '#fff';
  const tick = mono ? '#000' : ORANGE;
  return `
    <g transform="translate(512 520)">
      <rect x="-250" y="-300" width="400" height="520" rx="56" fill="${back}" ${mono ? 'opacity="0.55"' : ''} transform="rotate(-12)"/>
      <rect x="-170" y="-250" width="400" height="520" rx="56" fill="${front}" transform="rotate(8)"/>
      <g transform="rotate(8)">
        <rect x="-110" y="-170" width="210" height="34" rx="17" fill="${mono ? '#000' : '#93C5FD'}" ${mono ? 'opacity="0"' : ''}/>
        <rect x="-110" y="-110" width="280" height="34" rx="17" fill="${mono ? '#000' : '#DBEAFE'}" ${mono ? 'opacity="0"' : ''}/>
        <path d="M -60 80 L 20 160 L 170 -10" fill="none" stroke="${tick}" stroke-width="64" stroke-linecap="round" stroke-linejoin="round" ${mono ? 'stroke-opacity="0"' : ''}/>
      </g>
    </g>`;
}

const bg = `
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${BLUE_TOP}"/>
      <stop offset="1" stop-color="${BLUE_BOTTOM}"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#g)"/>`;

const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${body}</svg>`;
// Thu nhỏ glyph vào vùng an toàn (adaptive icon Android chỉ hiện chắc chắn ~66% giữa)
const scaled = (s, body) => `<g transform="translate(512 512) scale(${s}) translate(-512 -512)">${body}</g>`;

function png(name, body, size = 1024) {
  const r = new Resvg(svg(body), { fitTo: { mode: 'width', value: size } });
  writeFileSync(join(out, name), r.render().asPng());
  console.log('✓', name, size);
}

png('icon.png', bg + scaled(1.08, glyph()));
png('android-icon-background.png', bg);
png('android-icon-foreground.png', scaled(0.8, glyph()));
png('android-icon-monochrome.png', scaled(0.8, glyph({ mono: true })));
png('splash-icon.png', scaled(1.15, glyph()));
png('favicon.png', bg + scaled(1.15, glyph()), 64);
