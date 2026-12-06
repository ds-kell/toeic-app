// Chuyển toeic_600_words.csv (github.com/tranngocminhhieu/toeic-600-words-dataset) sang src/data/toeic600.json
// Chạy: node scripts/convert-toeic600.mjs <đường-dẫn-csv>
import { readFileSync, writeFileSync } from 'node:fs';

const TOPIC_VI = {
  Accounting: 'Kế toán', Airlines: 'Hàng không', 'Apply and Interviewing': 'Ứng tuyển & Phỏng vấn',
  Banking: 'Ngân hàng', 'Board Meeting & Committees': 'Họp HĐQT & Ủy ban', 'Business Planning': 'Kế hoạch kinh doanh',
  'Car Rentals': 'Thuê xe', 'Computers and the Internet': 'Máy tính & Internet', Conference: 'Hội nghị',
  Contracts: 'Hợp đồng', 'Cooking As A Career': 'Nghề nấu ăn', Correspondence: 'Thư từ', 'Eating Out': 'Ăn ngoài',
  Electronics: 'Điện tử', Events: 'Sự kiện', 'Financial Statements': 'Báo cáo tài chính', 'General Travel': 'Du lịch',
  Health: 'Sức khỏe', 'Hiring and Training': 'Tuyển dụng & Đào tạo', Hospitals: 'Bệnh viện', Hotels: 'Khách sạn',
  Inventory: 'Hàng tồn kho', Investment: 'Đầu tư', Invoice: 'Hóa đơn', 'Job Ads & Recruitment': 'Tin tuyển dụng',
  Marketing: 'Marketing', Media: 'Truyền thông', Movies: 'Phim ảnh', Museums: 'Bảo tàng', Music: 'Âm nhạc',
  'Office Procedures': 'Quy trình văn phòng', 'Office Technology': 'Thiết bị văn phòng', 'Ordering Lunch': 'Đặt cơm trưa',
  'Ordering Supplies': 'Đặt văn phòng phẩm', Pharmacy: 'Nhà thuốc', 'Product Development': 'Phát triển sản phẩm',
  'Property & Departments': 'Bất động sản & Phòng ban', 'Quality Control': 'Kiểm soát chất lượng',
  'Renting and Leasing': 'Thuê & Cho thuê', 'Salaries & Benefits': 'Lương & Phúc lợi',
  'Selecting A Restaurant': 'Chọn nhà hàng', Shipping: 'Vận chuyển', Shopping: 'Mua sắm', Taxes: 'Thuế',
  Theater: 'Nhà hát', Trains: 'Tàu hỏa', Warranties: 'Bảo hành',
  "Dentist's Office": 'Phòng khám nha khoa', "Doctor's Office": 'Phòng khám bác sĩ',
  'Promotions, Pensions & Award': 'Thăng chức, Lương hưu & Khen thưởng',
};

function parseCsv(text) {
  const rows = [];
  let row = [], field = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') q = false;
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

const src = process.argv[2];
if (!src) throw new Error('Thiếu đường dẫn CSV');
const [header, ...rows] = parseCsv(readFileSync(src, 'utf8').replace(/^﻿/, ''));
const col = Object.fromEntries(header.map((h, i) => [h.trim(), i]));

const topics = [];
const seen = new Set();
const words = [];
for (const r of rows) {
  if (r.length < header.length) continue;
  const get = (k) => (r[col[k]] ?? '').trim().replace(/\s+/g, ' ');
  const topicEn = get('topic');
  const word = get('english');
  if (!word || !topicEn) continue;
  const topicId = topicEn.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
  if (!seen.has(topicId)) {
    seen.add(topicId);
    topics.push({ id: topicId, en: topicEn, vi: TOPIC_VI[topicEn] ?? topicEn });
  }
  words.push({
    id: `${topicId}:${word.toLowerCase()}`,
    word,
    pos: get('type').replace(/\.$/, '').replace('perp', 'prep'),
    ipa: get('pronounce'),
    vi: get('vietnamese'),
    def: get('explain'),
    ex: get('example'),
    exVi: get('example_vietnamese'),
    topic: topicId,
  });
}

const ids = new Set();
for (const w of words) {
  if (ids.has(w.id)) throw new Error('Trùng id: ' + w.id);
  ids.add(w.id);
}
writeFileSync(new URL('../src/data/toeic600.json', import.meta.url), JSON.stringify({ topics, words }));
console.log(`OK: ${words.length} từ, ${topics.length} chủ đề`);
