// Sinh sẵn file phát âm (MP3) cho từ vựng + câu ví dụ bằng Kokoro-82M (Apache-2.0), chạy offline trên máy.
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
  const words = [...read('toeic600.json').words, ...read('exam-vocab.json').words, ...read('phrases.json').words];
  const texts = new Map(); // key → văn bản gốc để đọc
  for (const w of words) {
    for (const t of [w.word, w.ex]) {
      const s = t ? spokenText(t) : '';
      if (!s) continue;
      const k = audioKey(s);
      if (!texts.has(k)) texts.set(k, s);
    }
  }
  return texts;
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
