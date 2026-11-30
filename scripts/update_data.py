"""每月更新 catalogue 的基金績效與配息資料。

用法：python scripts/update_data.py [--dry-run] [--report report.json]

只在來源出現「比網站上更新的資料日期」時才更新；
抓取或解析失敗的基金維持原資料，並記錄在報告中。
"""
import argparse
import io
import json
import os
import re
import sys
import time
from pathlib import Path

import requests
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parent.parent
CATALOGUE = ROOT / 'catalogue.json'
INDEX = ROOT / 'index.html'
UA = ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
      '(KHTML, like Gecko) Chrome/131.0 Safari/537.36')
RETURN_KEYS = ('1', '2', '3', '5', 'since')


def num(text):
    return float(text.replace(',', '').replace('%', '').strip())


def check_returns(old, new):
    """新資料必須涵蓋原本有的期間，且數值合理。"""
    missing = [k for k in old if k not in new]
    if missing:
        raise ValueError('缺少期間：' + '、'.join(missing))
    for k, v in new.items():
        if not (-100 < v < 1_000_000):
            raise ValueError(f'{k} 報酬率不合理：{v}')
    return {k: new[k] for k in RETURN_KEYS if k in new}


# ---------- 元大：月報 PDF ----------
def fetch_yuanta(url):
    r = requests.get(url, headers={'User-Agent': UA}, timeout=60)
    r.raise_for_status()
    text = PdfReader(io.BytesIO(r.content)).pages[0].extract_text()
    date = re.search(r'資料截止日期：\s*(\d{4}/\d{2}/\d{2})', text)
    row = re.search(r'績\s*效((?:\s+-?[\d,]+\.\d+){8})', text)
    if not date or not row:
        raise ValueError('月報格式改變，找不到資料日期或績效列')
    v = [num(x) for x in row.group(1).split()]
    # 近3月 近6月 近1年 近2年 近3年 近5年 今年以來 成立以來
    return date.group(1), {'1': v[2], '2': v[3], '3': v[4], '5': v[5], 'since': v[7]}


# ---------- 統一：ezmoney 績效總覽 ----------
_ez_cache = {}


def fetch_ezmoney_page(url):
    if url not in _ez_cache:
        s = requests.Session()
        s.headers.update({'User-Agent': UA, 'Accept-Language': 'zh-TW,zh;q=0.9'})
        r = s.get(url, timeout=60)
        r.raise_for_status()
        r.encoding = 'utf-8'
        _ez_cache[url] = r.text
    return _ez_cache[url]


def fetch_ezmoney(url, name):
    html = fetch_ezmoney_page(url)
    date = re.search(r'更新日期：\s*(\d{2,3})/(\d{1,2})/(\d{1,2})', html)
    if not date:
        raise ValueError('找不到更新日期')
    y, m, d = (int(x) for x in date.groups())
    as_of = f'{y + 1911}/{m:02d}/{d:02d}'
    rows = re.findall(r'<tr>\s*<td class="funds_name">(?:<span[^>]*>[^<]*</span>)?([^<]+)</td>(.*?)</tr>', html, re.S)
    cells = [(n.strip(), re.findall(r'<td[^>]*>\s*([^<]*?)\s*</td>', rest)) for n, rest in rows]
    hits = [c for n, c in cells if n == name]
    if len(hits) < 2:
        raise ValueError(f'找不到「{name}」')
    periods, extra = hits[0], hits[1]  # 第一張表：3月 6月 1年 2年 3年 5年；第二張：今年以來 成立以來 …
    return as_of, {'1': num(periods[2]), '2': num(periods[3]), '3': num(periods[4]),
                   '5': num(periods[5]), 'since': num(extra[1])}


# ---------- 安聯：官網（需瀏覽器） ----------
class Browser:
    def __init__(self):
        self.pw = self.browser = None

    def text(self, url, wait_for):
        if self.browser is None:
            from playwright.sync_api import sync_playwright
            self.pw = sync_playwright().start()
            channel = os.environ.get('BROWSER_CHANNEL') or None
            self.browser = self.pw.chromium.launch(channel=channel, headless=True)
        last = None
        for attempt in range(4):
            ctx = self.browser.new_context(user_agent=UA, locale='zh-TW')
            page = ctx.new_page()
            try:
                page.goto(url, wait_until='domcontentloaded', timeout=60000)
                page.wait_for_function(
                    'w => document.body && document.body.innerText.includes(w)', arg=wait_for, timeout=45000)
                page.wait_for_timeout(1500)
                return re.sub(r'\s+', ' ', page.inner_text('body'))
            except Exception as e:  # noqa: BLE001
                last = e
                time.sleep(5 * (attempt + 1))
            finally:
                ctx.close()
        raise RuntimeError(f'網頁載入失敗：{last}')

    def close(self):
        if self.browser:
            self.browser.close()
            self.pw.stop()


AZ_HEADERS = {'近一年': '1', '近兩年': '2', '近二年': '2', '近三年': '3', '近五年': '5', '成立至今': 'since', '成立以來': 'since'}


def parse_allianz_perf(text):
    m = re.search(r'基金績效.*?資料日期\s*(\d{4}/\d{2}/\d{2})\s*(.*?)總報酬率\s*((?:-?[\d,]+(?:\.\d+)?\s*%\s*)+)', text)
    if not m:
        raise ValueError('找不到基金績效表')
    heads = m.group(2).split()
    vals = [num(x) for x in re.findall(r'-?[\d,]+(?:\.\d+)?', m.group(3))]
    if len(heads) != len(vals):
        raise ValueError('績效表欄位數不一致')
    out = {AZ_HEADERS[h]: v for h, v in zip(heads, vals) if h in AZ_HEADERS}
    return m.group(1), out


def parse_allianz_dividend(text):
    m = re.search(r'收益分配紀錄 分配基準日 \S+ 每單位分配金額 ([\d.]+) 除息日 (\d{4}/\d{2}/\d{2}) 當期配息率\(%\) ([\d.]+)', text)
    if not m:
        raise ValueError('找不到收益分配紀錄')
    return {'exDate': m.group(2), 'amount': float(m.group(1)), 'rate': float(m.group(3))}


# ---------- 主程式 ----------
def update(cat, report, browser):
    for item in cat:
        perf = item.get('perf')
        if not perf or not perf.get('url'):
            continue
        name, url = item['name'], perf['url']
        try:
            if 'yuantafunds.com' in url:
                as_of, ret = fetch_yuanta(url)
            elif 'ezmoney.com.tw' in url:
                as_of, ret = fetch_ezmoney(url, name)
            elif 'allianzgi.com' in url:
                page = url if 'nav=' in url else url + ('&' if '?' in url else '?') + 'nav=performance'
                as_of, ret = parse_allianz_perf(browser.text(page, '總報酬率'))
            else:
                continue
            ret = check_returns(perf['returns'], ret)
            if as_of > perf['asOf']:
                report['updated'].append({'name': name, 'what': '績效', 'old': perf['asOf'], 'new': as_of,
                                          'since': [perf['returns'].get('since'), ret['since']]})
                perf['asOf'], perf['returns'] = as_of, ret
            else:
                if as_of == perf['asOf'] and ret != perf['returns']:
                    report['warnings'].append({'name': name, 'what': '績效', 'note': f"同一資料日期但數字不同：{perf['returns']} → {ret}"})
                report['waiting'].append({'name': name, 'what': '績效', 'asOf': perf['asOf']})
        except Exception as e:  # noqa: BLE001
            report['errors'].append({'name': name, 'what': '績效', 'error': str(e)[:300]})
        div = perf.get('dividend')
        if div and div.get('url'):
            try:
                d = parse_allianz_dividend(browser.text(div['url'], '收益分配紀錄'))
                if not (0 < d['rate'] < 10 and d['amount'] > 0):
                    raise ValueError(f"配息數字不合理：{d}")
                if d['exDate'] == div['exDate'] and (d['amount'], d['rate']) != (div['amount'], div['rate']):
                    report['warnings'].append({'name': name, 'what': '配息', 'note': f"同一除息日但數字不同：{div['amount']}/{div['rate']} → {d['amount']}/{d['rate']}"})
                if d['exDate'] > div['exDate']:
                    report['updated'].append({'name': name, 'what': '配息', 'old': div['exDate'], 'new': d['exDate'],
                                              'rate': [div['rate'], d['rate']]})
                    div.update(d)
            except Exception as e:  # noqa: BLE001
                report['errors'].append({'name': name, 'what': '配息', 'error': str(e)[:300]})


def write(cat):
    CATALOGUE.write_text(json.dumps(cat, ensure_ascii=False, indent=1) + '\n', encoding='utf-8', newline='')
    html = INDEX.read_text(encoding='utf-8')
    new, n = re.subn(r'const catalogue=\[.*?\];', lambda _: 'const catalogue=' + json.dumps(cat, ensure_ascii=False) + ';',
                     html, count=1, flags=re.S)
    if n != 1:
        raise RuntimeError('index.html 找不到 const catalogue')
    INDEX.write_text(new, encoding='utf-8', newline='')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dry-run', action='store_true')
    ap.add_argument('--report', default='update-report.json')
    args = ap.parse_args()
    sys.stdout.reconfigure(encoding='utf-8')
    cat = json.loads(CATALOGUE.read_text(encoding='utf-8'))
    report = {'updated': [], 'waiting': [], 'errors': [], 'warnings': []}
    browser = Browser()
    try:
        update(cat, report, browser)
    finally:
        browser.close()
    report['changed'] = bool(report['updated'])
    if report['changed'] and not args.dry_run:
        write(cat)
    Path(args.report).write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding='utf-8')
    print(json.dumps(report, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
