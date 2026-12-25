// Sinh sẵn file phát âm cho từ vựng + câu ví dụ bằng Kokoro-82M (Apache-2.0), chạy offline trên máy.
// Thêm: mọi từ (dạng gốc trong từ điển) xuất hiện trong bài Part 5, bài đọc, bài học, để chạm tra từ
// là có tiếng mà không cần giọng đọc của máy. Nhóm này chỉ sinh giọng Mỹ (app tự lấy giọng kia khi thiếu).
//
//   node scripts/gen-audio.mjs <thư-mục-có-kokoro-js> [số-tiến-trình=6]
//
// <thư-mục-có-kokoro-js>: một thư mục riêng đã `npm install kokoro-js`
// (không đưa vào dependencies của app). Lần đầu tải model ~90MB từ Hugging Face.
// Mã hoá AAC (.m4a) bằng `afconvert` có sẵn trên macOS. Không dùng lamejs: nó
// hỏng với 24 kHz của Kokoro (ra file gần như câm, hoặc lỗi khi flush).
//
// Ra:  assets/audio/{us,gb}/<hash>.m4a   +   src/data/audio-index.ts
// Chạy lại thì chỉ sinh file còn thiếu và xoá file không còn dùng.
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const VOICES = { us: 'af_heart', gb: 'bf_emma' };
const BITRATE = 40000;
const EXT = '.m4a';

// Giống src/lib/audio-key.ts
const audioKey = (t) => t.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
// Giống spokenText() trong src/lib/audio-key.ts
const spokenText = (t) =>
  t.replace(/\s*\+\s*/g, ' ').replace(/\s*…\s*/g, ' ').replace(/\bV3\b/g, 'past participle').replace(/\bS \+? ?V\b/g, '').replace(/\s+/g, ' ').trim();
const fileOf = (key) => createHash('sha1').update(key).digest('hex').slice(0, 12) + EXT;

function collectTexts() {
  const read = (f) => JSON.parse(readFileSync(join(ROOT, 'src/data', f), 'utf8'));
  const words = [...read('toeic600.json').words, ...read('exam-vocab.json').words, ...read('extra-vocab.json').words, ...read('phrases.json').words];
  const sentences = read('sentence-sets.json').sets.flatMap((s) => s.sentences.map((x) => x.en));
  const texts = new Map(); // key → văn bản gốc để đọc
  for (const t of [...words.flatMap((w) => [w.word, w.ex]), ...sentences]) {
    const s = t ? spokenText(t) : '';
    if (!s) continue;
    const k = audioKey(s);
    if (!texts.has(k)) texts.set(k, s);
  }
  return texts;
}

// Dạng gốc của từ trong câu: giống baseForms() trong src/lib/dictionary.ts
function baseForms(raw) {
  const w = raw.toLowerCase().replace(/[’']s$/, '').replace(/[^a-z-]/g, '');
  if (!w) return [];
  const out = [w];
  const add = (x) => x.length > 1 && !out.includes(x) && out.push(x);
  if (w.endsWith('ies')) add(w.slice(0, -3) + 'y');
  if (w.endsWith('ied')) add(w.slice(0, -3) + 'y');
  if (w.endsWith('es')) add(w.slice(0, -2));
  if (w.endsWith('s') && !w.endsWith('ss')) add(w.slice(0, -1));
  for (const suf of ['ed', 'ing']) {
    if (!w.endsWith(suf)) continue;
    const stem = w.slice(0, -suf.length);
    add(stem);
    add(stem + 'e');
    if (/([b-df-hj-np-tv-z])\1$/.test(stem)) add(stem.slice(0, -1));
  }
  if (w.endsWith('ily')) add(w.slice(0, -3) + 'y');
  if (w.endsWith('ly')) add(w.slice(0, -2));
  return out;
}

/** Từ có thể chạm để tra trong nội dung app → đúng chữ mà ô tra từ sẽ đọc (entry.word trong từ điển). */
function collectLookupWords() {
  const VI = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
  const strings = [];
  const walk = (x) => {
    if (typeof x === 'string') strings.push(x);
    else if (Array.isArray(x)) x.forEach(walk);
    else if (x && typeof x === 'object') Object.values(x).forEach(walk);
  };
  for (const f of ['exam-part5.json', 'reading.json', 'toeic600.json', 'exam-vocab.json', 'phrases.json']) walk(JSON.parse(readFileSync(join(ROOT, 'src/data', f), 'utf8')));
  for (const f of ['grammar.ts', 'grammar-lessons.ts']) for (const m of readFileSync(join(ROOT, 'src/data', f), 'utf8').matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) strings.push(m[1]);
  const lis = JSON.parse(readFileSync(join(ROOT, 'src/data/listening.json'), 'utf8'));
  for (const x of lis.part2) walk([x.q, x.options]);
  for (const x of [...lis.part3, ...lis.part4]) walk([x.lines.map((l) => l.en), x.questions.map((q) => [q.q, q.options])]);
  const p5 = JSON.parse(readFileSync(join(ROOT, 'src/data/part5-extra.json'), 'utf8'));
  walk([p5.pairs.map((p) => p.ex.map((e) => e[0])), Object.values(p5.questions).flat().map((x) => [x.q, x.options])]);
  const tokens = new Set();
  for (const s of strings) if (!VI.test(s)) for (const m of s.matchAll(/[A-Za-z][A-Za-z'’-]*/g)) tokens.add(m[0]);
  const db = new DatabaseSync(join(ROOT, 'assets/dict.db'), { readOnly: true });
  const q = db.prepare('SELECT e.word FROM entries e WHERE e.word = ? COLLATE NOCASE AND EXISTS (SELECT 1 FROM senses WHERE entry_id = e.id) ORDER BY e.word = ? DESC LIMIT 1');
  const out = new Map();
  for (const t of tokens)
    for (const f of baseForms(t)) {
      const r = q.get(f, f);
      if (!r) continue;
      const s = spokenText(r.word);
      if (s.length > 1) out.set(audioKey(s), s);
      break;
    }
  db.close();
  return out;
}

// ---------- Tiến trình con: sinh một phần việc ----------
async function worker(gen, jobsFile) {
  const req = createRequire(join(gen, 'package.json'));
  const { KokoroTTS } = req('kokoro-js');
  const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'q8', device: 'cpu' });
  const jobs = JSON.parse(readFileSync(jobsFile, 'utf8'));
  for (const { text, voice, out } of jobs) {
    const audio = await tts.generate(text, { voice });
    const pcm = trim(audio.audio, audio.sampling_rate);
    encodeAac(pcm, audio.sampling_rate, out);
    process.stdout.write('.');
  }
}

/** Cắt lặng đầu/cuối, chừa 60ms cho tự nhiên. */
function trim(samples, rate) {
  const thr = 0.008;
  let a = 0;
  let b = samples.length - 1;
  while (a < b && Math.abs(samples[a]) < thr) a++;
  while (b > a && Math.abs(samples[b]) < thr) b--;
  const pad = Math.round(rate * 0.06);
  return samples.subarray(Math.max(0, a - pad), Math.min(samples.length, b + pad));
}

/** PCM float → WAV tạm → AAC (.m4a). Kiểm tra lại độ to để không bao giờ ra file câm. */
function encodeAac(f32, rate, out) {
  const peak = f32.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
  if (peak < 0.05) throw new Error(`Kokoro ra âm quá nhỏ (peak ${peak}) cho ${out}`);
  const wav = out + '.wav';
  const data = Buffer.alloc(f32.length * 2);
  for (let i = 0; i < f32.length; i++) data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, f32[i])) * 0x7fff), i * 2);
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVEfmt ', 8);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(data.length, 40);
  writeFileSync(wav, Buffer.concat([h, data]));
  const r = spawnSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', String(BITRATE), wav, out]);
  rmSync(wav, { force: true });
  if (r.status !== 0) throw new Error(`afconvert lỗi: ${r.stderr}`);
}

// ---------- Tiến trình chính ----------
async function main(gen, n) {
  const texts = collectTexts();
  const lookup = collectLookupWords();
  for (const k of texts.keys()) lookup.delete(k);
  const jobs = [];
  const index = [];
  for (const [acc, voice] of Object.entries(VOICES)) {
    const dir = join(ROOT, 'assets/audio', acc);
    mkdirSync(dir, { recursive: true });
    const keep = new Set();
    for (const [key, text] of acc === 'us' ? [...texts, ...lookup] : texts) {
      const f = fileOf(key);
      keep.add(f);
      index.push([`${acc}:${key}`, `${acc}/${f}`]);
      if (!existsSync(join(dir, f))) jobs.push({ text, voice, out: join(dir, f) });
    }
    for (const f of readdirSync(dir)) if (!keep.has(f)) rmSync(join(dir, f)); // dọn file thừa
  }
  console.log(`${texts.size} đoạn × ${Object.keys(VOICES).length} giọng + ${lookup.size} từ tra (giọng Mỹ) · cần sinh ${jobs.length} file · ${n} tiến trình`);

  if (jobs.length) {
    const tmp = join(ROOT, '.expo', 'gen-audio');
    mkdirSync(tmp, { recursive: true });
    // Chia xen kẽ để các tiến trình có lượng việc tương đương
    const shards = Array.from({ length: n }, (_, i) => jobs.filter((_, j) => j % n === i)).filter((s) => s.length);
    await Promise.all(
      shards.map((shard, i) => {
        const f = join(tmp, `jobs-${i}.json`);
        writeFileSync(f, JSON.stringify(shard));
        return new Promise((resolve, reject) => {
          const p = spawn(process.execPath, [fileURLToPath(import.meta.url), '--worker', gen, f], { stdio: ['ignore', 'inherit', 'inherit'] });
          p.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`tiến trình ${i} lỗi (${code})`))));
        });
      }),
    );
    console.log('');
  }

  index.sort((a, b) => a[0].localeCompare(b[0]));
  const lines = index.map(([k, f]) => `  ${JSON.stringify(k)}: require('../../assets/audio/${f}'),`);
  writeFileSync(
    join(ROOT, 'src/data/audio-index.ts'),
    `// TỰ SINH bởi scripts/gen-audio.mjs, đừng sửa tay.\n// Khoá: "<us|gb>:<audioKey(văn bản)>" → file âm thanh làm sẵn (Kokoro-82M, Apache-2.0).\nexport const AUDIO: Record<string, number> = {\n${lines.join('\n')}\n};\n`,
  );
  console.log(`✔ src/data/audio-index.ts: ${index.length} mục`);
}

if (process.argv[2] === '--worker') {
  await worker(process.argv[3], process.argv[4]);
} else {
  const gen = process.argv[2];
  if (!gen) throw new Error('Thiếu thư mục chứa kokoro-js');
  await main(gen, Number(process.argv[3] ?? 6));
}
