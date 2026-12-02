/* 住院醫療險（玉山人壽，原三商美邦人壽）——依各商品條款整理 */

function medExcl(a, b) {
  return [
    ['被保險人故意行為（包括自殺、自殺未遂）、犯罪、非法吸毒造成的疾病或傷害。', a],
    ['美容手術、整型（為了恢復基本功能的必要整型除外）；外觀看得到的天生畸形。', b],
    ['健康檢查、療養、靜養、戒毒、戒酒、護理或養老等不是直接治療的住院。', b],
    ['一般懷孕、生產（自然產、非必要剖腹產）；但子宮外孕、前置胎盤、醫療上必要的剖腹產等條款列出的情形會賠。', b],
    ['不孕症、人工受孕、非治療目的的避孕或結紮。', b]
  ];
}
function reimbNotes(a) {
  return [
    ['實支實付要附醫療費用收據正本；同一筆費用若已被其他實支實付保險用正本理賠，這張不再賠（其他保險用副本理賠的不在此限）。', a.limit],
    ['不用健保身分就醫，或去沒有健保的醫院，自費部分只算 66%。', a.nhi],
    ['同一種病出院後 14 天內在同一家醫院再住院，算同一次住院（限額合併計算）。', a.again]
  ];
}
function riderMedNotes(a) {
  return [
    RIDER_NOTE,
    ['一年一期，保險公司不能拒絕續保；續保時保費依年齡重新計算。', a.renew],
    ['可以一起保配偶、未滿 23 歲的未婚子女（依保單記載）。', '第 2 條'],
    ['住院或手術後 10 天內通知保險公司，準備診斷書、收據正本與費用明細申請。理賠權利 2 年不申請就失效。', a.claim],
    ['保險金付給被保險人本人。', a.ben]
  ];
}

/* ===== 增保健康自負額住院醫療附約（DBHSR3） ===== */
var DBHSR3_PLAN = { A: [3000, 500, 50000], B: [3000, 1000, 100000], C: [3000, 1500, 150000], D: [3000, 2000, 200000], E: [4000, 3000, 200000] };
PRODUCTS.push({
  id: 'esun-dbhsr3', company: '玉山人壽', companyAlias: '原三商美邦人壽',
  name: '增保健康自負額住院醫療健康保險附約', code: 'DBHSR3', version: '第三版',
  approval: '112/12/28 三品字第00158號函備查；115/09/16 金管保壽字第1150430516號函核准；115/12/01 玉山壽品字第1150000134號函備查',
  source: '玉山人壽官網條款 DBHSR3.pdf', type: '醫療險（附約・實支實付・有自負額）', coverTo: '每年續保', payLabel: '一年一期',
  noSum: true, defaults: { sumWan: 0, payYears: null, year: 1 },
  extra: [{ k: 'plan', label: '投保計劃', type: 'select', options: ['A', 'B', 'C', 'D', 'E'] }],
  oneLine: function (o) {
    var p = o.c.p;
    return '這是有「自負額」的實支實付醫療附約（' + o.c.plan + ' 計劃）：住院雜費要先自己付 ' + o.f(p[2]) + '，超過的部分才賠，每次最多賠 ' + o.f(250000 - p[2]) + '；病房費差額每天先自付 ' + o.f(p[1]) + '。適合搭配一般醫療險，補大額醫療費用。';
  },
  calc: function (inp) { var plan = (inp.x && inp.x.plan) || 'A'; var p = DBHSR3_PLAN[plan]; return { plan: plan, p: p, room: p[0] - p[1], misc: 250000 - p[2], op: 35000 }; },
  benefits: function (o) {
    var c = o.c, f = o.f, p = c.p;
    return [
      { name: '病房費差額', art: '第 9 條', amt: '每天最高 ' + f(c.room),
        when: '用健保身分住院，自己付的病房費差額、伙食費、護理費。', how: '每天的費用先扣自負額 ' + f(p[1]) + '，餘額照實賠，每天最多 ' + f(c.room) + '。同一次住院最多 365 天。', eg: '住單人房每天差額 NT$ 3,000——每天賠 ' + f(Math.min(3000 - p[1], c.room)) + '。' },
      { name: '住院醫療雜費', art: '第 10 條', amt: '每次最高 ' + f(c.misc),
        when: '住院期間健保不給付、要自己付的費用：自費藥、自費材料、救護車，以及住院前後各 2 週同一疾病的門診費。', how: '合計先扣自負額 ' + f(p[2]) + '，餘額照實賠，每次住院最多 ' + f(c.misc) + '。', eg: '開刀自費達文西加材料共 NT$ 30 萬——賠 ' + f(Math.min(300000 - p[2], c.misc)) + '。' },
      { name: '門診手術', art: '第 11 條', amt: '每次最高 ' + f(c.op),
        when: '用健保身分在門診做手術，自己付的費用。', how: '先扣自負額 NT$ 15,000，餘額照實賠，每次最多 ' + f(c.op) + '，每年最多 6 次。', eg: '' }
    ];
  },
  tables: function (o) {
    var f = o.f;
    return [{ h: '各計劃的自負額與最高理賠', head: ['計劃', '病房費（每天自付／最高賠）', '住院雜費（每次自付／最高賠）', '門診手術（每次自付／最高賠）'],
      rows: ['A', 'B', 'C', 'D', 'E'].map(function (k) { var p = DBHSR3_PLAN[k]; return [k + (k === o.c.plan ? '（本保單）' : ''), f(p[1]) + '／' + f(p[0] - p[1]), f(p[2]) + '／' + f(250000 - p[2]), 'NT$ 15,000／NT$ 35,000'] }) }];
  },
  events: function (o) { var c = o.c; return [
    { key: 'med_room5', amt: c.room * 5, note: '已扣每天自負額' },
    { key: 'med_misc', amt: c.misc, note: '已扣自負額 ' + o.f(c.p[2]) },
    { key: 'med_opsurg', amt: c.op, note: '已扣自負額' }
  ]; },
  scenarios: function (o) {
    var c = o.c, f = o.f, p = c.p;
    return [
      { s: '住院 5 天，自費雜費 NT$ 3 萬', items: '雜費低於自負額 ' + f(p[2]) + '，不賠', amt: 30000 > p[2] ? f(30000 - p[2]) : 'NT$ 0' },
      { s: '癌症標靶藥住院，自費 NT$ 40 萬', items: '扣自負額後，最多賠到上限', amt: f(Math.min(400000 - p[2], c.misc)) },
      { s: '門診手術自費 NT$ 2 萬', items: '扣自負額 NT$ 15,000', amt: f(5000) }
    ];
  },
  exclusions: medExcl('第 15 條', '第 15 條').concat([
    ['投保前就有的疾病（條款的「疾病」限生效日後才發生的）。', '第 2 條'],
    ['自負額以內的費用、健保已給付的部分。', '第 14 條']
  ]),
  notes: riderMedNotes({ renew: '第 16 條', claim: '第 23、26 條', ben: '第 25 條' }).concat(reimbNotes({ limit: '第 14 條', nhi: '第 12 條', again: '第 13 條' })),
  unclear: ['最高續保年齡條款未寫明，請洽保險公司確認。', '投保計劃請看保單面頁。']
});

/* ===== 常青住院醫療附約（HSCR7） ===== */
PRODUCTS.push({
  id: 'esun-hscr7', company: '玉山人壽', companyAlias: '原三商美邦人壽',
  name: '常青住院醫療健康保險附約', code: 'HSCR7', version: '第七版',
  approval: '107/05/15 三品字第00044號函備查；115/09/16 金管保壽字第1150430516號函核准；115/12/01 玉山壽品字第1150000134號函備查',
  source: '玉山人壽官網條款 HSCR7.pdf', type: '醫療險（附約・日額型）', coverTo: '每年續保', payLabel: '一年一期',
  sumField: { label: '住院日額（保險金額）', unit: '元', mult: 1 }, defaults: { sumWan: 1000, payYears: null, year: 1 },
  oneLine: function (o) {
    return '這是日額型住院醫療附約：住院每天賠 ' + o.f(o.sum) + '，出院後再按住院天數多賠一倍（等於每天 ' + o.f(o.sum * 2) + '），住加護病房每天再加 ' + o.f(o.sum) + '；開刀依手術倍數表賠日額的 1～80 倍。不用收據，按天數和倍數賠。';
  },
  calc: function () { return {}; },
  benefits: function (o) {
    var f = o.f, S = o.sum;
    return [
      { name: '住院', art: '第 16 條', amt: '每天 ' + f(S), when: '因疾病或意外住院（投保 30 天後發生的疾病，續保不受限）。', how: '住院天數 × 日額，同一次住院最多 365 天。', eg: '' },
      { name: '出院療養', art: '第 18 條', amt: '每天 ' + f(S), when: '住院後已出院。', how: '再按住院天數 × 日額給付一次，同一次住院最多 365 天。', eg: '住院 5 天——住院 ' + f(S * 5) + '＋出院療養 ' + f(S * 5) + '。' },
      { name: '加護病房', art: '第 17 條', amt: '每天加 ' + f(S), when: '醫師診斷必須住加護病房。', how: '加護病房天數 × 日額，加在住院保險金之外。', eg: '' },
      { name: '住院手術', art: '第 19 條', amt: f(S) + '～' + f(S * 80), when: '住院期間開刀（健保手術項目）。', how: '日額 × 手術倍數表的倍數；表上沒有的比照相當手術，最高 80 倍。', eg: '腹腔鏡膽囊切除（20 倍）——賠 ' + f(S * 20) + '。' },
      { name: '門診手術', art: '第 20 條', amt: '日額 × 倍數', when: '在門診做手術。', how: '日額 × 手術倍數；同一天多項只賠最高一項，同病 60 天內同項手術算一次。', eg: '' },
      { name: '特定處置', art: '第 21 條', amt: '日額 × 倍數', when: '住院或門診做條款附表二列的處置，例如心導管放支架、體外震波碎石、大腸鏡息肉切除。', how: '日額 × 處置倍數（1～30 倍）。表上沒有的不賠。', eg: '心導管放支架（20 倍）——賠 ' + f(S * 20) + '。' }
    ];
  },
  tables: function (o) {
    var f = o.f, S = o.sum, rows = [['腹腔鏡闌尾切除', 15], ['腹腔鏡膽囊切除', 20], ['腹壁疝氣修補', 15], ['白內障線狀摘出', 10], ['腰椎椎間盤切除', 20], ['一般全子宮切除', 15], ['腹腔鏡全子宮切除', 25], ['乳癌根除術（單側）', 15], ['一葉肺葉切除', 30], ['全膝關節置換', 25], ['冠狀動脈繞道（一條血管）', 45], ['心導管檢查合併支架置放（特定處置）', 20], ['尿路結石體外震波碎石（特定處置）', 3], ['大腸鏡息肉切除（特定處置）', 2]];
    return [{ h: '常見手術與處置倍數', head: ['手術／處置', '倍數', '賠多少'], rows: rows.map(function (r) { return [r[0], r[1] + ' 倍', f(S * r[1])] }), note: '完整項目以保單所附「手術項目倍數表」「特定處置項目倍數表」為準。' }];
  },
  events: function (o) { var S = o.sum; return [
    { key: 'med_hosp5', amt: S * 10, note: '住院＋出院療養各 5 天' },
    { key: 'med_surg', amt: S * 20, note: '腹腔鏡膽囊切除 20 倍' },
    { key: 'med_stent', amt: S * 20, note: '特定處置 20 倍' }
  ]; },
  scenarios: function (o) {
    var f = o.f, S = o.sum;
    return [
      { s: '肺炎住院 5 天', items: '住院 5 天＋出院療養 5 天', amt: f(S * 10) },
      { s: '住院 5 天並做腹腔鏡膽囊切除', items: '住院＋出院療養 ' + f(S * 10) + '＋手術 20 倍', amt: f(S * 30) },
      { s: '心肌梗塞住院 7 天（加護病房 3 天）並放支架', items: '住院＋出院療養 14 倍＋加護病房 3 倍＋支架 20 倍', amt: f(S * 37) },
      { s: '投保第 20 天因疾病住院', items: '投保 30 天內發生的疾病不賠（意外不受限）', amt: 'NT$ 0' }
    ];
  },
  exclusions: medExcl('第 24 條', '第 24 條').concat([
    ['投保後 30 天內發生的疾病（意外、續保不受此限）。', '第 2 條'],
    ['停效期間發生的疾病或傷害。', '第 8 條'],
    ['門診裝假牙、義肢、義眼、眼鏡、助聽器。', '第 20 條']
  ]),
  notes: [
    RIDER_NOTE,
    ['一年一期，保險公司不能拒絕續保；續保時保費依年齡重新計算。', '第 5 條'],
    ['可以一起保配偶（75 歲前）、未滿 23 歲的未婚子女（依保單記載）。', '第 2 條'],
    ['不用收據正本，按住院天數、手術倍數定額給付，可以和實支實付醫療險一起領。', '第 16～21 條'],
    ['同一種病出院後 14 天內在同一家醫院再住院，算同一次住院。', '第 22 條'],
    ['住院或手術後 10 天內通知保險公司，準備診斷書（寫明住出院日期、手術名稱）申請。理賠權利 2 年不申請就失效。', '第 14、23、29 條']
  ],
  unclear: ['最高續保年齡條款未寫明（費率表列到 74 歲），請洽保險公司確認。']
});

/* ===== 珍愛醫靠住院醫療（IHIA2 / IHIB2） ===== */
var IHI_D = { A: 1000, B: 2000, C: 3000 }, IHI_M = { A: 100000, B: 200000, C: 300000 };
function ihiProduct(code, typ, age, approval) {
  return {
    id: 'esun-' + code.toLowerCase(), company: '玉山人壽', companyAlias: '原三商美邦人壽',
    name: '珍愛醫靠住院醫療健康保險（' + typ + ' 型）', code: code, version: '第二版', approval: approval,
    source: '玉山人壽官網條款 ' + code + '.pdf', type: '醫療險（終身）', coverTo: '105 歲', payLabel: '依保單',
    noSum: true, defaults: { sumWan: 0, payYears: null, year: 1 },
    endAge: 105,
    extra: [{ k: 'plan', label: '投保計劃', type: 'select', options: ['A', 'B', 'C'] }],
    needsPremium: '身故、祝壽保險金以「已繳保費總和 × 1.02」減去已領醫療保險金計算，需要填年繳保費。',
    oneLine: function (o) {
      var c = o.c;
      var now = !c.known ? '' : c.late ? '被保險人 ' + c.age + ' 歲，目前適用「實支實付或日額二選一」。' : '被保險人 ' + c.age + ' 歲，目前適用日額型給付，' + age + ' 歲後會轉成實支實付。';
      return now + '這是終身醫療險（' + c.plan + ' 計劃）：' + age + ' 歲前是日額型，住院每天賠 ' + o.f(c.D * 2) + '、開刀每次 ' + o.f(c.D * 5) + '；' + age + ' 歲後改成實支實付（雜費每次最高 ' + o.f(c.M) + '）或日額 ' + o.f(c.D) + ' 二選一。醫療給付一輩子最多 ' + o.f(c.D * 3600) + '。沒有解約金。';
    },
    calc: function (inp) {
      var x = inp.x || {}, plan = x.plan || 'A', D = IHI_D[plan], P = inp.premium, y = inp.year, n = inp.payYears;
      var known = inp.age != null;
      return { plan: plan, D: D, M: IHI_M[plan], known: known, late: known && inp.age >= age, age: inp.age, death: P ? Math.min(y, n || y) * P * 1.02 : null };
    },
    benefits: function (o) {
      var c = o.c, f = o.f, D = c.D, b = [];
      b.push({ name: age + ' 歲前：住院', art: '第 12、14 條', amt: '每天 ' + f(D * 2), when: '因疾病或意外住院（投保 30 天後發生的疾病）。', how: '住院醫療保險金＋住院關懷保險金，各為住院天數 × 日額 ' + f(D) + '。同一次住院最多 365 天。', eg: '住院 5 天——領 ' + f(D * 10) + '。' });
      b.push({ name: age + ' 歲前：加護病房、燒燙傷中心', art: '第 13 條', amt: '每天加 ' + f(D * 2), when: '醫師診斷必須住加護病房或燒燙傷中心。', how: '天數 × 日額 2 倍，加在住院保險金之外，同一次住院最多 30 天。', eg: '' });
      b.push({ name: age + ' 歲前：手術、特定處置', art: '第 15～18 條', amt: '住院 ' + f(D * 5) + '／門診 ' + f(D), when: '健保手術項目，或條款附表二的特定處置。', how: '住院中開刀或處置：日額 × 5；門診開刀或處置：日額 × 1。同一位置多項只賠一次。', eg: '' });
      b.push({ name: age + ' 歲後：實支實付或日額', art: '第 19～23 條', amt: '雜費最高 ' + f(c.M), when: '用健保身分住院或門診手術。', how: '住院時二選一：①實支實付——病房費差額每天最高 ' + f(D) + '＋住院雜費每次最高 ' + f(c.M) + '；②日額——每天 ' + f(D) + '。門診手術、門診特定處置自費部分每次最高 NT$ 20,000。', eg: '' });
      if (c.known) b.forEach(function (x, i) {
        var pre = i < 3;
        if (c.late) { x.state = pre ? 'past' : 'now'; if (pre) x.stateText = '已過 ' + age + ' 歲，不適用'; }
        else { x.state = pre ? 'now' : 'later'; if (!pre) x.stateText = age + ' 歲後才適用'; }
      });
      if (c.known && c.late) b = b.slice(3).concat(b.slice(0, 3));   // 目前適用的放前面
      b.push({ name: '身故／活到 105 歲', art: '第 27、28 條', amt: c.death == null ? '依保費計算' : '約 ' + f(c.death) + ' 減已領醫療金',
        when: '被保險人過世，或活到 105 歲。', how: '已繳保費總和 × 1.02，減去已領的醫療保險金（最低為 0）。未滿 15 歲過世退還保費加利息。', eg: '' });
      return b;
    },
    events: function (o) {
      var c = o.c, D = c.D;
      if (c.late) return [
        { key: 'med_room5', amt: D * 5, note: age + ' 歲後實支實付（或日額二選一）' },
        { key: 'med_misc', amt: c.M, note: age + ' 歲後' },
        { key: 'med_opsurg', amt: 20000, note: '實支實付' }
      ];
      return [
        { key: 'med_hosp5', amt: D * 10, note: '住院＋關懷各 5 天' },
        { key: 'med_surg', amt: D * 5, note: '住院手術 5 倍' },
        { key: 'med_stent', amt: D * 5, note: '住院特定處置 5 倍' },
        { key: 'med_opsurg', amt: D, note: '門診手術 1 倍' },
        { key: 'death', amt: c.death, min: false, note: '減已領醫療金' }
      ];
    },
    scenarios: function (o) {
      var c = o.c, f = o.f, D = c.D;
      return [
        { s: age + ' 歲前，肺炎住院 5 天', items: '住院＋住院關懷各 5 天', amt: f(D * 10) },
        { s: age + ' 歲前，住院 5 天並開刀', items: '住院＋關懷 ' + f(D * 10) + '＋住院手術 5 倍', amt: f(D * 15) },
        { s: age + ' 歲前，加護病房 3 天＋一般病房 4 天', items: '住院＋關懷 7 天（14 倍）＋加護病房 3 天（6 倍）', amt: f(D * 20) },
        { s: age + ' 歲後，住院自費雜費 NT$ 15 萬', items: '實支實付，最多到雜費限額', amt: f(Math.min(150000, c.M)) },
        { s: '醫療金累計領到 ' + f(D * 3600), items: '達終身上限，保單終止', amt: '保單結束' }
      ];
    },
    exclusions: medExcl('第 29 條', '第 29 條').concat([
      ['投保後 30 天內發生的疾病（意外不受限）。', '第 2 條'],
      ['停效期間發生的疾病或傷害。', '第 8 條'],
      ['身故不賠的情形：要保人故意致死、投保或復效 2 年內自殺、犯罪處死。', '第 29 條']
    ]),
    notes: [
      ['收到保單後 10 天內可以撤銷，保費全退。', '第 3 條'],
      ['同一次住院如果是在 ' + age + ' 歲前入院，整次住院都按 ' + age + ' 歲前的方式賠。', '第 26 條'],
      ['醫療保險金一輩子合計最多為日額的 3,600 倍（A／B／C 計劃分別是 NT$ 360 萬／720 萬／1,080 萬），領到上限保單就終止。', '第 11、26 條'],
      ['不用健保身分就醫時，' + age + ' 歲後的實支實付只算自費的 66%。', '第 24 條'],
      ['同一種病出院後 14 天內在同一家醫院再住院，算同一次住院。', '第 25 條'],
      ['可以降低投保計劃（減少保障、保費），已領的累計金額會等比例縮小。', '第 40 條'],
      ['沒有解約金、不分紅；部分年齡累計保費可能比身故保險金多。', '條款首頁說明'],
      ['住院或手術後 10 天內通知保險公司申請。理賠權利 2 年不申請就失效。', '第 31、36、43 條']
    ],
    unclear: ['身故、祝壽保險金用「表定年繳保費」計算，繳費年期請看保單面頁。']
  };
}
PRODUCTS.push(ihiProduct('IHIA2', 'A', 75, '114/06/04 三品字第1140000106號函備查；115/09/16 金管保壽字第1150430516號函核准；115/12/01 玉山壽品字第1150000134號函備查'));
PRODUCTS.push(ihiProduct('IHIB2', 'B', 81, '114/06/04 三品字第1140000107號函備查；115/09/16 金管保壽字第1150430516號函核准；115/12/01 玉山壽品字第1150000134號函備查'));

/* ===== 新保健康住院醫療附約（NBHSR1） ===== */
var NBH_PLAN = { A: [500, 50000, 375000], B: [1000, 100000, 500000], C: [1500, 150000, 625000], D: [2000, 200000, 750000], E: [3000, 200000, 1000000] };
PRODUCTS.push({
  id: 'esun-nbhsr1', company: '玉山人壽', companyAlias: '原三商美邦人壽',
  name: '新保健康住院醫療健康保險附約', code: 'NBHSR1', version: '第一版',
  approval: '113/09/12 三品字第00094號函備查；115/09/16 金管保壽字第1150430516號函核准；115/12/01 玉山壽品字第1150000134號函備查',
  source: '玉山人壽官網條款 NBHSR1.pdf', type: '醫療險（附約・實支實付）', coverTo: '每年續保', payLabel: '一年一期',
  noSum: true, defaults: { sumWan: 0, payYears: null, year: 1 },
  extra: [{ k: 'plan', label: '投保計劃', type: 'select', options: ['A', 'B', 'C', 'D', 'E'] }],
  oneLine: function (o) {
    var p = o.c.p;
    return '這是實支實付醫療附約（' + o.c.plan + ' 計劃）：住院雜費每次最高 ' + o.f(p[1]) + '、病房費差額每天最高 ' + o.f(p[0]) + '（住加護病房都提高 2 倍）；不想用收據的話，可以改領住院日額每天 ' + o.f(p[0]) + '。每年最多賠 ' + o.f(p[2]) + '。';
  },
  calc: function (inp) { var plan = (inp.x && inp.x.plan) || 'A'; return { plan: plan, p: NBH_PLAN[plan] }; },
  benefits: function (o) {
    var p = o.c.p, f = o.f;
    return [
      { name: '病房費差額', art: '第 9 條', amt: '每天最高 ' + f(p[0]), when: '用健保身分住院，自己付的病房費差額、伙食費、護理費。', how: '照實賠，每天最多 ' + f(p[0]) + '；住加護病房、燒燙傷病房的天數限額提高 2 倍（最多 30 天）。', eg: '' },
      { name: '住院醫療雜費', art: '第 10 條', amt: '每次最高 ' + f(p[1]), when: '住院期間健保不給付的自費藥、材料、救護車，以及住院前後各 2 週同一疾病的門診費。', how: '照實賠，每次住院最多 ' + f(p[1]) + '；有住加護病房時限額提高 2 倍（' + f(p[1] * 2) + '）。', eg: '開刀自費材料 NT$ 8 萬——賠 ' + f(Math.min(80000, p[1])) + '。' },
      { name: '住院日額（二選一）', art: '第 13 條', amt: '每天 ' + f(p[0]), when: '用健保身分住院，不想用收據申請時。', how: '住院天數 × 日額。選了日額，同一次住院就不能再領病房費和雜費。', eg: '' },
      { name: '門診手術、門診特定處置', art: '第 11、12 條', amt: '每次最高 NT$ 15,000', when: '門診做手術，或條款附表二列的處置（例如創傷縫合、雷射、內視鏡止血）。', how: '實支實付每次最高 NT$ 15,000，或定額 NT$ 1,500，二選一；兩項合計每年最多 10 次。', eg: '' }
    ];
  },
  tables: function (o) {
    var f = o.f;
    return [{ h: '各計劃的最高理賠', head: ['計劃', '病房費（每天）', '住院雜費（每次）', '住院日額', '每年總上限'],
      rows: ['A', 'B', 'C', 'D', 'E'].map(function (k) { var p = NBH_PLAN[k]; return [k + (k === o.c.plan ? '（本保單）' : ''), f(p[0]), f(p[1]), f(p[0]), f(p[2])] }) }];
  },
  events: function (o) { var p = o.c.p; return [
    { key: 'med_room5', amt: p[0] * 5, note: '或改領日額' },
    { key: 'med_misc', amt: p[1], note: '加護病房時 2 倍' },
    { key: 'med_opsurg', amt: 15000, note: '實支實付' }
  ]; },
  scenarios: function (o) {
    var p = o.c.p, f = o.f;
    return [
      { s: '住院 5 天，雙人房差額每天 NT$ 2,000，自費雜費 NT$ 6 萬', items: '病房費 5 天＋雜費（各依限額）', amt: f(Math.min(2000, p[0]) * 5 + Math.min(60000, p[1])) },
      { s: '同上，但改領住院日額', items: '5 天 × 日額，不能再領病房費和雜費', amt: f(p[0] * 5) },
      { s: '住加護病房，自費雜費 NT$ 30 萬', items: '雜費限額提高 2 倍', amt: f(Math.min(300000, p[1] * 2)) },
      { s: '門診切除腫瘤，自費 NT$ 1 萬', items: '門診手術實支實付', amt: f(10000) }
    ];
  },
  exclusions: medExcl('第 17 條', '第 17 條').concat([
    ['投保前就有的疾病（條款的「疾病」限生效日後才發生的）。', '第 2 條'],
    ['健保已給付的部分。', '第 16 條']
  ]),
  notes: riderMedNotes({ renew: '第 18 條', claim: '第 25、28 條', ben: '第 27 條' }).concat(reimbNotes({ limit: '第 16 條', nhi: '第 14 條', again: '第 15 條' })).concat([
    ['每個保單年度各項保險金合計有總上限（依計劃 NT$ 37.5 萬～100 萬）。', '第 16 條']
  ]),
  unclear: ['最高續保年齡條款未寫明，請洽保險公司確認。', '投保計劃請看保單面頁。']
});
