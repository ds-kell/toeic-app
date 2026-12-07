// Sinh sẵn file phát âm (MP3) cho từ vựng + câu ví dụ bằng Kokoro-82M (Apache-2.0), chạy offline trên máy.
//
//   node scripts/gen-audio.mjs <thư-mục-có-kokoro-js> [số-tiến-trình=6]
//
// <thư-mục-có-kokoro-js>: một thư mục riêng đã `npm install kokoro-js @breezystack/lamejs`
// (không đưa vào dependencies của app). Lần đầu tải model ~90MB từ Hugging Face.
//
// Ra:  assets/audio/{us,gb}/<hash>.mp3   +   src/data/audio-index.ts
// Chạy lại thì chỉ sinh file còn thiếu và xoá file không còn dùng.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const VOICES = { us: 'af_heart', gb: 'bf_emma' };
const KBPS = 32;

// Giống src/lib/audio-key.ts
const audioKey = (t) => t.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
const fileOf = (key) => createHash('sha1').update(key).digest('hex').slice(0, 12) + '.mp3';

function collectTexts() {
  const read = (f) => JSON.parse(readFileSync(join(ROOT, 'src/data', f), 'utf8'));
  const words = [...read('toeic600.json').words, ...read('exam-vocab.json').words];
  const texts = new Map(); // key → văn bản gốc để đọc
  for (const w of words) {
    for (const t of [w.word, w.ex]) {
      if (!t || !t.trim()) continue;
      const k = audioKey(t);
      if (!texts.has(k)) texts.set(k, t.trim());
    }
  }
  return texts;
}

// ---------- Tiến trình con: sinh một phần việc ----------
async function worker(gen, jobsFile) {
  const req = createRequire(join(gen, 'package.json'));
  const { KokoroTTS } = req('kokoro-js');
  // lamejs là gói ESM: require() chỉ ra bản IIFE rỗng → import thẳng file ESM
  const { Mp3Encoder } = await import(pathToFileURL(join(gen, 'node_modules/@breezystack/lamejs/dist/lamejs.js')).href);
  const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'q8', device: 'cpu' });
  const jobs = JSON.parse(readFileSync(jobsFile, 'utf8'));
  for (const { text, voice, out } of jobs) {
    const audio = await tts.generate(text, { voice });
    const pcm = trim(audio.audio, audio.sampling_rate);
    writeFileSync(out, encodeMp3(Mp3Encoder, pcm, audio.sampling_rate));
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

function encodeMp3(Mp3Encoder, f32, rate) {
  const enc = new Mp3Encoder(1, rate, KBPS);
  const i16 = new Int16Array(f32.length);
  for (let i = 0; i < f32.length; i++) i16[i] = Math.max(-1, Math.min(1, f32[i])) * 0x7fff;
  const parts = [];
  for (let i = 0; i < i16.length; i += 1152) {
    const buf = enc.encodeBuffer(i16.subarray(i, i + 1152));
    if (buf.length) parts.push(Buffer.from(buf));
  }
  const end = enc.flush();
  if (end.length) parts.push(Buffer.from(end));
  return Buffer.concat(parts);
}

// ---------- Tiến trình chính ----------
async function main(gen, n) {
  const texts = collectTexts();
  const jobs = [];
  const index = [];
  for (const [acc, voice] of Object.entries(VOICES)) {
    const dir = join(ROOT, 'assets/audio', acc);
    mkdirSync(dir, { recursive: true });
    const keep = new Set();
    for (const [key, text] of texts) {
      const f = fileOf(key);
      keep.add(f);
      index.push([`${acc}:${key}`, `${acc}/${f}`]);
      if (!existsSync(join(dir, f))) jobs.push({ text, voice, out: join(dir, f) });
    }
    for (const f of readdirSync(dir)) if (!keep.has(f)) rmSync(join(dir, f)); // dọn file thừa
  }
  console.log(`${texts.size} đoạn × ${Object.keys(VOICES).length} giọng · cần sinh ${jobs.length} file · ${n} tiến trình`);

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
    `// TỰ SINH bởi scripts/gen-audio.mjs, đừng sửa tay.\n// Khoá: "<us|gb>:<audioKey(văn bản)>" → file MP3 làm sẵn (Kokoro-82M, Apache-2.0).\nexport const AUDIO: Record<string, number> = {\n${lines.join('\n')}\n};\n`,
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
