/* 終身型：好平安（意外＋還本）、愛關心（重大傷病）、新 Go 大心（重大傷病附約）、心守健康（手術） */

/* ===== 好平安終身保險（HPA6） ===== */
PRODUCTS.push({
  id: 'esun-hpa6', endAge: 105, company: '玉山人壽', companyAlias: '原三商美邦人壽',
  name: '好平安終身保險', code: 'HPA6', version: '第六版',
  approval: '112/04/06 三品字第00079號函備查；115/09/16 金管保壽字第1150430516號函核准；115/12/01 玉山壽品字第1150000134號函備查',
  source: '玉山人壽官網條款 HPA6.pdf', type: '意外險（終身・還本）', coverTo: '105 歲', payLabel: '6 或 20 年',
  defaults: { sumWan: 100, payYears: null, year: 1 },
  extra: [{ k: 'pay', label: '繳費年期', type: 'select', options: ['20', '6'], suffix: ' 年期' }],
  needsPremium: '壽險保障期間的身故、第一級失能加給與滿期保險金，都是「已繳保費總和」，需要填年繳保費。',
  oneLine: function (o) {
    var c = o.c;
    return '這是終身意外險加還本：意外身故賠 ' + o.f(o.sum) + '，搭公車、火車、捷運、船是 3 倍、搭民航機是 5 倍；意外住院每天 ' + o.f(o.sum / 1000) + '。前 ' + c.lifeYears + ' 年另有壽險保障，期滿退回已繳保費總和（滿期保險金）。';
  },
  calc: function (inp) {
    var x = inp.x || {}, pay = +(x.pay || 20), life = pay === 6 ? 20 : 25, P = inp.premium, y = inp.year;
    return { pay: pay, lifeYears: life, inLife: y <= life, total: P ? Math.min(y, pay) * P : null, maturity: P ? pay * P : null,
      over80: inp.age != null && inp.age > 80, ageKnown: inp.age != null };
  },
  benefits: function (o) {
    var c = o.c, f = o.f, S = o.sum;
    return [
      { name: '意外身故', art: '第 13 條', amt: f(S) + '～' + f(S * 5), when: '意外事故後 180 天內過世。',
        how: '一般意外賠保額；以乘客身分搭大眾陸上、水上交通工具（公車、客運、火車、捷運、高鐵、船）出事賠 3 倍；搭民航機出事賠 5 倍。', eg: '搭客運出車禍過世——賠 ' + f(S * 3) + '。' },
      { name: '壽險保障（任何原因身故）', art: '第 13 條', amt: c.total == null ? '已繳保費總和' : f(c.total),
        when: '前 ' + c.lifeYears + ' 年（' + c.pay + ' 年期繳費）內，不論什麼原因過世。', how: '另外給付「已繳保費總和」或保單價值準備金，取較高者。意外身故時兩筆都能領。', eg: '' },
      { name: '意外失能', art: '第 16 條', amt: '最高 ' + f(S), when: '意外事故後 180 天內造成失能程度表的失能（共 11 級）。',
        how: '保額 × 失能比例（大眾運輸 3 倍、民航機 5 倍）。前 ' + c.lifeYears + ' 年內任何原因造成第一級失能，另給付已繳保費總和，保單結束。', eg: '' },
      { name: '滿期保險金', art: '第 19 條', amt: c.maturity == null ? '已繳保費總和' : f(c.maturity),
        when: '第 ' + c.lifeYears + ' 年底還活著。', how: '給付已繳保費總和；之後意外保障繼續到 105 歲。', eg: '' },
      { name: '意外住院、加護病房、手術', art: '第 23～26 條', amt: '每天 ' + f(S / 1000),
        when: '80 歲前，意外事故後 180 天內住院。', how: '住院每天保額的 0.1%、加護病房每天 0.2%（各最多 90 天）；住院開刀一次 0.3%；骨折沒住院依天數表每天 0.05%。醫療給付累計最多到保額。', eg: '車禍住院 5 天開刀——' + f(S * 0.005) + '＋' + f(S * 0.003) + '。',
        state: c.over80 ? 'past' : '', stateText: '超過 80 歲，不適用' },
      { name: '重大燒燙傷', art: '第 21 條', amt: f(S * 0.25), when: '意外造成重大燒燙傷，事故後 15 天仍生存。', how: '保額的 25%，只賠一次。', eg: '' }
    ];
  },
  tables: function (o) { return [disabTable(o, false, '搭大眾陸上、水上交通工具時乘以 3 倍，搭民航機乘以 5 倍。完整項目以保單所附失能程度表為準。')]; },
  events: function (o) {
    var c = o.c, S = o.sum, extra = c.inLife ? c.total : 0;
    return [
      { key: 'acc_death', amt: extra == null ? null : S + extra, note: c.inLife ? '意外 ' + o.f(S) + '＋壽險（已繳保費）' : '一般意外' },
      { key: 'acc_transit', amt: extra == null ? null : S * 3 + extra, note: '大眾運輸 3 倍' + (c.inLife ? '＋壽險' : '') },
      { key: 'acc_disab', amt: S, note: '一般意外第 1 級' },
      { key: 'acc_hosp', amt: c.over80 ? 0 : S * 0.005, note: '每天保額 0.1%' },
      { key: 'acc_fracture', amt: c.over80 ? 0 : S * 0.0005 * 28, note: '28 天 × 0.05%' },
      { key: 'death', amt: c.inLife ? c.total : 0, note: c.inLife ? '壽險保障期間內' : '壽險期已過，疾病身故不賠' }
    ];
  },
  scenarios: function (o) {
    var c = o.c, f = o.f, S = o.sum, t = c.total == null ? '已繳保費' : f(c.total);
    return [
      { s: '騎機車意外過世（壽險期間內）', items: '意外身故 ' + f(S) + '＋壽險 ' + t, amt: c.total == null ? f(S) + '＋已繳保費' : f(S + c.total) },
      { s: '搭火車出事故過世', items: '意外身故 3 倍＋壽險', amt: f(S * 3) + ' 起' },
      { s: '生病過世（壽險期間內）', items: '只有壽險部分', amt: t },
      { s: '第 ' + c.lifeYears + ' 年底還活著', items: '滿期保險金，意外保障繼續', amt: c.maturity == null ? '已繳保費總和' : f(c.maturity) },
      { s: '意外住院 5 天並開刀', items: '住院 5 天＋手術慰問金', amt: f(S * 0.008) }
    ];
  },
  exclusions: ACC_EXCL('第 29 條', '第 30 條').concat([
    ['壽險部分：要保人故意致死、投保或復效 2 年內自殺、犯罪處死。', '第 29 條'],
    ['只能投保職業類別 1～4 類；換到更危險的工作要通知保險公司。', '第 28 條']
  ]),
  notes: [
    ['收到保單後 10 天內可以撤銷，保費全退。', '第 3 條'],
    ['有解約金，也可以保單借款、減額繳清；金額看保單的「解約金暨各項保險金額表」。', '第 10、35、36 條'],
    ['意外發生後 10 天內通知保險公司申請。理賠權利 2 年不申請就失效。', '第 11、41 條'],
    ['同一次意外先失能再身故，合計最多到保額（大眾運輸 3 倍、民航機 5 倍）。', '第 18 條'],
    ['被保險人過世或活到 105 歲，保單結束。', '第 10 條']
  ],
  unclear: ['未滿 16 歲的身故改退還已繳保費加利息（6 年期 2%、20 年期 2.25%），詳細以條款為準。']
});

/* ===== 愛關心重大傷病終身（IKC6） ===== */
var MAJOR_WHEN = '投保 30 天後（癌症 90 天後；意外不受限）第一次被診斷出健保公告的重大傷病，例如需積極治療的癌症、洗腎（尿毒症）、中風後遺症、重大器官移植、全身性紅斑性狼瘡、慢性精神病等，並且取得健保重大傷病證明，或區域醫院以上開立的診斷書與病歷摘要。';
var MAJOR_EXCL_PRE = ['投保前就曾被診斷符合重大傷病、拿過重大傷病卡，或投保時正在申請重大傷病卡：保單自始無效，只退還保費。'];
PRODUCTS.push({
  id: 'esun-ikc6', endAge: 100, company: '玉山人壽', companyAlias: '原三商美邦人壽',
  name: '愛關心重大傷病終身健康保險', code: 'IKC6', version: '第六版',
  approval: '111/05/31 三品字第00168號函備查；115/09/16 金管保壽字第1150430516號函核准；115/12/01 玉山壽品字第1150000134號函備查',
  source: '玉山人壽官網條款 IKC6.pdf', type: '重大傷病險（終身）', coverTo: '100 歲', payLabel: '依保單',
  defaults: { sumWan: 100, payYears: null, year: 1 },
  extra: [{ k: 'paid', label: '已經繳費期滿', type: 'check' }],
  needsPremium: '第 1 年確診重大傷病時賠「已繳保費 × 1.06」，需要填年繳保費。',
  oneLine: function (o) {
    return '這是終身重大傷病險：拿到健保重大傷病卡（例如癌症、洗腎、中風）時一次賠 ' + o.f(o.sum) + '（繳費期滿後 1.1 倍），賠完保單結束；沒得到重大傷病，身故或完全失能也賠保額，活到 100 歲領祝壽金。';
  },
  calc: function (inp) {
    var S = inp.sum, P = inp.premium, y = inp.year, paid = inp.x && inp.x.paid, tot = P ? y * P : 0;
    var major = y === 1 && !paid ? (P ? tot * 1.06 : null) : paid ? Math.max(S * 1.1, tot) : Math.max(S, tot);
    return { major: major, y1: y === 1 && !paid, paid: paid, death: Math.max(S, tot) };
  },
  benefits: function (o) {
    var c = o.c, f = o.f, S = o.sum;
    return [
      { name: '重大傷病', art: '第 13 條', amt: c.major == null ? '一年保費 × 1.06' : f(c.major), when: MAJOR_WHEN,
        how: '第 1 年：已繳保費 × 1.06。第 2 年起（繳費期間）：保額或已繳保費總和取高者。繳費期滿後：保額 × 1.1 或已繳保費總和取高者。慢性精神病只賠保額的 30%（期滿後 33%）。只賠一次，賠完保單結束。', eg: '第 3 年確診肝癌、拿到重大傷病卡——賠 ' + f(S) + '。' },
      { name: '失能後免繳保費', art: '第 15 條', amt: '保費免繳', when: '因疾病或意外造成第 2～6 級失能。', how: '之後的保費都不用繳，保障照常。', eg: '' },
      { name: '身故、完全失能', art: '第 17、20 條', amt: '至少 ' + f(c.death), when: '沒有領過重大傷病保險金的情況下過世或完全失能。', how: '保額、已繳保費總和、保單價值準備金三者取最高。', eg: '' },
      { name: '祝壽保險金', art: '第 22 條', amt: '至少 ' + f(S * 1.1), when: '活到 100 歲的保單週年日。', how: '保額 × 1.1 或已繳保費總和取高者，保單結束。', eg: '' }
    ];
  },
  events: function (o) { var c = o.c; return [
    { key: 'major_ill', amt: c.major, note: c.y1 ? '第 1 年賠已繳保費 × 1.06' : '賠完保單結束' },
    { key: 'death', amt: c.death, min: true }, { key: 'disability', amt: c.death, min: true }
  ]; },
  scenarios: function (o) {
    var c = o.c, f = o.f, S = o.sum;
    return [
      { s: '投保第 20 天被診斷出洗腎', items: '等待期 30 天內：保單無效，退還保費', amt: '退還保費' },
      { s: '第 1 年確診重度癌症', items: '已繳保費 × 1.06；保單結束', amt: o.premium ? f(o.premium * 1.06) : '一年保費 × 1.06' },
      { s: '第 5 年中風，取得重大傷病卡', items: '重大傷病保險金；保單結束', amt: f(S) + ' 起' },
      { s: '繳費期滿後確診末期腎病洗腎', items: '保額 × 1.1', amt: f(S * 1.1) + ' 起' },
      { s: '沒有重大傷病，車禍過世', items: '身故保險金', amt: f(S) + ' 起' }
    ];
  },
  exclusions: [
    [MAJOR_EXCL_PRE[0], '第 25 條'],
    ['等待期間（30 天，癌症 90 天）內確診的重大傷病不賠（意外造成的不受限）。', '第 2 條'],
    ['遺傳性凝血因子缺乏、先天性代謝異常、先天畸形與染色體異常、先天性免疫不全、職業病、早產兒併發症等不算本保單的重大傷病。', '第 2 條'],
    ['故意行為（含自殺）、犯罪、吸毒造成的重大傷病不賠。', '第 24 條'],
    ['身故不賠：要保人故意致死、投保或復效 2 年內自殺、犯罪處死。', '第 24 條']
  ],
  notes: [
    ['收到保單後 10 天內可以撤銷，保費全退。', '第 3 條'],
    ['重大傷病範圍以健保公告為準，訂約時或確診時公告的項目都算。', '第 5 條'],
    ['申請時沒有健保身分，要先加保健保才能領。', '第 13 條'],
    ['健康險部分沒有解約金；可以減少保額、減額繳清、保單借款。', '條款首頁說明、第 28～30 條'],
    ['理賠權利 2 年不申請就失效。', '第 35 條']
  ],
  unclear: ['繳費年期請看保單面頁；是否已繳費期滿會影響重大傷病的賠付倍數（可在上方勾選）。']
});

/* ===== 新 Go 大心一年定期重大傷病附約（NGODCR5） ===== */
PRODUCTS.push({
  id: 'esun-ngodcr5', endAge: 85, company: '玉山人壽', companyAlias: '原三商美邦人壽',
  name: '新 Go 大心一年定期重大傷病健康保險附約', code: 'NGODCR5', version: '第五版',
  approval: '110/07/21 三品字第00072號函備查；115/09/16 金管保壽字第1150430516號函核准；115/12/01 玉山壽品字第1150000134號函備查',
  source: '玉山人壽官網條款 NGODCR5.pdf', type: '重大傷病險（附約・一年期）', coverTo: '85 歲（每年續保）', payLabel: '一年一期',
  defaults: { sumWan: 100, payYears: null, year: 1 },
  oneLine: function (o) { return '這是附加在主約上的一年期重大傷病險：拿到健保重大傷病卡（例如癌症、洗腎、中風）時一次賠 ' + o.f(o.sum) + '，賠完附約結束。每年續保，保費依年齡調整。'; },
  calc: function () { return {}; },
  benefits: function (o) { return [
    { name: '重大傷病', art: '第 11 條', amt: o.f(o.sum), when: MAJOR_WHEN.replace('區域醫院以上開立的診斷書', '區域醫院以上開立符合投保或續保當時範圍的診斷書'), how: '賠保額，只賠一次，賠完附約結束；當期保費不退。', eg: '' }
  ]; },
  events: function (o) { return [{ key: 'major_ill', amt: o.sum, note: '附約結束' }]; },
  scenarios: function (o) { var f = o.f, S = o.sum; return [
    { s: '投保第 60 天確診癌症', items: '癌症等待期 90 天內：附約無效，退還保費', amt: '退還保費' },
    { s: '續保多年後中風，取得重大傷病卡', items: '重大傷病保險金；附約結束', amt: f(S) },
    { s: '意外造成癱瘓（重大傷病）', items: '意外不受等待期限制', amt: f(S) }
  ]; },
  exclusions: [
    [MAJOR_EXCL_PRE[0], '第 20 條'],
    ['等待期間（30 天，癌症 90 天）內確診：附約無效，退還保費（意外造成的不受限）。', '第 10 條'],
    ['故意行為（含自殺）、犯罪、吸毒造成的重大傷病不賠。', '第 19 條'],
    ['沒有身故、失能給付。', '第 10 條']
  ],
  notes: [
    RIDER_NOTE,
    ['每年續保，保險公司不能拒絕；續保保費依年齡重新計算。最晚 84 歲續保，85 歲保單週年日結束。', '第 14、15 條'],
    ['申請時沒有健保身分，要先加保健保才能領。', '第 11 條'],
    ['理賠權利 2 年不申請就失效。', '第 25 條']
  ],
  unclear: []
});

/* ===== 心守健康手術醫療終身（XSSI6） ===== */
PRODUCTS.push({
  id: 'esun-xssi6', endAge: 105, company: '玉山人壽', companyAlias: '原三商美邦人壽',
  name: '心守健康手術醫療終身健康保險', code: 'XSSI6', version: '第六版',
  approval: '99/04/14 三品字第00043號函備查；115/09/16 金管保壽字第1150430516號函核准；115/12/01 玉山壽品字第1150000134號函備查',
  source: '玉山人壽官網條款 XSSI6.pdf', type: '醫療險（終身・手術型）', coverTo: '105 歲', payLabel: '依保單',
  sumField: { label: '基本保額', unit: '元', mult: 1 }, defaults: { sumWan: 1000, payYears: null, year: 1 },
  needsPremium: '身故、祝壽保險金以「已繳保費總和 × 1.1」減去已領手術醫療金計算，需要填年繳保費。',
  oneLine: function (o) { return '這是終身手術險：開刀依手術倍數表賠基本保額的 1～80 倍（腹腔鏡膽囊切除約 ' + o.f(o.sum * 20) + '），連續 2 年以上沒理賠再加給 10%～50%；得到重大疾病或失能後保費免繳。手術醫療金一輩子最多 ' + o.f(o.sum * 1300) + '，沒有解約金。'; },
  calc: function (inp) { var P = inp.premium; return { death: P ? inp.year * P * 1.1 : null }; },
  benefits: function (o) { var f = o.f, S = o.sum, c = o.c; return [
    { name: '住院手術、門診手術', art: '第 10、11 條', amt: f(S) + '～' + f(S * 80), when: '因疾病（投保 30 天後發生）或意外，住院或門診做健保手術。', how: '基本保額 × 手術倍數；表上沒有的比照相當手術，最高 80 倍。同一天門診多項只賠最高一項。', eg: '腹腔鏡膽囊切除（20 倍）——' + f(S * 20) + '。' },
    { name: '特定處置', art: '第 12 條', amt: '保額 × 倍數', when: '住院或門診做條款附表三列的處置。', how: '基本保額 × 處置倍數，表上沒有的不賠。', eg: '' },
    { name: '健康增值（加給）', art: '第 13 條', amt: '加 10%～50%', when: '申請手術、處置保險金時，前面連續 2 年以上沒有理賠。', how: '沒理賠 2 年加 10%、3 年 20%、4 年 30%、5 年 40%、6 年以上 50%。', eg: '6 年沒理賠後開膽囊——' + f(S * 20) + '＋50%＝' + f(S * 30) + '。' },
    { name: '重大疾病或失能後免繳保費', art: '第 16 條', amt: '保費免繳', when: '第一次罹患急性心肌梗塞（重度）、冠狀動脈繞道、腦中風後障礙（重度）、末期腎病變、重度癌症、癱瘓（重度）、重大器官移植，或第 1～6 級失能。', how: '之後的保費都不用繳，已繳還沒用到的保費退還。', eg: '' },
    { name: '身故／活到 105 歲', art: '第 14、15 條', amt: c.death == null ? '依保費計算' : '約 ' + f(c.death) + ' 減已領', when: '過世，或活到 105 歲。', how: '已繳保費總和 × 1.1，減去已領的手術醫療金（最低 0）。', eg: '' }
  ]; },
  tables: function (o) { var f = o.f, S = o.sum, rows = [['腹腔鏡闌尾切除', 15], ['腹腔鏡膽囊切除', 20], ['腹壁疝氣修補', 15], ['一般全子宮切除', 15], ['乳癌根除術（單側）', 15], ['一葉肺葉切除', 30], ['全膝關節置換', 25], ['冠狀動脈繞道（一條血管）', 45]];
    return [{ h: '常見手術倍數', head: ['手術', '倍數', '賠多少'], rows: rows.map(function (r) { return [r[0], r[1] + ' 倍', f(S * r[1])] }), note: '不含健康增值加給。完整項目以保單所附「手術類別及基本保額倍數表」為準。' }]; },
  events: function (o) { var S = o.sum, c = o.c; return [
    { key: 'med_surg', amt: S * 20, note: '20 倍，未含健康增值' },
    { key: 'med_opsurg', amt: S * 5, note: '以 5 倍門診手術為例' },
    { key: 'death', amt: c.death, note: '減已領手術金' }
  ]; },
  scenarios: function (o) { var f = o.f, S = o.sum; return [
    { s: '投保第 1 年做腹腔鏡闌尾切除', items: '15 倍（未滿 2 年沒有加給）', amt: f(S * 15) },
    { s: '6 年沒理賠後換膝關節', items: '25 倍＋健康增值 50%', amt: f(S * 37.5) },
    { s: '冠狀動脈繞道手術', items: '手術 45 倍；同時屬重大疾病，之後保費免繳', amt: f(S * 45) },
    { s: '只住院沒開刀', items: '這張只賠手術和處置，住院本身不賠', amt: 'NT$ 0' }
  ]; },
  exclusions: medExcl('第 20 條', '第 20 條').concat([
    ['投保後 30 天內發生的疾病（意外不受限）。', '第 2 條'],
    ['門診牙齒治療、牙科手術、裝假牙、義肢、義眼、眼鏡、助聽器。', '第 11 條'],
    ['不是健保手術項目、也不在處置表上的治療。', '第 10～12 條']
  ]),
  notes: [
    ['收到保單後 10 天內可以撤銷，保費全退。', '第 3 條'],
    ['手術、處置保險金一輩子合計最多基本保額的 1,300 倍，領到上限保單就終止。', '第 19 條'],
    ['不用收據，按倍數定額給付，可以和實支實付醫療險一起領。', '第 10～12 條'],
    ['沒有解約金、不分紅；部分年齡累計保費可能比身故保險金多。', '條款首頁說明'],
    ['手術後 10 天內通知保險公司申請。理賠權利 2 年不申請就失效。', '第 25、28、34 條']
  ],
  unclear: ['基本保額的單位與金額請看保單面頁（費率以每百元基本保額計）。', '特定處置倍數表未列在本頁，請看保單附表三。']
});
