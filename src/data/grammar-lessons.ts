// Bài học lý thuyết cho từng chủ điểm ngữ pháp (khoá = id chủ điểm trong grammar.ts).
// Nội dung tự soạn, bám theo dàn ý các chủ điểm thường gặp trong TOEIC
// (tham khảo "Các chủ điểm ngữ pháp cần biết trong bài thi TOEIC" – Thầy Tuấn, và Grammar in Use).
// - h: tiêu đề mục; text: đoạn giải thích; points: gạch đầu dòng; ex: [câu tiếng Anh, nghĩa tiếng Việt].

import PART5 from './part5-extra.json';

export type LessonSection = {
  h: string;
  text?: string;
  points?: string[];
  ex?: [string, string][];
};

export const LESSONS: Record<string, LessonSection[]> = {
  'word-form': [
    {
      h: 'Vì sao quan trọng',
      text: 'Từ loại chiếm nhiều câu nhất ở Part 5. Bốn đáp án thường là cùng một gốc từ (decide / decision / decisive / decisively). Chỉ cần xác định vị trí chỗ trống cần loại từ gì, không cần dịch cả câu.',
    },
    {
      h: 'Vị trí của danh từ',
      points: [
        'Sau mạo từ / từ hạn định: a, an, the, this, that, some, any, each…',
        'Sau tính từ sở hữu và sở hữu cách: his, their, its, the company’s…',
        'Sau tính từ: a successful ___ → danh từ.',
        'Làm chủ ngữ (đầu câu, trước động từ) hoặc tân ngữ (sau động từ, sau giới từ).',
        'Trước giới từ "of": the ___ of the new system → danh từ.',
      ],
      ex: [['The implementation of the plan took six months.', 'Việc triển khai kế hoạch mất sáu tháng.']],
    },
    {
      h: 'Vị trí của tính từ',
      points: [
        'Trước danh từ: a ___ decision → tính từ.',
        'Sau động từ nối: be, become, seem, appear, remain, stay, look, sound, feel, prove.',
        'Sau make / keep / find + tân ngữ: keep the office clean, find the task difficult.',
        'Sau trạng từ chỉ mức độ: very, extremely, highly, quite + tính từ.',
      ],
      ex: [['The results remain uncertain.', 'Kết quả vẫn chưa chắc chắn.']],
    },
    {
      h: 'Vị trí của trạng từ',
      points: [
        'Bổ nghĩa động từ: đứng trước động từ thường, sau trợ động từ, hoặc cuối câu (works hard, has recently opened).',
        'Giữa "be" và V3/V-ing: is currently being repaired, was carefully reviewed.',
        'Trước tính từ / trạng từ khác: extremely useful, relatively quickly.',
        'Đầu câu, có dấu phẩy, bổ nghĩa cả câu: Unfortunately, …',
        'Câu đã đủ thành phần (S + V + O) mà còn chỗ trống → thường là trạng từ.',
      ],
      ex: [['The new policy was recently approved by the board.', 'Chính sách mới vừa được hội đồng phê duyệt.']],
    },
    {
      h: 'Đuôi từ thường gặp',
      points: [
        'Danh từ: -tion/-sion, -ment, -ness, -ity, -ance/-ence, -ship, -ism, -age, -al (approval, proposal).',
        'Danh từ chỉ người: -er/-or, -ee, -ant/-ent, -ist (employer/employee, applicant, consultant).',
        'Tính từ: -ive, -ful, -less, -able/-ible, -ous, -al, -ic, -ent/-ant, -ary.',
        'Động từ: -ize, -ify, -ate, -en (finalize, notify, activate, widen).',
        'Trạng từ: tính từ + -ly. Cẩn thận: friendly, costly, timely, likely là TÍNH TỪ.',
      ],
    },
    {
      h: 'Bẫy hay gặp',
      points: [
        'Danh từ chỉ người vs chỉ vật: applicant (người nộp đơn) vs application (đơn). Xem động từ phía sau để chọn.',
        'Danh từ đếm được số ít phải có mạo từ: "a ___" mà đáp án là danh từ số nhiều thì sai.',
        'Trạng từ không đứng ngay trước danh từ: a quick response, không phải a quickly response.',
      ],
    },
  ],

  tenses: [
    {
      h: 'Hiện tại đơn & hiện tại tiếp diễn',
      points: [
        'Hiện tại đơn: S + V(s/es). Thói quen, sự thật, lịch trình cố định (tàu chạy, giờ mở cửa).',
        'Dấu hiệu: always, usually, often, regularly, every week, generally.',
        'Hiện tại tiếp diễn: S + am/is/are + V-ing. Đang xảy ra lúc nói hoặc kế hoạch gần đã sắp xếp.',
        'Dấu hiệu: now, right now, currently, at the moment, at present.',
        'Không dùng tiếp diễn với động từ trạng thái: know, believe, need, want, belong, contain, own.',
      ],
      ex: [['The store opens at 9 A.M. every day.', 'Cửa hàng mở cửa lúc 9 giờ sáng mỗi ngày.']],
    },
    {
      h: 'Hiện tại hoàn thành (have/has + V3)',
      points: [
        'Hành động bắt đầu trong quá khứ, kéo dài đến nay, hoặc vừa xảy ra, có kết quả ở hiện tại.',
        'Dấu hiệu: since + mốc, for + khoảng, already, yet, just, recently, lately, so far, up to now, over/in the past + khoảng thời gian.',
        'Tiếp diễn (have been + V-ing): nhấn mạnh quá trình liên tục (have been working for 3 hours).',
      ],
      ex: [['Profits have increased over the past two quarters.', 'Lợi nhuận đã tăng trong hai quý vừa qua.']],
    },
    {
      h: 'Quá khứ đơn, quá khứ tiếp diễn, quá khứ hoàn thành',
      points: [
        'Quá khứ đơn (V2/ed): xảy ra và kết thúc tại thời điểm xác định. Dấu hiệu: yesterday, last…, … ago, in 2020.',
        'Quá khứ tiếp diễn (was/were + V-ing): đang xảy ra thì có hành động khác xen vào (when/while).',
        'Quá khứ hoàn thành (had + V3): xảy ra TRƯỚC một hành động quá khứ khác. Dấu hiệu: before, by the time + quá khứ đơn.',
      ],
      ex: [['By the time the CEO arrived, the meeting had already started.', 'Khi giám đốc đến thì cuộc họp đã bắt đầu rồi.']],
    },
    {
      h: 'Tương lai',
      points: [
        'Tương lai đơn (will + V): quyết định tức thời, dự đoán, lời hứa. Dấu hiệu: tomorrow, next…, soon, upcoming.',
        'be going to + V: dự định đã có từ trước, dự đoán có căn cứ.',
        'Tương lai tiếp diễn (will be + V-ing): đang diễn ra tại một thời điểm tương lai.',
        'Tương lai hoàn thành (will have + V3): hoàn tất trước một mốc tương lai. Dấu hiệu: by + mốc tương lai, by the time + hiện tại đơn.',
      ],
      ex: [['By next March, we will have opened three new stores.', 'Đến tháng Ba tới, chúng tôi sẽ đã mở thêm ba cửa hàng mới.']],
    },
    {
      h: 'Mẹo quan trọng nhất ở Part 5',
      points: [
        'Mệnh đề thời gian / điều kiện (when, after, before, as soon as, once, until, if, unless) dùng HIỆN TẠI thay cho tương lai.',
        'Tìm trạng từ thời gian trong câu trước; nếu không có, xem thì của động từ ở mệnh đề còn lại.',
        'Loại trước các đáp án sai chủ – vị (số ít/số nhiều) và sai chủ động/bị động.',
      ],
      ex: [['Please call me as soon as the package arrives.', 'Hãy gọi cho tôi ngay khi gói hàng đến.']],
    },
  ],

  passive: [
    {
      h: 'Cấu trúc',
      text: 'Bị động = be (chia theo thì) + V3. Dùng khi chủ ngữ là đối tượng chịu tác động; người thực hiện (nếu có) đứng sau "by".',
      points: [
        'Hiện tại đơn: is/are + V3. Quá khứ đơn: was/were + V3.',
        'Tiếp diễn: is/are/was/were being + V3.',
        'Hoàn thành: have/has/had been + V3.',
        'Tương lai / động từ khuyết thiếu: will/can/must/should be + V3.',
        'Nguyên mẫu: to be + V3 (needs to be signed). V-ing: being + V3.',
      ],
    },
    {
      h: 'Chủ động hay bị động?',
      points: [
        'Sau chỗ trống có tân ngữ (danh từ / đại từ) → chủ động.',
        'Sau chỗ trống là "by…", giới từ, trạng từ hoặc hết câu → thường bị động.',
        'Hỏi: chủ ngữ có tự làm hành động được không? Report, product, order, meeting… thường bị động.',
        'Nội động từ không có bị động: arrive, occur, happen, rise, remain, exist, appear, emerge.',
      ],
      ex: [
        ['The contract was signed by both parties.', 'Hợp đồng đã được hai bên ký.'],
        ['Both parties signed the contract.', 'Hai bên đã ký hợp đồng.'],
      ],
    },
    {
      h: 'Cấu trúc bị động hay gặp',
      points: [
        'be required / expected / asked / encouraged / advised + to V.',
        'be scheduled to / be supposed to / be allowed to + V.',
        'be located in, be based in, be involved in, be devoted to, be committed to, be equipped with.',
        'It is said / reported / believed that… = S + is said to + V.',
        'have/get something done: thuê người khác làm (have the printer repaired).',
      ],
      ex: [['Employees are encouraged to attend the workshop.', 'Nhân viên được khuyến khích tham dự hội thảo.']],
    },
  ],

  prepositions: [
    {
      h: 'Giới từ thời gian',
      points: [
        'at + giờ, thời điểm: at 3 P.M., at noon, at the end of the month.',
        'on + ngày, thứ: on Monday, on May 5, on the first day.',
        'in + tháng, năm, mùa, buổi: in June, in 2025, in the morning; in + khoảng = sau bao lâu nữa (in two weeks).',
        'for + khoảng thời gian; since + mốc; during + danh từ (during the meeting).',
        'by + mốc = trước hoặc muộn nhất là; until + mốc = kéo dài cho đến.',
        'within + khoảng = trong vòng; throughout = suốt; prior to = before.',
      ],
      ex: [['Please return the form by Friday.', 'Vui lòng gửi lại mẫu đơn muộn nhất là thứ Sáu.']],
    },
    {
      h: 'Giới từ nơi chốn',
      points: [
        'at + địa điểm cụ thể (at the front desk, at the airport).',
        'in + không gian bao quanh, thành phố, quốc gia (in the office, in Hanoi).',
        'on + bề mặt, tầng, đường (on the second floor, on Main Street).',
        'across from, next to, near, beside, among (giữa nhiều), between (giữa hai).',
      ],
    },
    {
      h: 'Giới từ vs liên từ (bẫy hàng đầu)',
      text: 'Giới từ đi với danh từ / cụm danh từ / V-ing. Liên từ đi với mệnh đề (S + V).',
      points: [
        'because of / due to / owing to + N ↔ because / since + mệnh đề.',
        'despite / in spite of + N ↔ although / even though + mệnh đề.',
        'during + N ↔ while + mệnh đề.',
        'in case of + N ↔ in case + mệnh đề.',
      ],
      ex: [['The flight was delayed due to heavy fog.', 'Chuyến bay bị hoãn do sương mù dày đặc.']],
    },
    {
      h: 'Cụm giới từ cố định nên thuộc',
      points: [
        'in charge of, in addition to, in response to, in accordance with, on behalf of.',
        'responsible for, eligible for, qualified for, famous for; capable of, aware of.',
        'interested in, involved in, specialize in, participate in, invest in.',
        'comply with, deal with, familiar with, satisfied with; depend on, focus on, rely on.',
        'according to, prior to, contrary to, regardless of, ahead of, instead of.',
      ],
    },
  ],

  conjunctions: [
    {
      h: 'Liên từ kết hợp & tương hỗ',
      points: [
        'and, but, or, so, yet nối hai thành phần cùng loại.',
        'both A and B; either A or B; neither A nor B; not only A but (also) B; whether A or B.',
        'Thấy "both / either / neither / not only / whether" trong câu → tìm vế đi cặp.',
      ],
      ex: [['The workshop is open to both new and current employees.', 'Hội thảo dành cho cả nhân viên mới lẫn nhân viên hiện tại.']],
    },
    {
      h: 'Liên từ phụ thuộc (mở đầu mệnh đề trạng ngữ)',
      points: [
        'Thời gian: when, while, before, after, since, until, as soon as, once.',
        'Nguyên nhân: because, since, as, now that.',
        'Nhượng bộ: although, though, even though, even if, whereas, while (trong khi đó).',
        'Điều kiện: if, unless, provided (that), as long as, in case.',
        'Mục đích: so that, in order that (+ S + can/will…).',
      ],
      ex: [['Now that the renovation is complete, the lobby is open again.', 'Vì việc cải tạo đã xong nên sảnh mở cửa trở lại.']],
    },
    {
      h: 'Trạng từ liên kết (không nối được hai mệnh đề bằng dấu phẩy)',
      points: [
        'however (tuy nhiên), therefore / thus / consequently (vì vậy), moreover / furthermore / in addition (hơn nữa), otherwise (nếu không thì), meanwhile (trong khi đó), instead (thay vào đó).',
        'Thường đứng đầu câu hoặc sau dấu chấm phẩy, theo sau là dấu phẩy: …; however, …',
      ],
      ex: [['Submit the form today; otherwise, your order may be delayed.', 'Hãy nộp mẫu đơn hôm nay; nếu không đơn hàng có thể bị chậm.']],
    },
    {
      h: 'Cách làm bài',
      points: [
        'Bước 1: sau chỗ trống là mệnh đề hay danh từ? Loại giới từ hoặc liên từ sai loại.',
        'Bước 2: xét quan hệ nghĩa giữa hai vế: nguyên nhân, tương phản hay điều kiện.',
        'Đảo ngữ điều kiện: Should you have questions… = If you have questions…',
      ],
    },
  ],

  relative: [
    {
      h: 'Đại từ quan hệ',
      points: [
        'who: thay cho người, làm chủ ngữ (+ V).',
        'whom: thay cho người, làm tân ngữ (+ S + V).',
        'which: thay cho vật; that: thay cho người hoặc vật (chỉ trong mệnh đề xác định).',
        'whose + danh từ: sở hữu (the company whose CEO…).',
        'Trạng từ quan hệ: where (nơi chốn), when (thời gian), why (lý do), theo sau là mệnh đề đầy đủ.',
      ],
      ex: [['We met the designer whose work won the award.', 'Chúng tôi đã gặp nhà thiết kế có tác phẩm đoạt giải.']],
    },
    {
      h: 'Xác định vs không xác định',
      points: [
        'Mệnh đề xác định: không có dấu phẩy, cần để biết đang nói đến ai/cái gì.',
        'Mệnh đề không xác định: có dấu phẩy, thêm thông tin. KHÔNG dùng "that".',
        'Giới từ + whom/which (không dùng that): the person to whom you spoke.',
        'Lượng từ + of whom/which: many of whom, some of which, all of which.',
      ],
      ex: [['Our new office, which opened in May, has a rooftop garden.', 'Văn phòng mới của chúng tôi, khai trương vào tháng Năm, có một khu vườn trên mái.']],
    },
    {
      h: 'Rút gọn mệnh đề quan hệ',
      points: [
        'Chủ động → V-ing: Employees who work late… → Employees working late…',
        'Bị động → V3: The report which was submitted… → The report submitted…',
        'Sau the first / the last / the only / so sánh nhất → to V: the first person to arrive.',
        'Ở Part 5: danh từ + ___ + by… → V3; danh từ + ___ + tân ngữ → V-ing.',
      ],
      ex: [['Applications received after May 1 will not be considered.', 'Đơn nhận được sau ngày 1/5 sẽ không được xem xét.']],
    },
  ],

  pronouns: [
    {
      h: 'Năm dạng của đại từ nhân xưng',
      points: [
        'Chủ ngữ: I, you, he, she, it, we, they (trước động từ).',
        'Tân ngữ: me, you, him, her, it, us, them (sau động từ, sau giới từ).',
        'Tính từ sở hữu: my, your, his, her, its, our, their (+ danh từ).',
        'Đại từ sở hữu: mine, yours, his, hers, ours, theirs (đứng một mình, = tính từ sở hữu + N).',
        'Phản thân: myself, yourself, himself, herself, itself, ourselves, themselves.',
      ],
    },
    {
      h: 'Đại từ phản thân',
      points: [
        'Chủ ngữ và tân ngữ là một: She introduced herself.',
        'Nhấn mạnh: The CEO himself answered the call.',
        'by + oneself = một mình, tự làm: He finished the report by himself.',
      ],
      ex: [['Ms. Lee prepared the presentation by herself.', 'Cô Lee tự mình chuẩn bị bài thuyết trình.']],
    },
    {
      h: 'Đại từ chỉ định & bất định',
      points: [
        'that / those thay cho danh từ đã nhắc để tránh lặp: than those of last year.',
        'those who… = những người mà: Those who register early receive a discount.',
        'one / ones thay cho danh từ đếm được; another, the other, others, the others.',
        'anyone / someone / everyone / no one + động từ số ít.',
      ],
      ex: [['This year’s sales are higher than those of last year.', 'Doanh số năm nay cao hơn doanh số năm ngoái.']],
    },
    {
      h: 'Cách làm bài',
      points: [
        'Trước danh từ → tính từ sở hữu. Trước động từ → đại từ chủ ngữ. Sau động từ / giới từ → tân ngữ hoặc phản thân.',
        'Chỗ trống đứng một mình làm chủ ngữ/tân ngữ, thay cho "của ai đó" → đại từ sở hữu.',
      ],
    },
  ],

  comparison: [
    {
      h: 'So sánh bằng',
      points: [
        'as + adj/adv (nguyên mẫu) + as: as fast as, as efficiently as.',
        'as many + N đếm được + as; as much + N không đếm được + as.',
        'Gấp nhiều lần: twice / three times as + adj + as.',
        'the same + N + as: the same price as.',
      ],
    },
    {
      h: 'So sánh hơn',
      points: [
        'Tính từ ngắn: adj-er + than (cheaper than). Tính từ dài: more + adj + than (more efficient than).',
        'Bất quy tắc: good/well → better, bad → worse, far → farther/further, many/much → more, little → less.',
        'Nhấn mạnh: much, far, a lot, significantly, considerably, even, still + so sánh hơn (KHÔNG dùng very).',
        'Càng… càng: The more…, the more… (The sooner you apply, the better).',
      ],
      ex: [['The new model is considerably lighter than the old one.', 'Mẫu mới nhẹ hơn mẫu cũ đáng kể.']],
    },
    {
      h: 'So sánh nhất',
      points: [
        'the + adj-est / the most + adj, thường có in / of / among / ever / yet.',
        'one of the + so sánh nhất + N số nhiều.',
        'Dấu hiệu chọn so sánh nhất: phạm vi từ 3 trở lên, "of all", "in the company", "ever".',
      ],
      ex: [['It is one of the most popular hotels in the city.', 'Đó là một trong những khách sạn được ưa chuộng nhất thành phố.']],
    },
    {
      h: 'Bẫy',
      points: [
        'Có "than" → so sánh hơn; có "as … as" → nguyên mẫu; có "the … of/in" → so sánh nhất.',
        'Không dùng kép: more cheaper, most fastest là sai.',
        'Trước tính từ so sánh cần trạng từ: significantly higher, không phải significant higher.',
      ],
    },
  ],

  'verb-forms': [
    {
      h: 'Động từ + to V',
      points: [
        'agree, aim, arrange, ask, attempt, decide, expect, fail, hesitate, hope, intend, manage, need, offer, plan, prepare, promise, refuse, seem, tend, want, wish.',
        'Động từ + O + to V: advise, allow, ask, encourage, enable, expect, invite, permit, remind, require, urge, want.',
        'Mục đích: (in order) to V. Sau tính từ: be able / eager / likely / ready / pleased to V.',
      ],
      ex: [['The new software enables staff to track orders in real time.', 'Phần mềm mới giúp nhân viên theo dõi đơn hàng theo thời gian thực.']],
    },
    {
      h: 'Động từ + V-ing',
      points: [
        'avoid, consider, delay, deny, discuss, enjoy, finish, include, keep, mind, postpone, practice, recommend, risk, suggest, involve, quit.',
        'Sau giới từ luôn là V-ing: interested in joining, before leaving, by using.',
        'Chú ý "to" là giới từ: look forward to, be committed to, be dedicated to, be used to, object to, contribute to + V-ing.',
        'V-ing làm chủ ngữ: Reviewing the data takes time.',
      ],
      ex: [['We look forward to working with you.', 'Chúng tôi mong được hợp tác với quý vị.']],
    },
    {
      h: 'Động từ nguyên mẫu không "to"',
      points: [
        'Sau động từ khuyết thiếu: can, will, should, must + V.',
        'make / let / have + O + V: The manager had us revise the report.',
        'help + (O) + (to) V: help (to) reduce costs.',
        'Sau had better, would rather.',
      ],
    },
    {
      h: 'Đổi nghĩa theo to V / V-ing',
      points: [
        'remember / forget to V (nhớ / quên sẽ phải làm) vs V-ing (nhớ / quên đã làm).',
        'stop to V (dừng lại để làm) vs stop V-ing (thôi làm).',
        'try to V (cố gắng) vs try V-ing (thử làm).',
        'regret to V (lấy làm tiếc phải báo) vs regret V-ing (hối hận đã làm).',
      ],
    },
  ],

  agreement: [
    {
      h: 'Nguyên tắc',
      text: 'Động từ chia theo chủ ngữ chính. Ở Part 5, chủ ngữ thường bị tách khỏi động từ bởi cụm giới từ hoặc mệnh đề, cần bỏ qua phần chen giữa.',
      ex: [['The list of approved vendors is posted online.', 'Danh sách các nhà cung cấp được duyệt được đăng trên mạng. (chủ ngữ là "list")']],
    },
    {
      h: 'Chủ ngữ ghép',
      points: [
        'A and B → số nhiều.',
        'A or B, either A or B, neither A nor B, not only A but also B → chia theo B (gần động từ).',
        'A as well as / along with / together with / in addition to B → chia theo A.',
      ],
    },
    {
      h: 'Luôn số ít',
      points: [
        'each, every, either, neither + N; everyone, someone, anyone, nothing…',
        'Danh từ không đếm được: information, equipment, furniture, advice, luggage, news.',
        'V-ing hoặc to V làm chủ ngữ; mệnh đề danh từ làm chủ ngữ.',
        'The number of + N số nhiều → số ít. Một khoản tiền / thời gian / khoảng cách → số ít.',
      ],
      ex: [['The number of applicants has doubled.', 'Số lượng ứng viên đã tăng gấp đôi.']],
    },
    {
      h: 'Luôn số nhiều',
      points: [
        'A number of + N số nhiều → số nhiều: A number of employees have signed up.',
        'both, several, many, few + N số nhiều.',
        'Danh từ đi theo cặp: scissors, glasses, trousers; cụm the + adj (the elderly).',
      ],
    },
    {
      h: 'Lượng từ + of',
      points: [
        'some / most / all / half / percent of + N: chia theo danh từ sau "of".',
        'None of + N không đếm được → số ít; + N số nhiều → số ít hoặc số nhiều đều được.',
        'one of + N số nhiều → số ít.',
      ],
    },
  ],

  quantifiers: [
    {
      h: 'Đếm được vs không đếm được',
      points: [
        'Đếm được: many, a few, few, a number of, several, each, every, both + N.',
        'Không đếm được: much, a little, little, a great deal of, an amount of + N.',
        'Cả hai: a lot of, lots of, plenty of, some, any, most, all, no.',
        'a few / a little = một vài (đủ dùng); few / little = rất ít (gần như không).',
      ],
    },
    {
      h: 'each, every, all, most',
      points: [
        'each / every + N số ít + V số ít. each of + the/my + N số nhiều.',
        'all / most + N số nhiều hoặc không đếm được (nói chung).',
        'all of / most of / some of + the/these/my + N (danh từ xác định).',
        'most = hầu hết; almost là trạng từ, phải nói almost all, không nói almost employees.',
      ],
      ex: [['Most of the staff have already been trained.', 'Hầu hết nhân viên đã được đào tạo.']],
    },
    {
      h: 'other, another, the other',
      points: [
        'another + N số ít: thêm một cái khác.',
        'other + N số nhiều / không đếm được: những cái khác.',
        'the other: cái còn lại (trong hai); the others: những cái còn lại; others: những cái khác (không xác định).',
        'each other / one another: lẫn nhau.',
      ],
    },
  ],

  'vocab-in-context': [
    {
      h: 'Cách làm câu từ vựng',
      points: [
        'Bốn đáp án cùng loại từ, khác nghĩa → phải hiểu ngữ cảnh.',
        'Tìm collocation (cụm hay đi với nhau) và giới từ đi kèm trước khi dịch nghĩa.',
        'Nếu không chắc, loại đáp án sai cấu trúc (thiếu giới từ, sai nội/ngoại động từ).',
      ],
    },
    {
      h: 'Collocation công sở hay gặp',
      points: [
        'meet a deadline / requirements; place an order; conduct a survey / an inspection.',
        'make a reservation / a decision / a payment; give / deliver a presentation.',
        'reach an agreement; raise funds; submit an application; take effect; launch a product.',
        'Tính từ: highly recommended, fully refundable, widely known, strictly prohibited.',
      ],
    },
    {
      h: 'Cặp từ dễ nhầm',
      points: [
        'rise (nội động, tự tăng) vs raise (ngoại động, nâng lên + tân ngữ).',
        'affect (động từ, ảnh hưởng) vs effect (danh từ, tác động).',
        'complimentary (miễn phí) vs complementary (bổ sung).',
        'considerable (đáng kể) vs considerate (chu đáo); economic (kinh tế) vs economical (tiết kiệm).',
        'lend (cho mượn) vs borrow (mượn); remind (nhắc) vs remember (nhớ).',
      ],
    },
  ],

  // Mỗi cặp từ dễ nhầm là một mục, sửa ở scripts/part5/confusables.txt
  confusables: PART5.pairs as unknown as LessonSection[],

  modals: [
    {
      h: 'Đặc điểm chung',
      points: [
        'Modal + V nguyên mẫu (không "to", không chia): She can speak, không phải can speaks hay can to speak.',
        'Bị động: modal + be + V3 (must be submitted). Hoàn thành: modal + have + V3.',
      ],
    },
    {
      h: 'Nghĩa của từng modal',
      points: [
        'can / could: có thể (khả năng, xin phép); could lịch sự hơn.',
        'may / might: có lẽ, có thể (khả năng không chắc); may xin phép trang trọng.',
        'must: phải (bắt buộc, quy định); suy luận chắc chắn. must not: cấm.',
        'have to: phải (do hoàn cảnh); don’t have to / need not: không cần.',
        'should / ought to: nên. had better: tốt hơn là nên.',
        'will / would: sẽ; Would you…? lời đề nghị lịch sự; would like to + V.',
      ],
      ex: [['Visitors must wear a badge at all times.', 'Khách tham quan phải đeo thẻ suốt thời gian ở đây.']],
    },
    {
      h: 'Modal + have + V3 (nói về quá khứ)',
      points: [
        'should have + V3: lẽ ra nên làm (mà đã không làm).',
        'must have + V3: chắc hẳn đã.',
        'could / might have + V3: có lẽ đã.',
      ],
      ex: [['We should have booked the venue earlier.', 'Lẽ ra chúng ta nên đặt địa điểm sớm hơn.']],
    },
    {
      h: 'Cấu trúc tương đương hay gặp',
      points: ['be able to = can; be allowed / permitted to = may; be required to / be supposed to = must / should.'],
    },
  ],

  'nouns-articles': [
    {
      h: 'Danh từ đếm được & không đếm được',
      points: [
        'Đếm được số ít phải có từ hạn định (a/the/my/this…); số nhiều có thể đứng một mình.',
        'Không đếm được trong TOEIC: information, equipment, furniture, merchandise, luggage/baggage, advice, feedback, research, access, machinery, stationery, clothing.',
        'Không đếm được: không có a/an, không thêm -s, đi với động từ số ít.',
        'Danh từ ghép: N + N, danh từ đầu thường ở số ít (a sales report, safety regulations, customer satisfaction).',
      ],
    },
    {
      h: 'Mạo từ a / an',
      points: [
        'a / an + danh từ đếm được số ít, chưa xác định, nhắc lần đầu.',
        'an trước âm nguyên âm (an hour, an MBA); a trước âm phụ âm (a university, a one-day pass).',
      ],
    },
    {
      h: 'Mạo từ the',
      points: [
        'Danh từ đã xác định: nhắc lại, có mệnh đề/cụm bổ nghĩa phía sau (the report that you sent).',
        'Vật duy nhất, so sánh nhất, số thứ tự: the first, the best, the sun.',
        'Không dùng "the" khi nói chung chung với danh từ số nhiều / không đếm được: Prices are rising.',
      ],
      ex: [['The report that you sent yesterday was very helpful.', 'Bản báo cáo bạn gửi hôm qua rất hữu ích.']],
    },
    {
      h: 'Cách làm bài',
      points: [
        'Chỗ trống sau "a/an" → danh từ số ít; sau "many/several/a number of" → số nhiều.',
        'Danh từ không đếm được ở đáp án dạng số nhiều (equipments, informations) → loại ngay.',
      ],
    },
  ],

  conditionals: [
    {
      h: 'Các loại câu điều kiện',
      points: [
        'Loại 0 (sự thật): If + hiện tại đơn, hiện tại đơn.',
        'Loại 1 (có thể xảy ra): If + hiện tại đơn, will / can / may + V. Mệnh lệnh: If…, please call…',
        'Loại 2 (trái hiện tại): If + quá khứ đơn (were), would / could + V.',
        'Loại 3 (trái quá khứ): If + had + V3, would / could have + V3.',
        'Hỗn hợp: If + had + V3, would + V (now): quá khứ ảnh hưởng hiện tại.',
      ],
      ex: [['If we had known about the delay, we would have changed our plans.', 'Nếu biết trước chuyến bị hoãn, chúng tôi đã đổi kế hoạch.']],
    },
    {
      h: 'Đảo ngữ (rất hay ra Part 5)',
      points: [
        'Loại 1: Should + S + V = If S + V: Should you have any questions, …',
        'Loại 2: Were + S + to V / Were + S + N/adj = If S were…',
        'Loại 3: Had + S + V3 = If S had V3: Had we known, …',
      ],
      ex: [['Should you need assistance, please contact the front desk.', 'Nếu cần hỗ trợ, xin liên hệ quầy lễ tân.']],
    },
    {
      h: 'Từ thay cho "if"',
      points: [
        'unless = if … not: Unless you register, you cannot attend.',
        'provided / providing (that), as long as, on condition that: miễn là.',
        'in case (+ mệnh đề) = phòng khi; in case of + N.',
        'otherwise = nếu không thì; without / but for + N = nếu không có.',
      ],
    },
  ],

  'noun-clauses': [
    {
      h: 'Mệnh đề danh từ là gì',
      text: 'Một mệnh đề đóng vai trò như danh từ: làm chủ ngữ, tân ngữ của động từ, tân ngữ của giới từ hoặc bổ ngữ sau "be".',
      points: [
        'Mở đầu bằng: that, whether / if, và từ để hỏi: what, who, which, when, where, why, how, whoever, whatever.',
        'Trật tự trong mệnh đề danh từ là câu khẳng định (S + V): I don’t know where the file is, không phải where is the file.',
      ],
    },
    {
      h: 'Chọn từ mở đầu',
      points: [
        'that: mệnh đề phía sau đầy đủ thành phần, nghĩa "rằng". Không đứng sau giới từ.',
        'what: mệnh đề phía sau THIẾU chủ ngữ hoặc tân ngữ, nghĩa "cái mà / điều mà".',
        'whether (or not): liệu có… hay không; dùng được sau giới từ và trước to V (whether to accept).',
        'whoever = bất kỳ ai; whatever = bất cứ điều gì; whichever = bất cứ cái nào.',
      ],
      ex: [
        ['What the customers want is faster delivery.', 'Điều khách hàng muốn là giao hàng nhanh hơn.'],
        ['The manager announced that the office would close early.', 'Quản lý thông báo rằng văn phòng sẽ đóng cửa sớm.'],
      ],
    },
    {
      h: 'Cách làm bài',
      points: [
        'Sau chỗ trống mệnh đề đủ → that / whether; thiếu thành phần → what / whoever / whatever.',
        'Sau giới từ (about, on, of…) → whether / what / wh-, không dùng that hoặc if.',
        'Mệnh đề danh từ làm chủ ngữ → động từ số ít.',
      ],
    },
  ],

  participles: [
    {
      h: 'V-ing vs V3 dùng như tính từ',
      points: [
        'V-ing: mang nghĩa chủ động, gây ra cảm xúc / tính chất (an exciting offer, the remaining items).',
        'V3: mang nghĩa bị động, chịu tác động / người cảm thấy (excited customers, a detailed report).',
        'Cảm xúc: thing + V-ing (The news is surprising), người + V3 (We were surprised).',
      ],
      ex: [['Interested candidates should send their résumés by Friday.', 'Ứng viên quan tâm hãy gửi hồ sơ trước thứ Sáu.']],
    },
    {
      h: 'Cặp hay gặp trong TOEIC',
      points: [
        'experienced (có kinh nghiệm), qualified (đủ năng lực), detailed (chi tiết), attached / enclosed (đính kèm), limited (có hạn), required (bắt buộc), revised (đã sửa), updated.',
        'existing (hiện có), leading (hàng đầu), remaining (còn lại), rewarding (đáng giá), demanding (khắt khe), promising (đầy hứa hẹn), upcoming (sắp tới).',
      ],
    },
    {
      h: 'Mệnh đề phân từ (rút gọn trạng ngữ)',
      points: [
        'Cùng chủ ngữ, chủ động → V-ing: Before leaving the office, please lock the door.',
        'Bị động → V3: Founded in 1990, the company now has 500 employees.',
        'Liên từ + V-ing/V3: when / while / after / before / since + V-ing; if / unless / once / as + V3 (once approved, unless otherwise stated).',
      ],
      ex: [['Once approved, the budget will be sent to all departments.', 'Một khi được duyệt, ngân sách sẽ được gửi đến tất cả phòng ban.']],
    },
  ],

  subjunctive: [
    {
      h: 'Giả định với động từ',
      text: 'Sau một số động từ đề nghị / yêu cầu, mệnh đề "that" dùng động từ NGUYÊN MẪU cho mọi chủ ngữ (không chia, không "s").',
      points: [
        'recommend, suggest, request, require, insist, ask, demand, propose, advise, urge + that + S + (should) + V.',
        'Bị động: that + S + be + V3.',
      ],
      ex: [['The manager requested that each employee submit a report.', 'Quản lý yêu cầu mỗi nhân viên nộp một báo cáo.']],
    },
    {
      h: 'Giả định với tính từ',
      points: [
        'It is + important / essential / necessary / vital / imperative / mandatory / crucial + that + S + V nguyên mẫu.',
      ],
      ex: [['It is essential that all visitors be accompanied by staff.', 'Điều thiết yếu là mọi khách tham quan đều phải có nhân viên đi cùng.']],
    },
    {
      h: 'Cấu trúc giả định khác',
      points: [
        'would rather + S + V2 (muốn người khác làm ở hiện tại).',
        'It is (high / about) time + S + V2: đã đến lúc phải làm.',
        'wish + S + V2 (ước trái hiện tại), wish + S + had V3 (ước trái quá khứ).',
        'as if / as though + V2: như thể.',
      ],
    },
    {
      h: 'Cách làm bài',
      points: ['Thấy recommend / request / insist / it is essential… that + chủ ngữ số ít + chỗ trống → chọn V nguyên mẫu (be, submit), không chọn submits / is.'],
    },
  ],
};
