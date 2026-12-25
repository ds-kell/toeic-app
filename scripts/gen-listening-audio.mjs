// Sinh giọng đọc cho bài nghe (src/data/listening.json) bằng Kokoro-82M (Apache-2.0), chạy offline trên máy.
//
//   node scripts/gen-listening-audio.mjs <thư-mục-có-kokoro-js> [số-tiến-trình=5]
//
// Đọc cả phần nghe của đề thi thử (src/data/mock-tests.json): khoảng chờ chọn đáp án ghi luôn trong file.
// Mỗi câu Part 2 / mỗi hội thoại / mỗi bài nói là một file. Nhiều người nói = nhiều giọng (Mỹ + Anh).
// Ra:  assets/audio/listening/<hash>.m4a  +  src/data/listening-audio.ts (file + giây bắt đầu từng đoạn, để tô dòng / nghe lại)
// Chạy lại thì chỉ sinh bài có lời thoại hoặc giọng thay đổi, xoá file không còn dùng.
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIR = join(ROOT, 'assets/audio/listening');
const TMP = join(ROOT, '.expo', 'gen-listening');
const INDEX = join(ROOT, 'src/data/listening-audio.ts');
const BITRATE = 40000;
const RATE = 24000;

const NARRATOR = 'am_michael';
/** Giây chờ sau mỗi câu, theo nhịp đề thật: 5 giây ở Part 1–2, 8 giây ở Part 3–4, 12 giây cho câu có bảng */
const WAIT = { short: 5, long: 8, graphic: 12 };

/** Phần nghe của đề thi thử. Mốc thời gian: Part 1 bốn câu; Part 2 câu hỏi, A, B, C; Part 3–4 từng lời thoại rồi từng câu hỏi. */
function mockClips() {
  const { directions, tests } = JSON.parse(readFileSync(join(ROOT, 'src/data/mock-tests.json'), 'utf8'));
  const say = (text, gap = 0) => ({ text, voice: NARRATOR, gap });
  const wait = (gap) => ({ text: '', gap });
  const clips = directions.map((d) => ({ id: `m-dir-${d.part}`, parts: [say(d.text, 0.4), wait(3)] }));
  for (const x of tests.flatMap((t) => t.groups)) {
    if (x.part > 4) continue;
    const { num, q, options } = x.questions[0];
    const letters = (voice) => options.flatMap((o, i) => [{ text: `${'ABCD'[i]}.`, voice, gap: i ? 0.9 : 1.1, mark: true }, { text: o, voice, gap: 0.3 }]);
    let parts;
    if (x.part === 1) parts = [say(`Number ${num}. Look at the picture for number ${num}.`, 0.3), ...letters(x.voices[0]), wait(WAIT.short)];
    else if (x.part === 2) parts = [say(`Number ${num}.`, 0.3), { text: q, voice: x.voices[0], gap: 0.7, mark: true }, ...letters(x.voices[1]), wait(WAIT.short)];
    else {
      const what = `${x.part === 3 ? 'conversation' : x.kind}${x.graphic ? ` and ${x.graphic.kind}` : ''}`;
      parts = [
        say(`Questions ${num} through ${num + 2} refer to the following ${what}.`, 0.3),
        ...x.lines.map((l, i) => ({ text: l.en, voice: x.voices[l.who], gap: i ? 0.45 : 1, mark: true })),
        ...x.questions.flatMap((y, i) => [{ ...say(`Number ${y.num}. ${y.q}`, i ? 0.3 : 1.5), mark: true }, wait(/^Look at the graphic/.test(y.q) ? WAIT.graphic : WAIT.long)]),
      ];
    }
    clips.push({ id: x.id, parts });
  }
  return clips;
}

/** Các đoạn đọc của một bài: { text, voice, gap: giây lặng đứng trước } */
function collect() {
  const d = JSON.parse(readFileSync(join(ROOT, 'src/data/listening.json'), 'utf8'));
  const clips = [];
  for (const x of d.part2) {
    const [ask, reply] = x.voices;
    // Đọc chữ cái tách riêng để nghe rõ "A", "B", "C"; đoạn chữ cái không ghi vào mốc thời gian
    const parts = [{ text: x.q, voice: ask, gap: 0, mark: true }];
    x.options.forEach((o, i) => parts.push({ text: `${'ABC'[i]}.`, voice: reply, gap: i ? 0.9 : 1.1, mark: true }, { text: o, voice: reply, gap: 0.3 }));
    clips.push({ id: x.id, parts });
  }
  for (const x of [...d.part3, ...d.part4])
    clips.push({ id: x.id, parts: x.lines.map((l, i) => ({ text: l.en, voice: x.voices[l.who], gap: i ? 0.45 : 0, mark: true })) });
  clips.push(...mockClips());
  return clips.map((c) => ({ ...c, hash: createHash('sha1').update(JSON.stringify(c.parts)).digest('hex').slice(0, 12) }));
}

function trim(s) {
  let a = 0;
  let b = s.length - 1;
  while (a < b && Math.abs(s[a]) < 0.008) a++;
  while (b > a && Math.abs(s[b]) < 0.008) b--;
  const pad = Math.round(RATE * 0.06);
  return s.subarray(Math.max(0, a - pad), Math.min(s.length, b + pad));
}

/** Đưa mọi giọng về cùng độ to (RMS phần có tiếng), không để vỡ tiếng. */
function level(s) {
  let sum = 0;
  let n = 0;
  let peak = 0;
  for (const x of s) {
    const a = Math.abs(x);
    if (a > peak) peak = a;
    if (a > 0.01) { sum += x * x; n++; }
  }
  if (peak < 0.05) throw new Error('âm quá nhỏ');
  const g = Math.min(0.1 / Math.sqrt(sum / n), 0.95 / peak);
  return s.map((x) => x * g);
}

function encode(f32, out) {
  const data = Buffer.alloc(f32.length * 2);
  for (let i = 0; i < f32.length; i++) data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, f32[i])) * 0x7fff), i * 2);
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVEfmt ', 8);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(data.length, 40);
  const wav = `${out}.wav`;
  const part = `${out}.part.m4a`;
  writeFileSync(wav, Buffer.concat([h, data]));
  const r = spawnSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', String(BITRATE), wav, part]);
  rmSync(wav, { force: true });
  if (r.status !== 0) throw new Error(`afconvert lỗi: ${r.stderr}`);
  renameSync(part, out);
}

async function worker(gen, file) {
  const { KokoroTTS } = createRequire(join(gen, 'package.json'))('kokoro-js');
  const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'q8', device: 'cpu' });
  for (const c of JSON.parse(readFileSync(file, 'utf8'))) {
    const chunks = [];
    const starts = [];
    let len = 0;
    const push = (x) => { chunks.push(x); len += x.length; };
    for (const p of c.parts) {
      push(new Float32Array(Math.round(p.gap * RATE)));
      if (p.mark) starts.push(Math.round((len / RATE) * 100) / 100);
      if (!p.text) continue;
      // Đọc từng câu một: đoạn dài đọc một lượt dễ bị nuốt chữ
      const sentences = p.text.split(/(?<=[.?!])\s+/);
      const joined = [];
      for (const t of sentences) {
        const last = joined.at(-1);
        if (last && (/\b(Mr|Ms|Mrs|Dr)\.$/.test(last) || last.length < 25)) joined[joined.length - 1] = `${last} ${t}`;
        else joined.push(t);
      }
      let first = true;
      for (const t of joined) {
        const a = await tts.generate(t.trim(), { voice: p.voice });
        if (a.sampling_rate !== RATE) throw new Error('tần số lấy mẫu lạ');
        if (!first) push(new Float32Array(Math.round(0.28 * RATE)));
        push(level(trim(a.audio)));
        first = false;
      }
    }
    const pcm = new Float32Array(len);
    let o = 0;
    for (const x of chunks) { pcm.set(x, o); o += x.length; }
    encode(pcm, join(DIR, `${c.hash}.m4a`));
    writeFileSync(join(TMP, `${c.hash}.json`), JSON.stringify({ starts, dur: Math.round((len / RATE) * 100) / 100 }));
    process.stdout.write('.');
  }
}

async function main(gen, n) {
  const clips = collect();
  mkdirSync(DIR, { recursive: true });
  mkdirSync(TMP, { recursive: true });
  // Mốc thời gian đã có trong file chỉ mục cũ → dùng lại, khỏi sinh lại
  const old = new Map();
  if (existsSync(INDEX)) for (const m of readFileSync(INDEX, 'utf8').matchAll(/listening\/(\w+)\.m4a'\), dur: ([\d.]+), starts: (\[[^\]]*\])/g)) old.set(m[1], { dur: +m[2], starts: JSON.parse(m[3]) });
  const timing = (h) => old.get(h) ?? (existsSync(join(TMP, `${h}.json`)) ? JSON.parse(readFileSync(join(TMP, `${h}.json`), 'utf8')) : null);
  const jobs = clips.filter((c) => !existsSync(join(DIR, `${c.hash}.m4a`)) || !timing(c.hash));
  console.log(`${clips.length} bài nghe · cần sinh ${jobs.length} file · ${n} tiến trình`);
  const shards = Array.from({ length: n }, (_, i) => jobs.filter((_, j) => j % n === i)).filter((s) => s.length);
  await Promise.all(
    shards.map((shard, i) => {
      const f = join(TMP, `jobs-${i}.json`);
      writeFileSync(f, JSON.stringify(shard));
      return new Promise((ok, no) => {
        const p = spawn(process.execPath, [fileURLToPath(import.meta.url), '--worker', gen, f], { stdio: ['ignore', 'inherit', 'inherit'] });
        p.on('exit', (code) => (code === 0 ? ok() : no(new Error(`tiến trình ${i} lỗi (${code})`))));
      });
    }),
  );
  const keep = new Set(clips.map((c) => `${c.hash}.m4a`));
  for (const f of readdirSync(DIR)) if (!keep.has(f)) rmSync(join(DIR, f));
  const lines = clips.map((c) => {
    const t = timing(c.hash);
    return `  '${c.id}': { src: require('../../assets/audio/listening/${c.hash}.m4a'), dur: ${t.dur}, starts: ${JSON.stringify(t.starts)} },`;
  });
  writeFileSync(
    INDEX,
    `// TỰ SINH bởi scripts/gen-listening-audio.mjs, đừng sửa tay.\n// starts: giây bắt đầu của từng đoạn (Part 1: A, B, C, D; Part 2: câu hỏi, A, B, C; Part 3–4: từng lời thoại, đề thi thử thêm từng câu hỏi).\nexport const LISTENING_AUDIO: Record<string, { src: number; dur: number; starts: number[] }> = {\n${lines.join('\n')}\n};\n`,
  );
  console.log(`\n✔ src/data/listening-audio.ts: ${clips.length} mục`);
}

if (process.argv[2] === '--worker') await worker(process.argv[3], process.argv[4]);
else {
  if (!process.argv[2]) throw new Error('Thiếu thư mục chứa kokoro-js');
  await main(process.argv[2], Number(process.argv[3] ?? 5));
}
