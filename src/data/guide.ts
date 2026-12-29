import type { Part } from './mock';

/** Hướng dẫn làm từng Part, viết cho người nhắm mốc 700. `goal`: số câu nên đúng (tổng xem src/lib/roadmap.ts). */
export type PartGuide = {
  part: Part;
  total: number;
  goal: number;
  /** Phần này hỏi gì */
  about: string;
  /** Làm gì trong phòng thi, theo thứ tự */
  steps: string[];
  /** Bẫy hay gặp: dấu hiệu → cách tránh */
  traps: { sign: string; fix: string }[];
  example?: { en: string; note: string };
  /** Cách luyện để lên điểm */
  train: string[];
  href: string;
  cta: string;
};

export const PART_GUIDES: PartGuide[] = [
  {
    part: 1,
    total: 6,
    goal: 5,
    about: 'Xem một bức ảnh, nghe 4 câu tả và chọn câu đúng nhất. Các câu không in trên đề.',
    steps: [
      'Trong lúc nghe hướng dẫn, nhìn ảnh và tự nói thầm: ai, đang làm gì, có vật gì, vật nằm ở đâu.',
      'Nghe động từ trước. Sai động từ là loại ngay, dù danh từ có trong ảnh.',
      'Loại dần từng câu. Còn hai câu thì chọn câu tả điều nhìn thấy chắc chắn, không chọn câu phải suy đoán.',
    ],
    traps: [
      { sign: 'Nhắc tới vật có trong ảnh nhưng sai hành động', fix: 'Nghe trọn câu, đừng chọn chỉ vì nghe được một danh từ quen.' },
      { sign: '"is being + V3" khi ảnh không có người', fix: 'Dạng này thường nghĩa là việc đang được làm ngay lúc đó. Không thấy ai làm thì thường sai.' },
      { sign: 'Từ có âm gần giống', fix: 'walking / working, copy / coffee: dựa vào ảnh để phân biệt.' },
    ],
    example: { en: 'Some boxes have been stacked. / Some boxes are being stacked.', note: 'Câu đầu: hộp đã xếp xong. Câu sau: có người đang xếp.' },
    train: ['Làm phần tranh trong đề thi thử, xem lại lời thoại của cả 4 câu chứ không chỉ câu đúng.', 'Gặp ảnh bất kỳ, tập nói 3 câu tiếng Anh: người, hành động, vị trí đồ vật.'],
    href: '/home/exam',
    cta: 'Mở đề thi thử',
  },
  {
    part: 2,
    total: 25,
    goal: 20,
    about: 'Nghe một câu hỏi hoặc câu nói, rồi ba câu đáp. Không có chữ nào trên đề nên chỉ dựa vào tai.',
    steps: [
      'Dồn sức nghe 3–4 từ đầu: who, when, where, why, how, hay câu hỏi có/không. Nhẩm lại từ đó cho tới khi nghe hết đáp án.',
      'Câu hỏi bằng wh- thì loại ngay câu đáp bắt đầu bằng Yes hoặc No.',
      'Mỗi câu đáp tự hỏi "trả lời vậy có hợp lý không?". Đáp án đúng nhiều khi không trả lời thẳng.',
      'Lỡ mất câu nào thì chọn đại rồi bỏ qua. Tiếc một câu dễ làm mất luôn câu sau.',
    ],
    traps: [
      { sign: 'Đáp án lặp lại một từ trong câu hỏi', fix: 'Rất hay là bẫy. Nghe thấy từ giống hệt thì nghi ngờ trước.' },
      { sign: 'Từ cùng chủ đề nhưng lạc câu hỏi', fix: 'Hỏi "khi nào họp" mà đáp "phòng họp tầng 3" là trả lời cho where.' },
      { sign: 'Câu đáp gián tiếp', fix: '"I haven\'t checked yet", "Ask Maria" có thể đúng cho gần như mọi câu hỏi thông tin.' },
    ],
    example: { en: 'When will the new desks arrive? – Didn\'t you get the e-mail?', note: 'Không nói ngày giờ, nhưng ý là "thông tin nằm trong e-mail". Đây là đáp án đúng kiểu gián tiếp.' },
    train: ['Luyện theo từng dạng câu hỏi, dạng nào dưới 70% thì làm thêm.', 'Câu sai: mở lời thoại, nghe lại từng dòng rồi nói theo tới khi khớp nhịp.'],
    href: '/home/listening?part=2',
    cta: 'Luyện Part 2',
  },
  {
    part: 3,
    total: 39,
    goal: 30,
    about: '13 hội thoại của 2–3 người, mỗi bài 3 câu hỏi in sẵn. Vài bài có bảng hoặc sơ đồ đi kèm.',
    steps: [
      'Đọc trước 3 câu hỏi trước khi hội thoại bắt đầu, gạch trong đầu từ khoá: ai, việc gì, khi nào. Kịp thì đọc thêm đáp án.',
      'Đáp án thường xuất hiện theo thứ tự câu hỏi. Nghe tới đâu chọn tới đó, đừng đợi hết bài.',
      'Khi máy đọc lại câu hỏi thì tô nhanh cho xong, dùng thời gian còn lại đọc trước 3 câu của bài sau.',
      'Bài có bảng: nhìn bảng xem đáp án là cột nào, rồi chờ nghe thông tin ở cột kia.',
    ],
    traps: [
      { sign: 'Đáp án dùng lại đúng từ vừa nghe', fix: 'Đáp án đúng thường nói lại bằng từ khác: "bike" thành "vehicle", "call" thành "contact".' },
      { sign: 'Đổi ý giữa chừng', fix: 'Nghe tới but, actually, unfortunately thì phần sau mới quyết định.' },
      { sign: '"Why does the man say, …?"', fix: 'Hỏi ý định, không hỏi nghĩa đen. Dựa vào câu nói ngay trước đó.' },
    ],
    example: { en: 'W: The printer\'s jammed again. M: I\'ll call the technician.', note: 'Hỏi "What will the man do?" thì đáp án thường viết là "Contact a repair person".' },
    train: ['Lần 1 làm như thi. Lần 2 nghe lại không nhìn chữ. Lần 3 mở lời thoại, tra từ lạ. Lần 4 nói theo cả bài.', 'Làm ít bài mà mổ kỹ tốt hơn làm nhiều rồi chỉ xem đáp án.'],
    href: '/home/listening?part=3',
    cta: 'Luyện Part 3',
  },
  {
    part: 4,
    total: 30,
    goal: 23,
    about: '10 bài nói của một người: tin nhắn thoại, thông báo, quảng cáo, bản tin, phát biểu. Mỗi bài 3 câu hỏi.',
    steps: [
      'Nghe câu dẫn "Questions 71 through 73 refer to the following…" để biết là loại bài nào.',
      'Hai câu đầu của bài thường cho biết người nói là ai, ở đâu, nói về việc gì.',
      'Câu cuối thường hỏi việc sắp làm hoặc điều người nghe được yêu cầu: chờ nghe please, you can, next.',
    ],
    traps: [
      { sign: 'Nhiều con số, ngày giờ', fix: 'Đọc câu hỏi trước để biết cần con số nào, bỏ qua các số khác.' },
      { sign: 'Nói liền một mạch, không có người đáp', fix: 'Mất một ý thì bỏ, bắt lại từ câu sau. Đừng dừng để dịch.' },
    ],
    example: { en: 'You\'ve reached Hill Dental. Our office is closed for the holiday.', note: 'Nhận ra ngay đây là lời nhắn tự động của phòng khám. Câu hỏi hay gặp: vì sao văn phòng đóng cửa.' },
    train: ['Học theo loại bài: mỗi loại có trình tự gần như cố định, quen trình tự thì đoán trước được ý sau.', 'Chép chính tả 3–4 câu của mỗi bài sai để biết mình hụt âm nào.'],
    href: '/home/listening?part=4',
    cta: 'Luyện Part 4',
  },
  {
    part: 5,
    total: 30,
    goal: 24,
    about: '30 câu điền từ vào chỗ trống. Đây là phần dễ lấy điểm nhất nếu nắm chắc quy tắc.',
    steps: [
      'Nhìn 4 đáp án trước. Cùng một gốc từ là câu từ loại hoặc thì. Bốn từ khác nhau là câu từ vựng hoặc liên từ.',
      'Câu từ loại: chỉ nhìn từ ngay trước và ngay sau chỗ trống, thường không cần dịch.',
      'Câu từ vựng: đọc cả câu, để ý giới từ đi kèm.',
      'Quá 30 giây chưa ra thì chọn đáp án hợp nhất rồi đi tiếp. Mục tiêu khoảng 10–12 phút cho cả 30 câu.',
    ],
    traps: [
      { sign: 'Dịch cả câu cho mọi câu hỏi', fix: 'Tốn giờ của Part 7. Câu từ loại chỉ mất khoảng 10 giây.' },
      { sign: 'although / despite, because / because of', fix: 'Sau chỗ trống có chủ ngữ và động từ thì chọn liên từ; chỉ có cụm danh từ thì chọn giới từ.' },
      { sign: 'Chủ ngữ xa động từ', fix: 'Gạch bỏ cụm "of…", "with…", mệnh đề which/who ở giữa rồi mới chia động từ.' },
    ],
    example: { en: 'The manager spoke ------- about the new policy. (clear / clearly / clarity / clearer)', note: 'Bổ nghĩa cho động từ spoke nên cần trạng từ: clearly.' },
    train: ['Ưu tiên 8 chủ điểm ở Chặng 1, vì các phần khác đều dùng tới.', 'Mỗi câu sai ghi được một câu "vì sao đáp án kia sai" thì mới tính là đã học.'],
    href: '/grammar',
    cta: 'Luyện Part 5',
  },
  {
    part: 6,
    total: 16,
    goal: 12,
    about: '4 đoạn văn ngắn, mỗi đoạn 4 chỗ trống. Trong đó có câu yêu cầu điền nguyên một câu.',
    steps: [
      'Đọc lướt từ đầu đoạn, đừng nhảy thẳng tới chỗ trống: thì và từ nối phụ thuộc câu trước.',
      'Câu chia thì: tìm mốc thời gian ở câu khác trong đoạn, kể cả ngày gửi thư.',
      'Câu điền nguyên câu để làm sau cùng. Xem this, it, they, however trong đáp án có nối được với câu trước không.',
      'Dành khoảng 8–10 phút cho cả phần.',
    ],
    traps: [
      { sign: 'Đáp án đúng ngữ pháp khi đứng một mình', fix: 'Phải hợp cả đoạn. Đọc thêm một câu trước và một câu sau.' },
      { sign: 'Từ nối: however, therefore, in addition', fix: 'Tự nói quan hệ giữa hai câu bằng tiếng Việt trước, rồi mới nhìn đáp án.' },
    ],
    train: ['Làm xong thì đọc lại cả đoạn đã điền đủ một lượt để quen cách các câu nối nhau.'],
    href: '/grammar/reading?part=6',
    cta: 'Luyện Part 6',
  },
  {
    part: 7,
    total: 54,
    goal: 36,
    about: '54 câu đọc hiểu: bài một văn bản trước, rồi tới bài hai và ba văn bản. Khó nhất là kịp giờ.',
    steps: [
      'Đọc tiêu đề, người gửi, người nhận để biết loại văn bản. Rồi đọc câu hỏi, sau đó mới tìm trong bài.',
      'Làm câu hỏi chi tiết trước, câu ý chính và câu suy luận sau.',
      'Bài nhiều văn bản: thường có câu phải ghép thông tin từ hai văn bản. Tìm thứ xuất hiện ở cả hai như tên, ngày, mã, giá.',
      'Câu NOT / except: dò từng đáp án, gạch cái có trong bài.',
      'Một bài quá 6 phút thì chốt đáp án rồi đi tiếp. Còn 2 phút cuối thì điền hết câu trống.',
    ],
    traps: [
      { sign: 'Đáp án có đúng từ trong bài', fix: 'Kiểm tra lại cả ý. Đáp án đúng thường được viết lại bằng từ khác.' },
      { sign: 'Đáp án nghe hợp lý ngoài đời', fix: 'Chỉ chọn điều bài có nói hoặc suy ra được từ bài.' },
      { sign: 'Câu hỏi nghĩa của một từ', fix: 'Thay từng đáp án vào câu. Nghĩa quen nhất hay là bẫy.' },
    ],
    train: [
      'Giai đoạn đầu không bấm giờ, làm cho đúng. Đạt 70% rồi mới ép giờ: khoảng 1 phút một câu.',
      'Sau khi chấm, tìm đúng câu trong bài chứa đáp án của từng câu sai.',
      'Với mốc 700, sai khoảng 18 câu phần này vẫn ổn. Đừng kẹt ở bài khó mà bỏ trống bài dễ phía sau.',
    ],
    href: '/grammar/reading?part=7',
    cta: 'Luyện Part 7',
  },
];

/** Cách học chung, áp dụng cho mọi chặng. */
export const STUDY_RULES: { title: string; text: string }[] = [
  { title: 'Chữa bài lâu hơn làm bài', text: 'Làm 10 câu thì dành ít nhất ngần ấy thời gian để chữa. Mỗi câu sai trả lời ba ý: sai vì thiếu từ, thiếu quy tắc, hay đọc/nghe ẩu? Lần sau nhận ra bằng dấu hiệu nào?' },
  { title: 'Tự kiểm tra, đừng đọc đi đọc lại', text: 'Che nghĩa rồi tự nhớ, làm lại câu sai sau vài ngày. Nghiên cứu về cách học đánh giá tự kiểm tra và học rải nhiều ngày hiệu quả hơn hẳn đọc lại.' },
  { title: 'Ngày nào cũng ôn từ đến hạn trước', text: 'Ôn thẻ cũ xong mới học từ mới. Bỏ vài ngày là thẻ dồn lại, khi đó giảm từ mới chứ đừng bỏ ôn.' },
  { title: 'Nghe bằng tai rồi mới nhìn chữ', text: 'Nghe 2 lần không nhìn lời thoại, sau đó mới mở ra xem mình hụt chỗ nào, rồi nói theo. Nhìn chữ ngay từ đầu là đang luyện đọc, không phải luyện nghe.' },
  { title: 'Thêm tiếng Anh thật ngoài app', text: 'App không đủ lấp hết số giờ cần học. Mỗi ngày thêm 15–20 phút nghe podcast hoặc tin tiếng Anh chậm (như VOA Learning English), hoặc đọc e-mail và bài báo ngắn. Gặp từ lạ thì tra và thêm vào sổ tay để ôn chung. Gần ngày thi nên làm thêm đề chính thức của ETS để quen độ khó thật.' },
];

/** Chia giờ phần đọc (75 phút) và việc cần làm trong phòng thi. */
export const EXAM_DAY: { title: string; text: string }[] = [
  { title: 'Part 5: khoảng 11 phút', text: 'Trung bình hơn 20 giây một câu.' },
  { title: 'Part 6: khoảng 9 phút', text: 'Hơn 2 phút một đoạn. Xong Part 5 và 6 trong khoảng 20 phút là đúng nhịp.' },
  { title: 'Part 7: khoảng 53 phút', text: 'Khoảng 1 phút một câu. Bài một văn bản dễ hơn nên làm chắc trước.' },
  { title: '2 phút cuối: không bỏ trống câu nào', text: 'TOEIC không trừ điểm câu sai, nên câu nào chưa làm cũng chọn một đáp án.' },
  { title: 'Phần nghe: mất câu nào bỏ câu đó', text: 'Băng chỉ phát một lần. Chọn đại rồi quay lại bài đang phát.' },
];
