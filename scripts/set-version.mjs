// Đặt version app từ tag git: node scripts/set-version.mjs v1.2.3
//   expo.version = 1.2.3, android.versionCode = 10203, ios.buildNumber = "10203"
// (versionCode phải tăng dần qua mỗi bản để Android cho cài đè.)
import { readFileSync, writeFileSync } from 'node:fs';

const tag = process.argv[2] ?? '';
const m = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(tag);
if (!m) throw new Error(`Tag không đúng dạng vX.Y.Z: "${tag}"`);
const [major, minor, patch] = m.slice(1).map(Number);
if (minor > 99 || patch > 99) throw new Error('minor/patch tối đa 99');
const code = major * 10000 + minor * 100 + patch;

const file = new URL('../app.json', import.meta.url);
const app = JSON.parse(readFileSync(file, 'utf8'));
app.expo.version = `${major}.${minor}.${patch}`;
app.expo.android.versionCode = code;
app.expo.ios.buildNumber = String(code);
writeFileSync(file, JSON.stringify(app, null, 2) + '\n');
console.log(`version ${app.expo.version} · versionCode ${code}`);
