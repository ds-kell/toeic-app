// Câu hỏi ngữ pháp kiểu TOEIC Part 5.
// - Câu soạn riêng: thêm object vào `questions` của chủ điểm. `answer` là chỉ số đáp án đúng (0–3).
// - Câu trong 10 đề tự soạn: scripts/tests/*.txt → src/data/exam-part5.json (gộp vào chủ điểm theo `topicId`, có `source`).
// - Từ dễ nhầm và câu bổ sung cho chủ điểm ít câu: scripts/part5/*.txt → src/data/part5-extra.json.
// - Bản dịch tiếng Việt của câu soạn riêng: src/data/grammar-vi.json (khoá = câu tiếng Anh).
import EXAM from './exam-part5.json';
import VI from './grammar-vi.json';
import PART5 from './part5-extra.json';

export type Question = {
  q: string; // dùng "-------" cho chỗ trống
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  explain: string;
  vi?: string; // bản dịch cả câu (đã điền đáp án đúng)
  source?: string; // vd "Đề tự soạn 1 · câu 101"
  id?: string; // khoá riêng trong chủ điểm; không có thì dùng vị trí (xem src/lib/question-keys.ts)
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
      'Each / every + N số ít, one of + N số nhiều → động từ số ít.',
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
      { q: 'The team worked overtime to ------- the project deadline.', options: ['meet', 'do', 'reach out', 'take'], answer: 0, explain: 'Collocation: meet a deadline (kịp hạn chót).' },
      { q: 'Only full-time employees are ------- for the annual bonus.', options: ['capable', 'eligible', 'possible', 'able'], answer: 1, explain: 'eligible for = đủ điều kiện nhận.' },
      { q: 'The company will ------- a survey to measure customer satisfaction.', options: ['conduct', 'perform on', 'make up', 'hold up'], answer: 0, explain: 'Collocation: conduct a survey.' },
      { q: 'Management decided to ------- salaries by 5 percent.', options: ['rise', 'raise', 'arise', 'grow'], answer: 1, explain: 'raise (ngoại động, có tân ngữ salaries) = tăng cái gì. rise là nội động.' },
      { q: 'Please ------- an order through our website for faster delivery.', options: ['do', 'place', 'put', 'take'], answer: 1, explain: 'Collocation: place an order (đặt hàng).' },
      { q: 'The new regulations will ------- all imported goods.', options: ['effect', 'affect', 'effective', 'affection'], answer: 1, explain: 'affect (động từ) = ảnh hưởng tới. effect chủ yếu là danh từ.' },
    ],
  },
  {
    id: 'confusables',
    name: 'Từ dễ nhầm',
    tips: [
      'Xem chỗ trống cần loại từ gì trước: affect là động từ, effect là danh từ.',
      'Nhìn ngay sau động từ: có tân ngữ → raise, lay, reach; không có → rise, lie, arrive.',
      'Nhìn giới từ đi kèm: adapt to, reliant on, responsible for, responsive to, borrow from.',
      'Đuôi -ly có thể đổi hẳn nghĩa: hardly (hầu như không), lately (gần đây), nearly (gần như), highly (rất).',
    ],
    questions: [], // từ scripts/part5/confusables.txt
  },
  {
    id: 'modals',
    name: 'Động từ khuyết thiếu',
    tips: [
      'Sau can/could/may/might/must/should/will/would luôn là V nguyên mẫu (không "to", không chia).',
      'Bị động: modal + be + V3. Nói về quá khứ: modal + have + V3.',
      'must = phải; must not = cấm; don’t have to / need not = không cần.',
      'should have + V3 = lẽ ra nên; must have + V3 = chắc hẳn đã.',
    ],
    questions: [
      { q: 'All visitors must ------- a valid photo ID at the reception desk.', options: ['show', 'shows', 'to show', 'showing'], answer: 0, explain: 'Sau động từ khuyết thiếu "must" dùng V nguyên mẫu → show.', vi: 'Tất cả khách phải xuất trình giấy tờ tùy thân có ảnh hợp lệ tại quầy lễ tân.' },
      { q: 'The final draft of the contract should ------- by Thursday afternoon.', options: ['review', 'reviewing', 'be reviewed', 'have reviewing'], answer: 2, explain: 'Bản hợp đồng "được xem xét" → bị động sau modal: should be reviewed.', vi: 'Bản cuối của hợp đồng nên được xem xét trước chiều thứ Năm.' },
      { q: 'Employees ------- wear a tie on Fridays, but most of them still do.', options: ['must not', 'don’t have to', 'cannot', 'should not'], answer: 1, explain: 'Nghĩa "không bắt buộc" (vế sau: nhưng phần lớn vẫn đeo) → don’t have to.', vi: 'Nhân viên không bắt buộc phải đeo cà vạt vào thứ Sáu, nhưng phần lớn vẫn đeo.' },
      { q: 'We ------- the tickets earlier; now the concert is sold out.', options: ['should book', 'should have booked', 'must book', 'could book'], answer: 1, explain: 'Hối tiếc về việc lẽ ra nên làm trong quá khứ → should have booked.', vi: 'Lẽ ra chúng ta nên đặt vé sớm hơn; giờ buổi hòa nhạc đã bán hết vé.' },
      { q: 'Mr. Silva is not at his desk; he ------- gone to the board meeting.', options: ['must have', 'should', 'had to', 'must'], answer: 0, explain: 'Suy luận chắc chắn về việc đã xảy ra → must have + V3.', vi: 'Ông Silva không có ở bàn; chắc hẳn ông ấy đã đi họp hội đồng.' },
      { q: 'Passengers ------- use mobile phones during takeoff.', options: ['must not', 'need not', 'would', 'ought'], answer: 0, explain: 'Lệnh cấm → must not.', vi: 'Hành khách không được sử dụng điện thoại di động khi máy bay cất cánh.' },
      { q: 'With the new software, the team will be able ------- reports in half the time.', options: ['generate', 'generating', 'to generate', 'generated'], answer: 2, explain: 'be able to + V → to generate.', vi: 'Với phần mềm mới, nhóm sẽ có thể tạo báo cáo trong một nửa thời gian.' },
      { q: '------- you please send me a copy of the invoice?', options: ['Must', 'Could', 'Should', 'Shall'], answer: 1, explain: 'Lời yêu cầu lịch sự → Could you please…?', vi: 'Bạn có thể vui lòng gửi cho tôi một bản sao hóa đơn được không?' },
    ],
  },
  {
    id: 'nouns-articles',
    name: 'Danh từ & mạo từ',
    tips: [
      'Danh từ đếm được số ít phải có a/an/the/my/this… đi kèm.',
      'Không đếm được (không thêm -s, không có a/an): information, equipment, furniture, merchandise, luggage, advice, feedback.',
      'a + âm phụ âm, an + âm nguyên âm: a university, an hour.',
      'the: đã xác định, có cụm bổ nghĩa phía sau, so sánh nhất, số thứ tự.',
    ],
    questions: [
      { q: 'The store will receive new office ------- next week.', options: ['furniture', 'furnitures', 'a furniture', 'furnishes'], answer: 0, explain: 'furniture là danh từ không đếm được → không thêm -s, không có "a".', vi: 'Cửa hàng sẽ nhận nội thất văn phòng mới vào tuần sau.' },
      { q: 'Please read ------- attached document before the meeting.', options: ['a', 'an', 'the', 'some'], answer: 2, explain: 'Tài liệu đính kèm đã xác định (người nghe biết là tài liệu nào) → the.', vi: 'Vui lòng đọc tài liệu đính kèm trước cuộc họp.' },
      { q: 'Ms. Ahmed has ------- MBA from a university in London.', options: ['a', 'an', 'the', 'some'], answer: 1, explain: 'MBA đọc /em-bi-ei/ bắt đầu bằng âm nguyên âm → an.', vi: 'Cô Ahmed có bằng MBA của một trường đại học ở London.' },
      { q: 'We appreciate all the ------- we received from our customers.', options: ['feedback', 'feedbacks', 'a feedback', 'feedbacking'], answer: 0, explain: 'feedback không đếm được → feedback.', vi: 'Chúng tôi trân trọng mọi ý kiến phản hồi đã nhận được từ khách hàng.' },
      { q: 'The company is looking for ------- experienced accountant.', options: ['a', 'an', 'the', 'any'], answer: 1, explain: 'Danh từ số ít chưa xác định, "experienced" bắt đầu bằng âm nguyên âm → an.', vi: 'Công ty đang tìm một kế toán viên có kinh nghiệm.' },
      { q: 'Several ------- have asked about the new refund policy.', options: ['customer', 'customers', 'customer’s', 'custom'], answer: 1, explain: 'several + danh từ đếm được số nhiều → customers.', vi: 'Một số khách hàng đã hỏi về chính sách hoàn tiền mới.' },
      { q: 'All ------- must be checked in at least one hour before departure.', options: ['luggage', 'luggages', 'a luggage', 'the luggages'], answer: 0, explain: 'luggage không đếm được → không có dạng số nhiều.', vi: 'Tất cả hành lý phải được ký gửi ít nhất một giờ trước khi khởi hành.' },
      { q: 'The ------- report shows a 15 percent increase in revenue.', options: ['sale', 'sales', 'saled', 'selling'], answer: 1, explain: 'Danh từ ghép cố định: sales report (báo cáo doanh số).', vi: 'Báo cáo doanh số cho thấy doanh thu tăng 15%.' },
    ],
  },
  {
    id: 'conditionals',
    name: 'Câu điều kiện',
    tips: [
      'Loại 1: If + hiện tại đơn, will + V. Loại 2: If + V2/were, would + V. Loại 3: If + had V3, would have V3.',
      'Đảo ngữ: Should you… (= If you…), Were I… (= If I were…), Had we… (= If we had…).',
      'unless = if… not; provided (that) / as long as = miễn là.',
      'Vế "if" không dùng will (trừ khi mang nghĩa sẵn lòng).',
    ],
    questions: [
      { q: 'If the shipment ------- on time, we will start production on Monday.', options: ['arrive', 'arrives', 'will arrive', 'arrived'], answer: 1, explain: 'Điều kiện loại 1: If + hiện tại đơn; shipment số ít → arrives.', vi: 'Nếu lô hàng đến đúng hạn, chúng tôi sẽ bắt đầu sản xuất vào thứ Hai.' },
      { q: '------- you have any questions, please contact Ms. Diaz.', options: ['Should', 'Would', 'Had', 'Were'], answer: 0, explain: 'Đảo ngữ loại 1: Should you have = If you have.', vi: 'Nếu bạn có bất kỳ câu hỏi nào, vui lòng liên hệ cô Diaz.' },
      { q: '------- we known about the traffic, we would have left earlier.', options: ['If', 'Had', 'Should', 'Were'], answer: 1, explain: 'Đảo ngữ loại 3: Had we known = If we had known.', vi: 'Nếu biết trước về tình trạng giao thông, chúng tôi đã đi sớm hơn.' },
      { q: 'If I ------- you, I would accept the job offer.', options: ['am', 'was being', 'were', 'had been'], answer: 2, explain: 'Điều kiện loại 2 (trái hiện tại): If I were you.', vi: 'Nếu tôi là bạn, tôi sẽ nhận lời mời làm việc đó.' },
      { q: 'You cannot enter the laboratory ------- you are wearing safety goggles.', options: ['if', 'unless', 'because', 'although'], answer: 1, explain: 'Nghĩa "trừ khi" → unless.', vi: 'Bạn không thể vào phòng thí nghiệm trừ khi đang đeo kính bảo hộ.' },
      { q: 'If the company had invested in new equipment, it ------- more efficient last year.', options: ['will be', 'would be', 'would have been', 'had been'], answer: 2, explain: 'Điều kiện loại 3 (trái quá khứ, "last year") → would have been.', vi: 'Nếu công ty đã đầu tư thiết bị mới, năm ngoái nó đã hoạt động hiệu quả hơn.' },
      { q: 'You may use the company car ------- you return it by 6 P.M.', options: ['provided that', 'unless', 'in case of', 'despite'], answer: 0, explain: 'Nghĩa "miễn là" + mệnh đề → provided that.', vi: 'Bạn có thể dùng xe công ty miễn là trả lại trước 6 giờ chiều.' },
      { q: 'Take an umbrella ------- it rains during the outdoor event.', options: ['in case', 'in case of', 'unless', 'so that'], answer: 0, explain: 'Phòng khi + mệnh đề → in case (in case of + danh từ).', vi: 'Hãy mang theo ô phòng khi trời mưa trong sự kiện ngoài trời.' },
    ],
  },
  {
    id: 'noun-clauses',
    name: 'Mệnh đề danh từ (that / what / whether)',
    tips: [
      'that + mệnh đề ĐẦY ĐỦ (rằng); what + mệnh đề THIẾU chủ ngữ/tân ngữ (cái mà).',
      'whether (or not) = liệu… hay không; dùng được sau giới từ và trước to V.',
      'Sau giới từ không dùng "that" / "if".',
      'Trật tự trong mệnh đề danh từ: S + V (không đảo như câu hỏi).',
    ],
    questions: [
      { q: 'The survey shows ------- most customers prefer online payment.', options: ['what', 'that', 'whose', 'which'], answer: 1, explain: 'Sau "shows" là mệnh đề đầy đủ (most customers prefer online payment) → that.', vi: 'Khảo sát cho thấy phần lớn khách hàng thích thanh toán trực tuyến hơn.' },
      { q: '------- the clients need most is reliable technical support.', options: ['That', 'What', 'Which', 'Whether'], answer: 1, explain: 'Mệnh đề làm chủ ngữ, thiếu tân ngữ của "need" → What.', vi: 'Điều khách hàng cần nhất là hỗ trợ kỹ thuật đáng tin cậy.' },
      { q: 'The committee has not decided ------- to extend the deadline.', options: ['if', 'that', 'whether', 'what'], answer: 2, explain: 'Trước to V chỉ dùng whether (không dùng if) → whether to extend.', vi: 'Ủy ban chưa quyết định có gia hạn thời hạn hay không.' },
      { q: 'We are concerned about ------- the new policy will affect sales.', options: ['that', 'how', 'if', 'what'], answer: 1, explain: 'Sau giới từ "about" không dùng that/if; mệnh đề đầy đủ, nghĩa "như thế nào" → how.', vi: 'Chúng tôi lo ngại về việc chính sách mới sẽ ảnh hưởng đến doanh số như thế nào.' },
      { q: 'Could you tell me where -------?', options: ['is the conference room', 'the conference room is', 'does the conference room', 'the conference room does'], answer: 1, explain: 'Câu hỏi gián tiếp: trật tự S + V → where the conference room is.', vi: 'Bạn có thể cho tôi biết phòng hội nghị ở đâu không?' },
      { q: 'The prize will be awarded to ------- submits the most creative design.', options: ['whoever', 'whomever', 'anyone', 'who'], answer: 0, explain: 'Làm chủ ngữ của "submits", nghĩa "bất kỳ ai" → whoever.', vi: 'Giải thưởng sẽ được trao cho bất kỳ ai nộp thiết kế sáng tạo nhất.' },
      { q: 'Ms. Chen asked ------- the shipment had been sent.', options: ['that', 'what', 'whether', 'which'], answer: 2, explain: 'Hỏi gián tiếp dạng có/không → whether.', vi: 'Cô Chen hỏi liệu lô hàng đã được gửi đi chưa.' },
      { q: 'It is clear ------- the project will require additional funding.', options: ['what', 'that', 'whether', 'which'], answer: 1, explain: 'It is + adj + that + mệnh đề đầy đủ → that.', vi: 'Rõ ràng là dự án sẽ cần thêm kinh phí.' },
    ],
  },
  {
    id: 'participles',
    name: 'Phân từ (V-ing / V3)',
    tips: [
      'V-ing mang nghĩa chủ động / gây ra (an interesting talk); V3 mang nghĩa bị động / chịu tác động (interested visitors).',
      'Danh từ + V-ing + tân ngữ; danh từ + V3 + by/giới từ.',
      'Rút gọn trạng ngữ: Before/After/When/While + V-ing; Once/If/Unless/As + V3 (once approved).',
      'Hay gặp: attached, enclosed, detailed, experienced, qualified, existing, remaining, upcoming.',
    ],
    questions: [
      { q: 'Please review the ------- file and send your comments.', options: ['attach', 'attaching', 'attached', 'attachment'], answer: 2, explain: 'Tệp "được đính kèm" → V3 attached đứng trước danh từ.', vi: 'Vui lòng xem tệp đính kèm và gửi nhận xét của bạn.' },
      { q: 'The seminar was so ------- that many attendees stayed for the Q&A session.', options: ['interest', 'interesting', 'interested', 'interestingly'], answer: 1, explain: 'Hội thảo "gây hứng thú" → interesting.', vi: 'Buổi hội thảo thú vị đến mức nhiều người tham dự ở lại phần hỏi đáp.' },
      { q: '------- in 1985, the firm now has offices in twelve countries.', options: ['Founding', 'Founded', 'Found', 'To found'], answer: 1, explain: 'Công ty "được thành lập" → rút gọn bị động: Founded.', vi: 'Được thành lập năm 1985, công ty hiện có văn phòng tại mười hai quốc gia.' },
      { q: 'Before ------- the building, please return your visitor badge.', options: ['leave', 'leaving', 'left', 'to leave'], answer: 1, explain: 'Sau "Before" (rút gọn cùng chủ ngữ, chủ động) → leaving.', vi: 'Trước khi rời tòa nhà, vui lòng trả lại thẻ khách.' },
      { q: 'Once -------, the new schedule will take effect immediately.', options: ['approve', 'approving', 'approved', 'approval'], answer: 2, explain: 'Lịch "được duyệt" → Once + V3: once approved.', vi: 'Một khi được phê duyệt, lịch mới sẽ có hiệu lực ngay lập tức.' },
      { q: 'Customers ------- to return items must present a receipt.', options: ['wish', 'wishing', 'wished', 'are wishing'], answer: 1, explain: 'Rút gọn mệnh đề quan hệ chủ động (who wish) → wishing.', vi: 'Khách hàng muốn trả hàng phải xuất trình hóa đơn.' },
      { q: 'The hotel offers a ------- discount for guests who book early.', options: ['limit', 'limiting', 'limited', 'limitation'], answer: 2, explain: 'Ưu đãi "có giới hạn" → limited (V3 dùng như tính từ).', vi: 'Khách sạn có ưu đãi giảm giá có hạn cho khách đặt phòng sớm.' },
      { q: 'We are looking for a highly ------- engineer to lead the project.', options: ['qualify', 'qualifying', 'qualified', 'qualification'], answer: 2, explain: 'Kỹ sư "có đủ năng lực" → qualified.', vi: 'Chúng tôi đang tìm một kỹ sư có trình độ cao để dẫn dắt dự án.' },
    ],
  },
  {
    id: 'subjunctive',
    name: 'Câu giả định',
    tips: [
      'recommend / suggest / request / require / insist / ask + that + S + V NGUYÊN MẪU (không chia).',
      'It is important / essential / necessary / vital / imperative + that + S + V nguyên mẫu.',
      'Bị động: that + S + be + V3.',
      'It is time + S + V2; would rather + S + V2; wish + S + V2 / had V3.',
    ],
    questions: [
      { q: 'The supervisor recommended that Mr. Park ------- the training course.', options: ['takes', 'take', 'took', 'taking'], answer: 1, explain: 'Giả định sau "recommended that": V nguyên mẫu cho mọi chủ ngữ → take.', vi: 'Người giám sát đề nghị ông Park tham gia khóa đào tạo.' },
      { q: 'It is essential that every employee ------- the safety guidelines.', options: ['follow', 'follows', 'followed', 'is following'], answer: 0, explain: 'It is essential that + S + V nguyên mẫu → follow.', vi: 'Điều thiết yếu là mọi nhân viên đều tuân thủ hướng dẫn an toàn.' },
      { q: 'The client requested that the meeting ------- to Thursday.', options: ['moves', 'is moved', 'be moved', 'moved'], answer: 2, explain: 'Giả định dạng bị động: that + S + be + V3 → be moved.', vi: 'Khách hàng yêu cầu dời cuộc họp sang thứ Năm.' },
      { q: 'The manager requested that the report ------- accurate figures.', options: ['include', 'includes', 'included', 'including'], answer: 0, explain: 'request that + S + V nguyên mẫu → include.', vi: 'Quản lý yêu cầu báo cáo phải có số liệu chính xác.' },
      { q: 'It is time we ------- our marketing strategy.', options: ['update', 'updated', 'updating', 'will update'], answer: 1, explain: 'It is time + S + V2 → updated.', vi: 'Đã đến lúc chúng ta cập nhật chiến lược tiếp thị.' },
      { q: 'It is imperative that the documents ------- before Friday.', options: ['are signed', 'be signed', 'signed', 'signing'], answer: 1, explain: 'Giả định bị động sau "It is imperative that" → be signed.', vi: 'Bắt buộc các tài liệu phải được ký trước thứ Sáu.' },
      { q: 'I would rather you ------- the files to me by e-mail.', options: ['send', 'sent', 'sending', 'will send'], answer: 1, explain: 'would rather + S + V2 (mong muốn ở hiện tại) → sent.', vi: 'Tôi muốn bạn gửi các tệp cho tôi qua e-mail hơn.' },
      { q: 'The committee suggested that each department ------- its budget by 5 percent.', options: ['reduce', 'reduces', 'reduced', 'to reduce'], answer: 0, explain: 'suggest that + S + V nguyên mẫu → reduce.', vi: 'Ủy ban đề xuất mỗi phòng ban cắt giảm ngân sách 5%.' },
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
    { q: 'The package was left ------- the front desk.', options: ['at', 'in', 'into', 'to'], answer: 0, explain: 'Vị trí tại một điểm cụ thể: at the front desk.' },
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
    { q: 'The team members congratulated ------- on the successful launch.', options: ['they', 'their', 'themselves', 'theirs'], answer: 2, explain: 'Chủ ngữ và tân ngữ là cùng một người → đại từ phản thân themselves.' },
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
    { q: 'The office has two printers; one is on the second floor, and ------- is in the lobby.', options: ['other', 'another', 'the other', 'others'], answer: 2, explain: 'Có 2 cái, cái còn lại xác định → the other.' },
  ],
  'vocab-in-context': [
    { q: 'Please ------- the attached file for details about the new benefits plan.', options: ['refer to', 'look', 'see at', 'watch'], answer: 0, explain: 'refer to = tham khảo; các phương án khác sai cấu trúc hoặc nghĩa.' },
    { q: 'The hotel offers a ------- shuttle service to and from the airport.', options: ['complimentary', 'complementary', 'compliment', 'complement'], answer: 0, explain: 'complimentary = miễn phí. complementary = bổ sung cho nhau.' },
    { q: 'The CEO will ------- the opening speech at the conference.', options: ['speak', 'deliver', 'tell', 'say'], answer: 1, explain: 'Collocation: deliver a speech (đọc diễn văn).' },
    { q: 'Our sales team ------- its quarterly target two weeks early.', options: ['achieved', 'arrived', 'reached out', 'got up'], answer: 0, explain: 'achieve a target = đạt chỉ tiêu.' },
  ],
};
const EXAM_BY_TOPIC: Record<string, Question[]> = {};
for (const { topicId, ...q } of EXAM as ExamQuestion[]) (EXAM_BY_TOPIC[topicId] ??= []).push(q);
const PART5_BY_TOPIC = PART5.questions as unknown as Record<string, Question[]>;
const VI_MAP = VI as Record<string, string>;

// Khoá `${topic}#…` được lưu trong danh sách câu sai. Câu ở file này và part5-extra dùng vị trí: chỉ thêm ở cuối, đừng chèn hay xoá.
for (const t of GRAMMAR) {
  t.questions.push(...(EXTRA[t.id] ?? []), ...(PART5_BY_TOPIC[t.id] ?? []).map((q, i) => ({ ...q, id: `x${i}` })), ...(EXAM_BY_TOPIC[t.id] ?? []));
  for (const q of t.questions) q.vi ??= VI_MAP[q.q];
}

export const ALL_QUESTIONS = GRAMMAR.flatMap((t) => t.questions.map((q, i) => ({ ...q, topicId: t.id, key: `${t.id}#${q.id ?? i}` })));

export type QuestionWithKey = (typeof ALL_QUESTIONS)[number];
export const QMAP: Record<string, QuestionWithKey> = Object.fromEntries(ALL_QUESTIONS.map((q) => [q.key, q]));
export const TOPIC_NAME: Record<string, string> = Object.fromEntries(GRAMMAR.map((t) => [t.id, t.name]));
export const LETTERS = ['A', 'B', 'C', 'D'];
/** Số câu Part 5 trong 10 đề tự soạn */
export const TEST_COUNT = ALL_QUESTIONS.filter((q) => q.source).length;
