/* 防癌險（玉山人壽，原三商美邦人壽）——依各商品條款整理 */

/* ===== 增安康防癌終身（ZAC1） ===== */
PRODUCTS.push({
  id: 'esun-zac1', endAge: 105, company: '玉山人壽', companyAlias: '原三商美邦人壽',
  name: '增安康防癌終身健康保險', code: 'ZAC1', version: '第一版',
  approval: '114/12/04 三品字第1140000182號函備查；115/09/16 金管保壽字第1150430516號函核准；115/12/01 玉山壽品字第1150000134號函備查',
  source: '玉山人壽官網條款 ZAC1.pdf', type: '防癌險（終身）', coverTo: '105 歲', payLabel: '依保單',
  defaults: { sumWan: 100, payYears: null, year: 1 },
  needsPremium: '第 1 年就確診重度癌症時，賠的是「一年的保費」，需要填年繳保費才能算出金額。',
  oneLine: function (o) {
    return '這是一張保障到 105 歲的防癌險：確診癌症依嚴重程度賠一筆錢，第 2 年起確診重度癌症賠 ' + o.f(o.sum) + '、之後保費免繳；重度癌症持續治療時，每年還能再領 ' + o.f(o.sum) + '，最多 20 年。沒有身故給付，也沒有解約金。';
  },
  calc: function (inp) {
    var S = inp.sum, P = inp.premium, y = inp.year;
    return { early: S * 0.1, mild: S * 0.2, severe: y === 1 ? (P || null) : S, yearly: S, y1: y === 1 };
  },
  benefits: function (o) {
    var c = o.c, f = o.f;
    return [
      { name: '初期癌症', art: '第 15 條', amt: f(c.early), when: CANCER_WHEN.early, how: '保額的 10%，只賠一次。賠完保單繼續有效。', eg: '健檢發現原位癌——先領這一筆，保單繼續有效。' },
      { name: '輕度癌症', art: '第 16 條', amt: f(c.mild), when: CANCER_WHEN.mild, how: '保額的 20%，只賠一次。賠完保單繼續有效。', eg: '確診第一期大腸直腸癌——領這一筆，保單繼續有效。' },
      { name: '重度癌症', art: '第 17 條', amt: c.severe == null ? '一年保費' : f(c.severe), when: CANCER_WHEN.severe,
        how: '第 1 年：賠一年的保費並退還未到期保費，保單結束。第 2 年起：賠保額，保單繼續有效。只賠一次。', eg: '第 3 年確診第二期乳癌——領 ' + f(o.sum) + '，保單還在。' },
      { name: '重度癌症後免繳保費', art: '第 18 條', amt: '保費免繳',
        when: '繳費期間的第 2 年起確診重度癌症。', how: '確診隔天起，這張保單（不含附約）的保費都不用再繳，已繳但還沒用到的保費會退還。', eg: '' },
      { name: '罹癌補助（每年）', art: '第 20 條', amt: c.y1 ? '第 1 年確診不賠' : '每年 ' + f(c.yearly),
        when: '第 2 年起確診重度癌症後，每到確診日的週年還活著，而且過去一年內醫師仍診斷有重度癌症。',
        how: '每年賠一次保額，從確診日起最多 20 年（或到 105 歲，較早者為準），期滿保單結束。', eg: '確診後持續治療 3 年——第 1、2、3 個週年各領 ' + f(c.yearly) + '。' }
    ];
  },
  events: function (o) {
    var c = o.c;
    return [
      { key: 'cancer_early', amt: c.early, note: '保單繼續有效' },
      { key: 'cancer_mild', amt: c.mild, note: '保單繼續有效' },
      { key: 'cancer_severe', amt: c.severe, note: c.y1 ? '第 1 年賠一年保費，保單結束' : '之後保費免繳' },
      { key: 'cancer_yearly', amt: c.y1 ? 0 : c.yearly, note: c.y1 ? '第 1 年確診不賠' : '最多 20 年' }
    ];
  },
  scenarios: function (o) {
    var c = o.c, f = o.f, S = o.sum;
    return [
      { s: '投保後 90 天內確診癌症', items: '不賠；保單視為從來沒有生效，退還已繳保費', amt: '退還保費' },
      { s: '確診第一期乳癌（輕度）', items: '輕度癌症保險金；保單繼續有效', amt: f(c.mild) },
      { s: '第 1 年確診重度癌症', items: '一年的保費＋退還未到期保費；保單結束，沒有罹癌補助', amt: o.premium ? f(o.premium) : '一年保費' },
      { s: '第 3 年確診重度癌症，之後治療 3 年', items: '重度癌症 ' + f(S) + '＋罹癌補助 3 年 × ' + f(S) + '，保費免繳', amt: f(S * 4) },
      { s: '先確診原位癌，之後又確診重度癌症', items: '先領初期 ' + f(c.early) + '，之後再領重度（條款未寫要扣除）', amt: '分兩次領' }
    ];
  },
  exclusions: [
    ['投保後 90 天內確診癌症：保單無效，退還已繳保費。', '第 11 條'],
    ['投保前或停效期間就診斷過癌症：不算「第一次罹患」，不賠。', '第 2 條'],
    ['停效期間罹患的癌症，復效後也不賠。', '第 8 條'],
    ['第 1 年確診重度癌症：沒有罹癌補助。', '條款首頁說明、第 20 條'],
    ['領過重度癌症保險金後，就不再賠初期、輕度癌症。', '第 15、16、17 條'],
    ['沒有身故給付，也沒有住院、手術、化療的給付。', '第 6 條']
  ],
  notes: cancerNotes({ revoke: '第 5 條', grace: '第 7 條', reinstate: '第 8 條', disclose: '第 9 條', claim: '第 13、19 條', ben: '第 14 條' }, [
    ['開始免繳保費後，付保費的人（要保人）要經被保險人同意，才能解約或減少保額。', '第 10、23 條'],
    ['這張保單沒有解約金，中途解約拿不回保費。', '條款首頁說明'],
    ['被保險人過世時保單結束，只退還還沒用到的保費。', '第 10 條']
  ]),
  unclear: [
    '罹癌補助要求「過去一年內再次診斷確定罹患重度癌症」，哪些治療或追蹤紀錄算數，條款只寫「足以證明仍持續患有重度癌症之證明文件」，請洽保險公司確認。',
    '先領過初期或輕度癌症保險金後，再罹患重度癌症時，條款沒有寫要扣除先前已領的金額，實際以保險公司核定為準。',
    '繳費年期條款未寫，請看保單面頁。'
  ]
});

/* ===== 祥安康防癌定期（YAC2） ===== */
PRODUCTS.push({
  id: 'esun-yac2', endAge: 85, company: '玉山人壽', companyAlias: '原三商美邦人壽',
  name: '祥安康防癌定期健康保險', code: 'YAC2', version: '第二版',
  approval: '112/06/30 三品字第00106號函備查；115/09/16 金管保壽字第1150430516號函核准；115/12/01 玉山壽品字第1150000134號函備查',
  source: '玉山人壽官網條款 YAC2.pdf', type: '防癌險（定期）', coverTo: '85 歲', payLabel: '依保單',
  defaults: { sumWan: 100, payYears: null, year: 1 },
  needsPremium: '前 2 年確診重度癌症時，賠的是「已繳保費總和」，需要填年繳保費才能算出金額。',
  oneLine: function (o) {
    return '這是一張保障到 85 歲的防癌險：第 3 年起確診重度癌症賠 ' + o.f(o.sum) + '；如果是肺、肝、胃、胰臟等 8 種特定癌症，再多賠保額的 40%～60%。前 2 年保障比較少，賠完保單結束，沒有解約金。';
  },
  calc: function (inp) {
    var S = inp.sum, P = inp.premium, y = inp.year;
    var spec = y < 3 ? 0 : y <= 10 ? 0.4 : y <= 20 ? 0.5 : 0.6;
    var severe = y <= 2 ? (P ? y * P : null) : S;
    return { early: y >= 3 ? S * 0.1 : 0, severe: severe, spec: S * spec, early2: y < 3 };
  },
  benefits: function (o) {
    var c = o.c, f = o.f;
    return [
      { name: '初期或輕度癌症', art: '第 10 條', amt: c.early2 ? '前 2 年不賠' : f(c.early),
        when: CANCER_WHEN.early.replace('。', '') + '；或' + CANCER_WHEN.mild, how: '第 3 年起才賠，保額的 10%，只賠一次。賠完保單繼續有效。', eg: '第 5 年確診第一期乳癌——領保額的 10%。' },
      { name: '重度癌症', art: '第 11 條', amt: c.severe == null ? '已繳保費總和' : f(c.severe), when: CANCER_WHEN.severe,
        how: '第 1～2 年：賠已繳保費總和。第 3 年起：賠保額。之前領過初期／輕度癌症保險金的話要扣掉。賠完保單結束。', eg: '' },
      { name: '特定癌症（加賠）', art: '第 12 條', amt: c.early2 ? '前 2 年不賠' : '加賠 ' + f(c.spec),
        when: '第 3 年起確診鼻咽癌、食道癌、胃癌、肝癌、胰臟癌、氣管癌、肺癌、子宮頸癌（不含初期、輕度）。',
        how: '在重度癌症保險金之外另外加賠：第 3～10 年保額的 40%、第 11～20 年 50%、第 21 年起 60%。', eg: '第 5 年確診第二期肺癌——重度 ' + f(o.sum) + '＋加賠 ' + f(o.sum * 0.4) + '。' }
    ];
  },
  events: function (o) {
    var c = o.c;
    return [
      { key: 'cancer_early', amt: c.early, note: c.early2 ? '前 2 年不賠' : '初期／輕度合計一次' },
      { key: 'cancer_mild', amt: c.early, note: c.early2 ? '前 2 年不賠' : '初期／輕度合計一次' },
      { key: 'cancer_severe', amt: c.severe, note: '賠完保單結束' },
      { key: 'cancer_specific', amt: c.severe == null ? null : c.severe + c.spec, note: c.early2 ? '前 2 年沒有加賠' : '含特定癌症加賠' }
    ];
  },
  scenarios: function (o) {
    var f = o.f, S = o.sum;
    return [
      { s: '第 2 年確診原位癌', items: '前 2 年初期／輕度癌症不賠', amt: 'NT$ 0' },
      { s: '第 5 年確診第一期乳癌（輕度）', items: '初期或輕度癌症保險金；保單繼續有效', amt: f(S * 0.1) },
      { s: '第 5 年確診第三期大腸癌（重度）', items: '重度癌症保險金；保單結束', amt: f(S) },
      { s: '第 5 年確診第二期肺癌（特定癌症）', items: '重度 ' + f(S) + '＋特定癌症加賠 40%；保單結束', amt: f(S * 1.4) },
      { s: '第 5 年先領輕度 10%，之後確診重度癌症', items: '重度保險金要扣掉已領的輕度保險金', amt: f(S * 0.9) }
    ];
  },
  exclusions: [
    ['投保後 90 天內確診癌症：保單無效，退還已繳保費。', '第 15 條'],
    ['前 2 年確診初期或輕度癌症：不賠。', '第 10 條'],
    ['投保前或停效期間就診斷過癌症：不算「第一次罹患」，不賠。', '第 2 條'],
    ['停效期間發生的癌症，復效後也不賠。', '第 7 條'],
    ['沒有身故給付，也沒有住院、手術、化療的給付。', '第 9 條']
  ],
  notes: cancerNotes({ revoke: '第 5 條', grace: '第 6 條', reinstate: '第 7 條', disclose: '第 8 條', claim: '第 18、20 條', ben: '第 19 條' }, [
    ['保障到 85 歲的保單週年日為止。', '第 14 條'],
    ['這張保單沒有解約金，中途解約只退還還沒用到的保費。', '條款首頁說明、第 14 條']
  ]),
  unclear: [
    '「已繳保費總和」以表定年繳保費計算；有加費或折扣時金額可能不同，請洽保險公司確認。',
    '繳費年期條款未寫，請看保單面頁。'
  ]
});

/* ===== Go 安康防癌定期附約（GOACR6） ===== */
PRODUCTS.push({
  id: 'esun-goacr6', company: '玉山人壽', companyAlias: '原三商美邦人壽',
  name: 'Go 安康防癌定期健康保險附約', code: 'GOACR6', version: '第六版',
  approval: '109/01/20 三品字第00029號函備查；115/09/16 金管保壽字第1150430516號函核准；115/12/01 玉山壽品字第1150000134號函備查',
  source: '玉山人壽官網條款 GOACR6.pdf', type: '防癌險（附約・10 年期）', coverTo: '每 10 年續保，最晚 75 歲續保', payLabel: '10 年一期',
  defaults: { sumWan: 100, payYears: null, year: 1 },
  needsPremium: '10 年期滿沒有理賠時的「無理賠回饋」會用到年繳保費。',
  oneLine: function (o) {
    return '這是附加在主約上的 10 年期防癌險，保證可以續保：確診重度癌症第 3 年起賠 ' + o.f(o.sum) + '（續保後一開始就賠全額）；10 年都沒有理賠，可以領回一筆無理賠回饋。';
  },
  calc: function (inp) {
    var S = inp.sum, P = inp.premium, y = inp.year;
    return { early: S * 0.1, mild: S * 0.2, severe: y === 1 ? S * 0.2 : y === 2 ? S * 0.4 : S, refund: P ? P * 10 * 0.1 : null };
  },
  benefits: function (o) {
    var c = o.c, f = o.f;
    return [
      { name: '初期癌症', art: '第 12 條', amt: f(c.early), when: CANCER_WHEN.early, how: '保額的 10%，只賠一次（續保前領過就不再賠）。賠完附約繼續有效。', eg: '' },
      { name: '輕度癌症', art: '第 13 條', amt: f(c.mild), when: CANCER_WHEN.mild, how: '保額的 20%，只賠一次（續保前領過就不再賠）。賠完附約繼續有效。', eg: '' },
      { name: '重度癌症', art: '第 14 條', amt: f(c.severe), when: CANCER_WHEN.severe,
        how: '第 1 年保額的 20%、第 2 年 40%、第 3 年起（或續保後）賠保額。確診時附約就結束，不退還未到期保費。', eg: '第 4 年確診第三期胃癌——領 ' + f(o.sum) + '。' },
      { name: '無理賠回饋', art: '第 15 條', amt: c.refund == null ? '約一年保費' : f(c.refund),
        when: '10 年期滿時還活著，而且這 10 年都沒有癌症理賠。', how: '已繳保費總和（最多算 10 年）的 10%，大約等於一年的保費。續保後每 10 年一樣。', eg: '' }
    ];
  },
  events: function (o) {
    var c = o.c;
    return [
      { key: 'cancer_early', amt: c.early, note: '附約繼續有效' },
      { key: 'cancer_mild', amt: c.mild, note: '附約繼續有效' },
      { key: 'cancer_severe', amt: c.severe, note: '附約結束' }
    ];
  },
  scenarios: function (o) {
    var c = o.c, f = o.f, S = o.sum;
    return [
      { s: '投保後 90 天內確診癌症', items: '不賠；附約視為從來沒有生效，退還已繳保費（續保不受此限）', amt: '退還保費' },
      { s: '第 1 年確診重度癌症', items: '保額的 20%；附約結束', amt: f(S * 0.2) },
      { s: '第 3 年起確診重度癌症', items: '保額的 100%；附約結束', amt: f(S) },
      { s: '10 年都沒有理賠', items: '無理賠回饋', amt: c.refund == null ? '約一年保費' : f(c.refund) }
    ];
  },
  exclusions: [
    ['投保後 90 天內確診癌症：附約無效，退還已繳保費（續保時不受 90 天限制）。', '第 18 條'],
    ['投保前就診斷過癌症：不算「第一次罹患」，不賠。', '第 2 條'],
    ['停效期間發生的癌症，復效後也不賠。', '第 8 條'],
    ['沒有身故給付，也沒有住院、手術、化療的給付。', '第 11 條']
  ],
  notes: cancerNotes({ revoke: '第 3 條', grace: '第 6 條', reinstate: '第 8 條', disclose: '第 10 條', claim: '第 21、23 條', ben: '第 22 條' }, [
    RIDER_NOTE,
    ['每 10 年續保一次，保險公司不能拒絕；續保時保費會依年齡重新計算。最晚 75 歲續保。', '第 9 條'],
    ['這張附約沒有解約金。', '條款首頁說明']
  ]),
  unclear: ['續保後的保費會依當時年齡與費率調整，金額請洽保險公司。']
});

/* ===== Go 福康一年定期防癌附約（GOFCR5） ===== */
PRODUCTS.push({
  id: 'esun-gofcr5', endAge: 85, company: '玉山人壽', companyAlias: '原三商美邦人壽',
  name: 'Go 福康一年定期防癌健康保險附約', code: 'GOFCR5', version: '第五版',
  approval: '109/01/20 三品字第00028號函備查；115/09/16 金管保壽字第1150430516號函核准；115/12/01 玉山壽品字第1150000134號函備查',
  source: '玉山人壽官網條款 GOFCR5.pdf', type: '防癌險（附約・一年期）', coverTo: '85 歲（每年續保）', payLabel: '一年一期',
  defaults: { sumWan: 100, payYears: null, year: 1 },
  oneLine: function (o) {
    return '這是附加在主約上的一年期防癌險，每年續保、保險公司不能拒絕：確診重度癌症一開始就賠 ' + o.f(o.sum) + '，初期、輕度另外賠 10%、20%。保費每年依年齡調整。';
  },
  calc: function (inp) { var S = inp.sum; return { early: S * 0.1, mild: S * 0.2, severe: S }; },
  benefits: function (o) {
    var c = o.c, f = o.f;
    return [
      { name: '初期癌症', art: '第 10 條', amt: f(c.early), when: CANCER_WHEN.early, how: '保額的 10%，只賠一次（續保前領過就不再賠）。賠完附約繼續有效。', eg: '' },
      { name: '輕度癌症', art: '第 11 條', amt: f(c.mild), when: CANCER_WHEN.mild, how: '保額的 20%，只賠一次（續保前領過就不再賠）。賠完附約繼續有效。', eg: '' },
      { name: '重度癌症', art: '第 12 條', amt: f(c.severe), when: CANCER_WHEN.severe, how: '賠保額，沒有前幾年打折。確診時附約就結束，不退還未到期保費。', eg: '投保第 1 年過了等待期後確診肺癌——領 ' + f(o.sum) + '。' }
    ];
  },
  events: function (o) {
    var c = o.c;
    return [
      { key: 'cancer_early', amt: c.early, note: '附約繼續有效' },
      { key: 'cancer_mild', amt: c.mild, note: '附約繼續有效' },
      { key: 'cancer_severe', amt: c.severe, note: '附約結束' }
    ];
  },
  scenarios: function (o) {
    var c = o.c, f = o.f;
    return [
      { s: '投保後 90 天內確診癌症', items: '不賠；附約視為從來沒有生效，退還已繳保費（續保不受此限）', amt: '退還保費' },
      { s: '確診原位癌（初期）', items: '初期癌症保險金；附約繼續有效', amt: f(c.early) },
      { s: '確診重度癌症', items: '重度癌症保險金；附約結束', amt: f(c.severe) },
      { s: '先確診原位癌，之後又確診重度癌症', items: '先領初期 ' + f(c.early) + '，之後再領重度（條款未寫要扣除）', amt: '分兩次領' }
    ];
  },
  exclusions: [
    ['投保後 90 天內確診癌症：附約無效，退還已繳保費（續保時不受 90 天限制）。', '第 17 條'],
    ['投保前就診斷過癌症：不算「第一次罹患」，不賠。', '第 2 條'],
    ['停效期間發生的癌症，復效後也不賠。', '第 7 條'],
    ['沒有身故給付，也沒有住院、手術、化療的給付。', '第 9 條']
  ],
  notes: cancerNotes({ revoke: '第 5 條', grace: '第 6 條', reinstate: '第 7 條', disclose: '第 8 條', claim: '第 22、24 條', ben: '第 23 條' }, [
    RIDER_NOTE,
    ['每年續保，保險公司不能拒絕；續保時保費依年齡重新計算。最晚 84 歲續保，85 歲保單週年日結束。', '第 15、16 條']
  ]),
  unclear: ['先領過初期或輕度癌症保險金後，再罹患重度癌症時，條款沒有寫要扣除先前已領的金額，實際以保險公司核定為準。']
});

/* ===== Go 健康一年定期防癌附約（GOMACR2） ===== */
PRODUCTS.push({
  id: 'esun-gomacr2', endAge: 85, company: '玉山人壽', companyAlias: '原三商美邦人壽',
  name: 'Go 健康一年定期防癌健康保險附約', code: 'GOMACR2', version: '第二版',
  approval: '113/08/08 三品字第00097號函備查；115/09/16 金管保壽字第1150430516號函核准；115/12/01 玉山壽品字第1150000134號函備查',
  source: '玉山人壽官網條款 GOMACR2.pdf', type: '防癌險（附約・一年期）', coverTo: '85 歲（每年續保）', payLabel: '一年一期',
  defaults: { sumWan: 100, payYears: null, year: 1 },
  oneLine: function (o) {
    return '這是附加在主約上的一年期防癌險：確診重度癌症一開始就賠 ' + o.f(o.sum) + '；之後如果還在治療，每年再領 ' + o.f(o.sum) + '，最多 20 年（附約結束後照樣領）。保費每年依年齡調整。';
  },
  calc: function (inp) { var S = inp.sum; return { early: S * 0.1, mild: S * 0.2, severe: S, yearly: S }; },
  benefits: function (o) {
    var c = o.c, f = o.f;
    return [
      { name: '初期癌症', art: '第 12 條', amt: f(c.early), when: CANCER_WHEN.early, how: '保額的 10%，終身只賠一次。賠完附約繼續有效。', eg: '' },
      { name: '輕度癌症', art: '第 13 條', amt: f(c.mild), when: CANCER_WHEN.mild, how: '保額的 20%，終身只賠一次。賠完附約繼續有效。', eg: '' },
      { name: '重度癌症', art: '第 14 條', amt: f(c.severe), when: CANCER_WHEN.severe, how: '賠保額，只賠一次。確診後附約結束，不退還未到期保費，但罹癌補助照樣給付。', eg: '' },
      { name: '罹癌補助（每年）', art: '第 16 條', amt: '每年 ' + f(c.yearly),
        when: '確診重度癌症後，每到確診日的週年還活著，而且過去一年內醫師仍診斷有重度癌症。', how: '每年賠一次保額，從確診隔天起算最多 20 年。附約結束了也照樣給付。', eg: '確診後持續治療 2 年——第 1、2 個週年各領 ' + f(c.yearly) + '。' }
    ];
  },
  events: function (o) {
    var c = o.c;
    return [
      { key: 'cancer_early', amt: c.early, note: '附約繼續有效' },
      { key: 'cancer_mild', amt: c.mild, note: '附約繼續有效' },
      { key: 'cancer_severe', amt: c.severe, note: '附約結束' },
      { key: 'cancer_yearly', amt: c.yearly, note: '最多 20 年' }
    ];
  },
  scenarios: function (o) {
    var c = o.c, f = o.f, S = o.sum;
    return [
      { s: '投保後 90 天內確診癌症', items: '不賠；附約視為從來沒有生效，退還已繳保費（續保不受此限）', amt: '退還保費' },
      { s: '確診第一期子宮頸癌（輕度）', items: '輕度癌症保險金；附約繼續有效', amt: f(c.mild) },
      { s: '確診重度癌症，之後治療 2 年', items: '重度 ' + f(S) + '＋罹癌補助 2 年 × ' + f(S), amt: f(S * 3) },
      { s: '領過重度後，又被診斷初期或輕度', items: '領過重度就不再賠初期、輕度', amt: 'NT$ 0' }
    ];
  },
  exclusions: [
    ['投保前或投保後 90 天內確診癌症：附約無效，退還已繳保費（續保時不受 90 天限制）。', '第 20 條'],
    ['投保前或停效期間就診斷過癌症：不算「第一次罹患」，不賠。', '第 2 條'],
    ['停效期間罹患的癌症，復效後也不賠。', '第 10 條'],
    ['領過重度癌症保險金後，就不再賠初期、輕度癌症。', '第 12、13 條'],
    ['沒有身故給付，也沒有住院、手術、化療的給付。', '第 7 條']
  ],
  notes: cancerNotes({ revoke: '第 5 條', grace: '第 8 條', reinstate: '第 10 條', disclose: '第 11 條', claim: '第 15、17、18 條', ben: '第 26 條' }, [
    RIDER_NOTE,
    ['每年續保，保險公司不能拒絕；續保時保費依年齡重新計算。最晚 84 歲續保，85 歲保單週年日結束。', '第 6、19 條']
  ]),
  unclear: ['罹癌補助要求「過去一年內再次診斷確定罹患重度癌症」，哪些治療或追蹤紀錄算數，條款只寫「足以證明仍持續患有重度癌症之證明文件」，請洽保險公司確認。']
});
