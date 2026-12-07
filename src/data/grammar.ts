// Câu hỏi ngữ pháp kiểu TOEIC Part 5.
// - Câu soạn riêng: thêm object vào `questions` của chủ điểm. `answer` là chỉ số đáp án đúng (0–3).
// - Câu từ đề thật: src/data/exam-part5.json (gộp vào chủ điểm theo `topicId`, có `source`).
// - Bản dịch tiếng Việt của câu soạn riêng: src/data/grammar-vi.json (khoá = câu tiếng Anh).
import EXAM from './exam-part5.json';
import VI from './grammar-vi.json';

export type Question = {
  q: string; // dùng "-------" cho chỗ trống
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  explain: string;
  vi?: string; // bản dịch cả câu (đã điền đáp án đúng)
  source?: string; // vd "ETS 2026 · Test 1 · câu 101"
};

type ExamQuestion = Question & { topicId: string };

export type GrammarTopic = {
  id: string;
  name: string;
  tips: string[];
  questions: Question[];
};

export const GRAMMAR: GrammarTopic[] = [
  {
    id: 'word-form',
    name: 'Từ loại (Word form)',
    tips: [
      'Sau mạo từ/tính từ sở hữu (a, the, his, their...) + ___ + giới từ/động từ → danh từ.',
      'Trước danh từ → tính từ. Sau to be / become / seem / remain → tính từ.',
      'Bổ nghĩa cho động từ, tính từ, cả câu → trạng từ (thường đuôi -ly).',
      'Đuôi danh từ: -tion, -ment, -ness, -ity, -ance/-ence, -er/-or (chỉ người).',
      'Đuôi tính từ: -ive, -ful, -able/-ible, -ous, -al, -ent/-ant.',
    ],
    questions: [
      { q: 'The marketing team made a ------- decision to postpone the product launch.', options: ['strategy', 'strategic', 'strategically', 'strategize'], answer: 1, explain: 'Đứng trước danh từ "decision" cần tính từ → strategic.' },
      { q: 'Ms. Tanaka has been working ------- to finish the report before the deadline.', options: ['diligent', 'diligence', 'diligently', 'more diligent'], answer: 2, explain: 'Bổ nghĩa cho động từ "working" cần trạng từ → diligently.' },
      { q: 'The ------- of the new software has reduced processing time by 30 percent.', options: ['implement', 'implementation', 'implemented', 'implementing'], answer: 1, explain: 'Sau "The" và trước "of" cần danh từ → implementation.' },
      { q: 'Customer reviews of the hotel have been extremely -------.', options: ['favor', 'favorably', 'favorable', 'favoring'], answer: 2, explain: 'Sau "have been" (to be) + trạng từ "extremely" cần tính từ → favorable.' },
      { q: 'All ------- for the sales position must submit a résumé by May 15.', options: ['applicants', 'applications', 'applies', 'applicable'], answer: 0, explain: '"must submit a résumé" → chủ ngữ là người → applicants (người nộp đơn). Applications là đơn, không thể tự nộp.' },
      { q: 'The new policy will be applied ------- to all employees regardless of position.', options: ['equal', 'equally', 'equality', 'equalize'], answer: 1, explain: 'Bổ nghĩa cho động từ "be applied" cần trạng từ → equally.' },
      { q: 'Mr. Kim is ------- for managing the company’s social media accounts.', options: ['responsibility', 'responsibly', 'responsible', 'response'], answer: 2, explain: 'Cấu trúc be responsible for (chịu trách nhiệm về) → tính từ responsible.' },
      { q: 'The factory has increased its ------- by hiring additional workers.', options: ['productive', 'productively', 'productivity', 'produce'], answer: 2, explain: 'Sau tính từ sở hữu "its" cần danh từ → productivity (năng suất).' },
    ],
  },
  {
    id: 'tenses',
    name: 'Thì của động từ',
    tips: [
      'Dấu hiệu hiện tại hoàn thành: since, for, already, yet, recently, so far, over the past...',
      'Quá khứ đơn: yesterday, last week, ago, in 2019.',
      'Tương lai: next, tomorrow, upcoming; mệnh đề "when/after/before/as soon as" chia hiện tại thay cho tương lai.',
      'By + mốc tương lai → tương lai hoàn thành (will have + V3).',
      'Hiện tại đơn: thói quen, lịch trình (every, usually, regularly).',
    ],
    questions: [
      { q: 'Sales of electric bicycles ------- steadily since the beginning of the year.', options: ['rise', 'rose', 'have risen', 'will rise'], answer: 2, explain: '"since the beginning of the year" → hiện tại hoàn thành → have risen.' },
      { q: 'The board ------- the proposal at last Tuesday’s meeting.', options: ['approves', 'approved', 'has approved', 'will approve'], answer: 1, explain: '"last Tuesday" là mốc quá khứ xác định → quá khứ đơn approved.' },
      { q: 'Please call Mr. Ortiz as soon as the shipment -------.', options: ['arrives', 'will arrive', 'arrived', 'is arriving'], answer: 0, explain: 'Mệnh đề thời gian "as soon as" chia hiện tại đơn dù nói về tương lai → arrives.' },
      { q: 'By the end of next month, the construction crew ------- the new wing of the hospital.', options: ['completes', 'completed', 'has completed', 'will have completed'], answer: 3, explain: '"By the end of next month" → tương lai hoàn thành → will have completed.' },
      { q: 'The maintenance staff ------- the air-conditioning units every three months.', options: ['inspect', 'inspecting', 'was inspected', 'have been inspected'], answer: 0, explain: '"every three months" → thói quen, hiện tại đơn; staff là chủ ngữ số nhiều → inspect.' },
      { q: 'Ms. Ruiz ------- with the company for ten years when she was promoted to director.', options: ['works', 'has worked', 'had worked', 'will work'], answer: 2, explain: 'Hành động xảy ra trước một hành động quá khứ khác (was promoted) → quá khứ hoàn thành had worked.' },
      { q: 'The CEO ------- a press conference tomorrow to announce the merger.', options: ['held', 'will hold', 'has held', 'holding'], answer: 1, explain: '"tomorrow" → tương lai → will hold.' },
    ],
  },
  {
    id: 'passive',
    name: 'Bị động / Chủ động',
    tips: [
      'Bị động: be + V3. Chủ ngữ là vật chịu tác động (report, product, order...).',
      'Nếu sau chỗ trống có tân ngữ (danh từ) → thường là chủ động.',
      'Nếu sau chỗ trống là "by + người" hoặc giới từ/hết câu → thường là bị động.',
      'Động từ nội động (arrive, occur, happen, rise) không có bị động.',
    ],
    questions: [
      { q: 'All expense reports must ------- to the accounting department by Friday.', options: ['submit', 'be submitted', 'submitting', 'have submitted'], answer: 1, explain: 'Chủ ngữ "reports" không tự nộp; sau chỗ trống không có tân ngữ → bị động be submitted.' },
      { q: 'The new branch office ------- by more than 200 customers on its opening day.', options: ['visited', 'was visited', 'visiting', 'has visited'], answer: 1, explain: 'Có "by more than 200 customers" → bị động was visited.' },
      { q: 'Our technicians ------- the equipment before every shift.', options: ['check', 'are checked', 'is checking', 'been checked'], answer: 0, explain: 'Chủ ngữ là người, sau có tân ngữ "the equipment" → chủ động check.' },
      { q: 'The conference ------- in Hanoi next spring.', options: ['holds', 'will hold', 'will be held', 'has held'], answer: 2, explain: 'Hội nghị "được tổ chức" → bị động; "next spring" → tương lai → will be held.' },
      { q: 'Several errors ------- in the financial statements during the audit.', options: ['were found', 'found', 'finding', 'have found'], answer: 0, explain: 'Lỗi "được tìm thấy", không có tân ngữ phía sau → bị động were found.' },
      { q: 'The delay ------- because of a computer malfunction at the airport.', options: ['was occurred', 'occurred', 'is occurring by', 'been occurred'], answer: 1, explain: '"occur" là nội động từ, không dùng bị động → occurred.' },
    ],
  },
  {
    id: 'prepositions',
    name: 'Giới từ',
    tips: [
      'Thời gian: at + giờ, on + ngày/thứ, in + tháng/năm/mùa; by (trước/không muộn hơn), until (kéo dài đến).',
      'during + danh từ (trong suốt); within + khoảng thời gian (trong vòng).',
      'Hay gặp: responsible for, in charge of, comply with, depend on, in accordance with, prior to.',
      'despite / in spite of + danh từ; although + mệnh đề.',
    ],
    questions: [
      { q: 'Applications must be received ------- June 30 to be considered.', options: ['by', 'until', 'since', 'during'], answer: 0, explain: '"by" = không muộn hơn (hạn chót). "until" dùng cho hành động kéo dài.' },
      { q: 'The store will remain open ------- 9 P.M. throughout the holiday season.', options: ['by', 'until', 'at', 'within'], answer: 1, explain: 'Trạng thái "remain open" kéo dài tới 9 P.M. → until.' },
      { q: 'Refunds will be issued ------- 14 days of receiving the returned item.', options: ['during', 'within', 'between', 'among'], answer: 1, explain: '"within + khoảng thời gian" = trong vòng 14 ngày.' },
      { q: 'Mobile phones must be turned off ------- the presentation.', options: ['while', 'during', 'when', 'for'], answer: 1, explain: 'Trước danh từ "the presentation" cần giới từ → during. While/when đi với mệnh đề.' },
      { q: 'The new factory was built in accordance ------- environmental regulations.', options: ['to', 'for', 'with', 'by'], answer: 2, explain: 'Cụm cố định: in accordance with (phù hợp với, theo đúng).' },
      { q: 'Please read the safety instructions ------- operating the machine.', options: ['prior to', 'because of', 'instead', 'according'], answer: 0, explain: 'prior to + V-ing/N = trước khi.' },
      { q: 'The meeting room is located ------- the third floor.', options: ['in', 'at', 'on', 'over'], answer: 2, explain: 'Tầng nhà dùng on: on the third floor.' },
    ],
  },
  {
    id: 'conjunctions',
    name: 'Liên từ & Giới từ (though / despite...)',
    tips: [
      'Theo sau là mệnh đề (S + V): although, because, since, while, unless, once, as soon as.',
      'Theo sau là danh từ/V-ing: despite, in spite of, because of, due to, owing to.',
      'Trạng từ liên kết (đứng sau dấu chấm/chấm phẩy): however, therefore, moreover, otherwise.',
      'Cặp: both...and, either...or, neither...nor, not only...but also.',
    ],
    questions: [
      { q: '------- the heavy rain, the outdoor concert went ahead as planned.', options: ['Although', 'Despite', 'Because', 'However'], answer: 1, explain: 'Sau chỗ trống là cụm danh từ "the heavy rain" → Despite.' },
      { q: '------- sales increased last quarter, profits remained flat.', options: ['Despite', 'Due to', 'Although', 'Therefore'], answer: 2, explain: 'Sau chỗ trống là mệnh đề (sales increased) + nghĩa tương phản → Although.' },
      { q: 'The flight was canceled ------- mechanical problems.', options: ['because', 'due to', 'so that', 'although'], answer: 1, explain: 'Sau là cụm danh từ "mechanical problems" + nghĩa nguyên nhân → due to.' },
      { q: 'Employees may work from home ------- they have their manager’s approval.', options: ['unless', 'as long as', 'despite', 'whereas'], answer: 1, explain: 'Nghĩa điều kiện "miễn là" → as long as. Unless = trừ khi (ngược nghĩa).' },
      { q: 'The software is easy to use; -------, it is very affordable.', options: ['moreover', 'although', 'despite', 'because'], answer: 0, explain: 'Sau dấu chấm phẩy + dấu phẩy → trạng từ liên kết; nghĩa bổ sung → moreover.' },
      { q: 'Visitors can pay ------- by credit card or in cash.', options: ['both', 'either', 'neither', 'whether'], answer: 1, explain: 'Cặp either ... or (hoặc ... hoặc).' },
      { q: 'The report was not only thorough ------- well organized.', options: ['and also', 'but also', 'as well', 'or else'], answer: 1, explain: 'Cặp not only ... but also.' },
    ],
  },
  {
    id: 'relative',
    name: 'Mệnh đề quan hệ',
    tips: [
      'who: người (chủ ngữ); whom: người (tân ngữ); which: vật; whose + danh từ: sở hữu.',
      'that thay cho who/which trong mệnh đề xác định, KHÔNG dùng sau dấu phẩy hoặc giới từ.',
      'where = nơi chốn (in which); when = thời gian.',
      'Rút gọn: V-ing (chủ động), V3 (bị động).',
    ],
    questions: [
      { q: 'Employees ------- wish to attend the workshop should register online.', options: ['who', 'which', 'whose', 'whom'], answer: 0, explain: 'Thay cho người, làm chủ ngữ của "wish" → who.' },
      { q: 'The client ------- order was delayed has requested a full refund.', options: ['who', 'whose', 'which', 'whom'], answer: 1, explain: 'Sau chỗ trống là danh từ "order" (đơn hàng của khách) → sở hữu whose.' },
      { q: 'The printer, ------- was purchased last year, already needs repairs.', options: ['that', 'who', 'which', 'what'], answer: 2, explain: 'Thay cho vật, sau dấu phẩy không dùng that → which.' },
      { q: 'This is the hotel ------- the annual sales conference will take place.', options: ['which', 'where', 'when', 'whose'], answer: 1, explain: 'Nơi chốn, mệnh đề sau đã đủ thành phần → where.' },
      { q: 'Products ------- in this factory are exported to over 20 countries.', options: ['manufacture', 'manufacturing', 'manufactured', 'are manufactured'], answer: 2, explain: 'Rút gọn mệnh đề quan hệ bị động (which are manufactured) → manufactured.' },
      { q: 'Passengers ------- to Seoul should proceed to Gate 12.', options: ['travel', 'traveling', 'traveled', 'are traveling'], answer: 1, explain: 'Rút gọn mệnh đề quan hệ chủ động (who are traveling) → traveling.' },
    ],
  },
  {
    id: 'pronouns',
    name: 'Đại từ',
    tips: [
      'Chủ ngữ: I, he, they...; Tân ngữ: me, him, them; Sở hữu + N: my, his, their; Sở hữu đứng một mình: mine, his, theirs.',
      'Phản thân (-self): khi chủ ngữ và tân ngữ là một; by + oneself = tự mình.',
      'Those who = những người mà; each other = lẫn nhau.',
    ],
    questions: [
      { q: 'Ms. Lee prefers to review the contracts -------.', options: ['her', 'hers', 'herself', 'she'], answer: 2, explain: 'Nhấn mạnh tự mình làm → herself.' },
      { q: 'Mr. Patel asked that all reports be sent directly to -------.', options: ['he', 'him', 'his', 'himself'], answer: 1, explain: 'Sau giới từ "to" cần đại từ tân ngữ → him.' },
      { q: 'The marketing team presented ------- findings to the board.', options: ['they', 'them', 'their', 'theirs'], answer: 2, explain: 'Trước danh từ "findings" cần tính từ sở hữu → their.' },
      { q: 'Our prices are lower than ------- of our competitors.', options: ['that', 'those', 'these', 'this'], answer: 1, explain: 'Thay cho danh từ số nhiều "prices" đã nhắc → those.' },
      { q: '------- who registered early will receive a free gift.', options: ['They', 'Those', 'Them', 'These'], answer: 1, explain: 'Cấu trúc cố định: Those who = những người mà.' },
      { q: 'The laptop on the desk is not mine; it is -------.', options: ['her', 'hers', 'herself', 'she'], answer: 1, explain: 'Đại từ sở hữu đứng một mình (= her laptop) → hers.' },
    ],
  },
  {
    id: 'comparison',
    name: 'So sánh',
    tips: [
      'So sánh hơn: -er / more + adj + than. Nhất: the -est / the most.',
      'as + adj/adv nguyên mẫu + as. Bổ trợ so sánh hơn: much, far, even, still, a lot (KHÔNG dùng very).',
      'the + so sánh hơn ..., the + so sánh hơn: càng ... càng.',
    ],
    questions: [
      { q: 'The new model is ------- than the previous version.', options: ['light', 'lighter', 'lightest', 'more light'], answer: 1, explain: 'Có "than" → so sánh hơn; tính từ ngắn → lighter.' },
      { q: 'This is the ------- successful campaign in the company’s history.', options: ['more', 'most', 'much', 'very'], answer: 1, explain: 'Có "the ... in the company’s history" → so sánh nhất → most.' },
      { q: 'The new process is ------- more efficient than the old one.', options: ['very', 'much', 'many', 'so'], answer: 1, explain: 'Bổ nghĩa cho so sánh hơn dùng much/far/even, không dùng very.' },
      { q: 'Please respond as ------- as possible.', options: ['quick', 'quicker', 'quickly', 'quickest'], answer: 2, explain: 'as ... as với nguyên mẫu; bổ nghĩa cho động từ respond → trạng từ quickly.' },
      { q: 'The earlier you book, the ------- the price will be.', options: ['low', 'lower', 'lowest', 'more low'], answer: 1, explain: 'Cấu trúc càng ... càng: the + so sánh hơn → lower.' },
      { q: 'Of all the candidates, Ms. Diaz is the ------- qualified.', options: ['better', 'best', 'more', 'well'], answer: 1, explain: 'well/good → better → best; "Of all" → so sánh nhất → best.' },
    ],
  },
  {
    id: 'verb-forms',
    name: 'To V / V-ing',
    tips: [
      '+ to V: plan, decide, agree, hope, expect, intend, aim, offer, refuse, fail, need, want.',
      '+ V-ing: avoid, consider, finish, suggest, recommend, enjoy, postpone, mind, keep.',
      'Giới từ + V-ing (look forward to + V-ing, be committed to + V-ing).',
      'in order to / so as to + V nguyên mẫu (để).',
    ],
    questions: [
      { q: 'The company plans ------- three new stores next year.', options: ['open', 'opening', 'to open', 'opened'], answer: 2, explain: 'plan + to V → to open.' },
      { q: 'We recommend ------- your tickets at least two weeks in advance.', options: ['book', 'booking', 'to book', 'booked'], answer: 1, explain: 'recommend + V-ing → booking.' },
      { q: 'We look forward to ------- with you on future projects.', options: ['work', 'working', 'be working', 'worked'], answer: 1, explain: '"to" trong look forward to là giới từ → V-ing.' },
      { q: 'Ms. Chen agreed ------- the training session on Monday.', options: ['lead', 'leading', 'to lead', 'led'], answer: 2, explain: 'agree + to V → to lead.' },
      { q: 'Please avoid ------- personal calls during working hours.', options: ['make', 'making', 'to make', 'made'], answer: 1, explain: 'avoid + V-ing → making.' },
      { q: 'In order ------- costs, the firm switched to a cheaper supplier.', options: ['reduce', 'reducing', 'to reduce', 'reduced'], answer: 2, explain: 'in order to + V nguyên mẫu → to reduce.' },
      { q: 'The firm is committed to ------- high-quality service.', options: ['provide', 'providing', 'provided', 'provides'], answer: 1, explain: 'be committed to (giới từ) + V-ing → providing.' },
    ],
  },
  {
    id: 'agreement',
    name: 'Hòa hợp chủ ngữ – động từ',
    tips: [
      'Xác định chủ ngữ chính, bỏ qua cụm giới từ chen giữa (The list of items IS...).',
      'Each / every / one of + N số nhiều → động từ số ít.',
      'A number of + N → số nhiều; The number of + N → số ít.',
      'Danh từ không đếm được (equipment, information, furniture, luggage) → số ít.',
    ],
    questions: [
      { q: 'The list of approved vendors ------- updated every month.', options: ['is', 'are', 'were', 'be'], answer: 0, explain: 'Chủ ngữ chính là "The list" (số ít) → is.' },
      { q: 'Each of the participants ------- a certificate of completion.', options: ['receive', 'receives', 'are receiving', 'have received'], answer: 1, explain: 'Each of + N số nhiều → động từ số ít → receives.' },
      { q: 'A number of employees ------- requested flexible working hours.', options: ['has', 'have', 'is', 'was'], answer: 1, explain: 'A number of + N số nhiều → động từ số nhiều → have.' },
      { q: 'The new office equipment ------- delivered yesterday.', options: ['were', 'was', 'are', 'have been'], answer: 1, explain: 'equipment không đếm được → số ít; yesterday → was.' },
      { q: 'The number of applicants ------- increased this year.', options: ['have', 'has', 'are', 'were'], answer: 1, explain: 'The number of → số ít → has.' },
    ],
  },
  {
    id: 'quantifiers',
    name: 'Lượng từ',
    tips: [
      'many, a few, few, several + N đếm được số nhiều; much, a little, little + N không đếm được.',
      'every / each + N số ít; all + N số nhiều hoặc không đếm được.',
      'another + N số ít; other + N số nhiều; the other(s) = cái/những cái còn lại.',
      'most + N; most of the + N (phải có the/sở hữu).',
    ],
    questions: [
      { q: '------- employee must wear an ID badge at all times.', options: ['All', 'Every', 'Many', 'Several'], answer: 1, explain: 'Danh từ số ít "employee" → Every.' },
      { q: 'There is still ------- information missing from your application.', options: ['many', 'a few', 'some', 'several'], answer: 2, explain: '"information" không đếm được → some (many/a few/several dùng cho đếm được).' },
      { q: 'We need ------- chairs for the meeting room.', options: ['another', 'other', 'much', 'every'], answer: 1, explain: 'Danh từ số nhiều "chairs" → other. another + số ít.' },
      { q: '------- of the staff members attended the seminar.', options: ['Most', 'Almost', 'Every', 'Much'], answer: 0, explain: 'Most of the + N. "Almost" là trạng từ, cần "almost all of".' },
      { q: 'Only ------- seats remain available for tonight’s performance.', options: ['a little', 'a few', 'much', 'little'], answer: 1, explain: '"seats" đếm được số nhiều → a few.' },
    ],
  },
  {
    id: 'vocab-in-context',
    name: 'Từ vựng theo ngữ cảnh',
    tips: [
      'Đọc cả câu để xác định nghĩa, chú ý collocation: meet a deadline, place an order, conduct a survey.',
      'Phân biệt cặp dễ nhầm: affect/effect, rise/raise, lie/lay, borrow/lend.',
      'Giới từ đi kèm thường quyết định đáp án (eligible FOR, capable OF).',
    ],
    questions: [
      { q: 'The team worked overtime to ------- the project deadline.', options: ['meet', 'make', 'reach out', 'take'], answer: 0, explain: 'Collocation: meet a deadline (kịp hạn chót).' },
      { q: 'Only full-time employees are ------- for the annual bonus.', options: ['capable', 'eligible', 'possible', 'able'], answer: 1, explain: 'eligible for = đủ điều kiện nhận.' },
      { q: 'The company will ------- a survey to measure customer satisfaction.', options: ['conduct', 'perform on', 'make up', 'hold up'], answer: 0, explain: 'Collocation: conduct a survey.' },
      { q: 'Management decided to ------- salaries by 5 percent.', options: ['rise', 'raise', 'arise', 'grow'], answer: 1, explain: 'raise (ngoại động, có tân ngữ salaries) = tăng cái gì. rise là nội động.' },
      { q: 'Please ------- an order through our website for faster delivery.', options: ['do', 'place', 'put', 'take'], answer: 1, explain: 'Collocation: place an order (đặt hàng).' },
      { q: 'The new regulations will ------- all imported goods.', options: ['effect', 'affect', 'effective', 'affection'], answer: 1, explain: 'affect (động từ) = ảnh hưởng tới. effect chủ yếu là danh từ.' },
    ],
  },
];

// Bộ câu bổ sung, gộp vào chủ điểm tương ứng ở dưới
const EXTRA: Record<string, Question[]> = {
  'word-form': [
    { q: 'The museum offers free admission to visitors on the first Sunday of each month, ------- increasing attendance.', options: ['significant', 'significance', 'significantly', 'signify'], answer: 2, explain: 'Bổ nghĩa cho động từ V-ing "increasing" cần trạng từ → significantly.' },
    { q: 'Please ensure that all ------- documents are signed before the meeting.', options: ['require', 'requires', 'required', 'requirement'], answer: 2, explain: 'Trước danh từ "documents" cần tính từ; required (được yêu cầu, bắt buộc) là phân từ dùng như tính từ.' },
    { q: 'Ms. Wong’s ------- to detail makes her an excellent editor.', options: ['attend', 'attentive', 'attention', 'attentively'], answer: 2, explain: 'Sau sở hữu cách "Ms. Wong’s" cần danh từ; cụm attention to detail = sự tỉ mỉ.' },
    { q: 'The renovation was completed ------- ahead of schedule.', options: ['consider', 'considerable', 'considerably', 'consideration'], answer: 2, explain: 'Bổ nghĩa cho cụm trạng từ "ahead of schedule" cần trạng từ → considerably.' },
  ],
  tenses: [
    { q: 'Mr. Huang ------- in the marketing department since he joined the company.', options: ['works', 'is working', 'has worked', 'worked'], answer: 2, explain: '"since he joined" → hiện tại hoàn thành → has worked.' },
    { q: 'While the technician ------- the server, the website was temporarily unavailable.', options: ['repairs', 'was repairing', 'has repaired', 'will repair'], answer: 1, explain: 'Hành động đang diễn ra trong quá khứ (While ... , was unavailable) → quá khứ tiếp diễn was repairing.' },
    { q: 'If the client ------- the proposal, we will begin work next Monday.', options: ['approve', 'approves', 'approved', 'will approve'], answer: 1, explain: 'Câu điều kiện loại 1: If + hiện tại đơn, will + V → approves.' },
    { q: 'The train to Busan usually ------- at 7:15 A.M.', options: ['departs', 'departed', 'is departed', 'has departing'], answer: 0, explain: 'Lịch trình cố định, "usually" → hiện tại đơn departs.' },
  ],
  passive: [
    { q: 'The winners of the design contest ------- next Friday.', options: ['announce', 'will announce', 'will be announced', 'announcing'], answer: 2, explain: 'Người thắng "được công bố"; next Friday → will be announced.' },
    { q: 'The parking lot is currently ------- and will reopen on Monday.', options: ['repaving', 'being repaved', 'repaved', 'been repaving'], answer: 1, explain: 'Bị động tiếp diễn: is being + V3 → being repaved.' },
    { q: 'Ms. Ito ------- the company’s first female vice president last year.', options: ['named', 'was named', 'has named', 'names'], answer: 1, explain: 'Cô Ito "được bổ nhiệm" (be named + chức danh); last year → was named.' },
    { q: 'The manager ------- the schedule so that everyone could attend the training.', options: ['was adjusted', 'adjusted', 'is adjusted', 'being adjusted'], answer: 1, explain: 'Chủ ngữ là người, có tân ngữ "the schedule" → chủ động adjusted.' },
  ],
  prepositions: [
    { q: 'The museum is closed to the public ------- renovations.', options: ['while', 'during', 'among', 'since'], answer: 1, explain: 'Trước danh từ "renovations" → during (trong thời gian).' },
    { q: 'The package was left ------- the front desk.', options: ['at', 'in', 'on', 'to'], answer: 0, explain: 'Vị trí tại một điểm cụ thể: at the front desk.' },
    { q: 'Ms. Lopez is in charge ------- the new training program.', options: ['for', 'with', 'of', 'on'], answer: 2, explain: 'Cụm cố định: in charge of (phụ trách).' },
    { q: 'Sales have risen steadily ------- the past three years.', options: ['over', 'at', 'by', 'from'], answer: 0, explain: 'over the past + khoảng thời gian = trong suốt (dùng với hiện tại hoàn thành).' },
  ],
  conjunctions: [
    { q: '------- you need further assistance, please contact our customer service team.', options: ['Should', 'Unless', 'Although', 'Despite'], answer: 0, explain: 'Đảo ngữ điều kiện: Should you need = If you need.' },
    { q: 'The restaurant is popular ------- its prices are high.', options: ['because of', 'even though', 'despite', 'so'], answer: 1, explain: 'Sau là mệnh đề + nghĩa tương phản → even though.' },
    { q: 'Neither the manager ------- her assistant was available to answer questions.', options: ['or', 'and', 'nor', 'but'], answer: 2, explain: 'Cặp neither ... nor.' },
    { q: 'Please submit the form by Friday; -------, your request may be delayed.', options: ['otherwise', 'however', 'moreover', 'therefore'], answer: 0, explain: 'Nghĩa "nếu không thì" → otherwise.' },
  ],
  relative: [
    { q: 'Ms. Park, ------- has worked here for 20 years, will retire next month.', options: ['that', 'who', 'whom', 'which'], answer: 1, explain: 'Thay cho người, làm chủ ngữ, sau dấu phẩy → who (không dùng that).' },
    { q: 'The consultant ------- we hired last month has improved our workflow.', options: ['whom', 'whose', 'which', 'what'], answer: 0, explain: 'Thay cho người, làm tân ngữ của "hired" → whom.' },
    { q: 'Employees ------- to work remotely must notify their supervisors.', options: ['wish', 'wishing', 'wished', 'are wishing'], answer: 1, explain: 'Rút gọn mệnh đề quan hệ chủ động (who wish) → wishing.' },
    { q: 'Friday is the day ------- the weekly sales report is due.', options: ['which', 'when', 'where', 'what'], answer: 1, explain: 'Thay cho thời gian (the day), mệnh đề sau đủ thành phần → when.' },
  ],
  pronouns: [
    { q: 'The team members congratulated ------- on the successful launch.', options: ['them', 'their', 'themselves', 'theirs'], answer: 2, explain: 'Chủ ngữ và tân ngữ là cùng một người → đại từ phản thân themselves.' },
    { q: 'Ms. Garcia completed the report by ------- because her assistant was sick.', options: ['her', 'hers', 'herself', 'she'], answer: 2, explain: 'by + oneself = tự mình làm → herself.' },
    { q: 'Our sales figures are higher than ------- of last year.', options: ['that', 'those', 'them', 'it'], answer: 1, explain: 'Thay cho danh từ số nhiều "figures" → those.' },
    { q: 'Please give ------- your feedback by the end of the day.', options: ['we', 'us', 'our', 'ours'], answer: 1, explain: 'Tân ngữ gián tiếp sau "give" → us.' },
  ],
  comparison: [
    { q: 'This year’s conference attracted ------- participants than last year’s.', options: ['many', 'more', 'most', 'much'], answer: 1, explain: 'Có "than" + danh từ đếm được số nhiều → more.' },
    { q: 'The new printer works twice as ------- as the old model.', options: ['fast', 'faster', 'fastest', 'more fast'], answer: 0, explain: 'Cấu trúc X times as + nguyên mẫu + as → fast (fast vừa là tính từ vừa là trạng từ).' },
    { q: 'Of the three proposals, Mr. Ali’s was the ------- detailed.', options: ['more', 'most', 'much', 'very'], answer: 1, explain: 'Trong 3 phương án trở lên → so sánh nhất → most.' },
    { q: 'Shipping costs are ------- higher this quarter due to fuel prices.', options: ['significant', 'significantly', 'signify', 'significance'], answer: 1, explain: 'Bổ nghĩa cho tính từ so sánh "higher" cần trạng từ → significantly.' },
  ],
  'verb-forms': [
    { q: 'The manager suggested ------- the meeting until next week.', options: ['postpone', 'to postpone', 'postponing', 'postponed'], answer: 2, explain: 'suggest + V-ing → postponing.' },
    { q: 'The company expects ------- its new factory by December.', options: ['complete', 'completing', 'to complete', 'completed'], answer: 2, explain: 'expect + to V → to complete.' },
    { q: 'Ms. Kim is considering ------- a second branch in Da Nang.', options: ['open', 'to open', 'opening', 'opened'], answer: 2, explain: 'consider + V-ing → opening.' },
    { q: 'The new software allows employees ------- their hours online.', options: ['record', 'recording', 'to record', 'recorded'], answer: 2, explain: 'allow + O + to V → to record.' },
  ],
  agreement: [
    { q: 'Neither the manager nor the employees ------- aware of the change.', options: ['was', 'were', 'is', 'has been'], answer: 1, explain: 'Neither ... nor: động từ chia theo chủ ngữ gần nhất "the employees" (số nhiều) → were.' },
    { q: 'Every one of the rooms ------- a view of the ocean.', options: ['have', 'has', 'are having', 'were'], answer: 1, explain: 'Every one of + N số nhiều → số ít → has.' },
    { q: 'The information in these brochures ------- out of date.', options: ['are', 'is', 'were', 'have been'], answer: 1, explain: 'information không đếm được → số ít → is.' },
    { q: 'Mr. Tran, along with his two assistants, ------- attending the trade show.', options: ['are', 'is', 'were', 'have'], answer: 1, explain: 'Chủ ngữ chính là "Mr. Tran"; cụm along with ... không ảnh hưởng → is.' },
  ],
  quantifiers: [
    { q: 'There were ------- complaints about the new policy, so it was revised.', options: ['much', 'a great deal', 'several', 'every'], answer: 2, explain: '"complaints" đếm được số nhiều → several.' },
    { q: 'Each ------- must sign the visitor log.', options: ['guests', 'guest', 'of guest', 'the guests'], answer: 1, explain: 'Each + danh từ số ít → guest.' },
    { q: 'We received ------- feedback from customers about the redesign.', options: ['many', 'a number of', 'a lot of', 'few'], answer: 2, explain: '"feedback" không đếm được → a lot of (many/a number of/few dùng cho đếm được).' },
    { q: 'One printer is on the second floor, and ------- is in the lobby.', options: ['other', 'another', 'the other', 'others'], answer: 2, explain: 'Có 2 cái, cái còn lại xác định → the other.' },
  ],
  'vocab-in-context': [
    { q: 'Please ------- the attached file for details about the new benefits plan.', options: ['refer to', 'look', 'see at', 'watch'], answer: 0, explain: 'refer to = tham khảo; các phương án khác sai cấu trúc hoặc nghĩa.' },
    { q: 'The hotel offers a ------- shuttle service to and from the airport.', options: ['complimentary', 'complementary', 'compliment', 'complement'], answer: 0, explain: 'complimentary = miễn phí. complementary = bổ sung cho nhau.' },
    { q: 'The CEO will ------- the opening speech at the conference.', options: ['make', 'deliver', 'tell', 'say'], answer: 1, explain: 'Collocation: deliver a speech (đọc diễn văn).' },
    { q: 'Our sales team ------- its quarterly target two weeks early.', options: ['achieved', 'arrived', 'reached out', 'got up'], answer: 0, explain: 'achieve a target = đạt chỉ tiêu.' },
  ],
};
const EXAM_BY_TOPIC: Record<string, Question[]> = {};
for (const { topicId, ...q } of EXAM as ExamQuestion[]) (EXAM_BY_TOPIC[topicId] ??= []).push(q);
const VI_MAP = VI as Record<string, string>;

// Thứ tự gộp giữ nguyên chỉ số câu cũ (khoá `${topic}#${i}` đang lưu trong danh sách câu sai)
for (const t of GRAMMAR) {
  t.questions.push(...(EXTRA[t.id] ?? []), ...(EXAM_BY_TOPIC[t.id] ?? []));
  for (const q of t.questions) q.vi ??= VI_MAP[q.q];
}

export const ALL_QUESTIONS = GRAMMAR.flatMap((t) => t.questions.map((q, i) => ({ ...q, topicId: t.id, key: `${t.id}#${i}` })));

export type QuestionWithKey = (typeof ALL_QUESTIONS)[number];
export const QMAP: Record<string, QuestionWithKey> = Object.fromEntries(ALL_QUESTIONS.map((q) => [q.key, q]));
export const TOPIC_NAME: Record<string, string> = Object.fromEntries(GRAMMAR.map((t) => [t.id, t.name]));
export const LETTERS = ['A', 'B', 'C', 'D'];
export const EXAM_COUNT = ALL_QUESTIONS.filter((q) => q.source).length;
