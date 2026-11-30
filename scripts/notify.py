"""依更新報告寄送 Gmail 通知。

環境變數：GMAIL_USER、GMAIL_APP_PASSWORD、MAIL_TO
用法：python scripts/notify.py update-report.json [--final] [--pushed]
  --final   當月最後一次排程：即使沒有新資料也寄信說明狀況
  --pushed  網站已成功更新
"""
import json
import os
import smtplib
import sys
from datetime import datetime, timedelta, timezone
from email.mime.text import MIMEText
from email.utils import formataddr

SITE = 'https://chiangmingchung.github.io/invest-web/'


def main():
    args = sys.argv[1:]
    report = json.load(open(args[0], encoding='utf-8'))
    final, pushed = '--final' in args, '--pushed' in args
    failed_tests = '--tests-failed' in args
    up, err, warn, wait = report['updated'], report['errors'], report.get('warnings', []), report['waiting']
    if not (up or err or warn or final):
        print('沒有新資料，也不是當月最後一次檢查，不寄信。')
        return
    now = datetime.now(timezone(timedelta(hours=8))).strftime('%Y/%m/%d %H:%M')
    lines = [f'檢查時間：{now}（台灣時間）', '']
    if up and pushed:
        subject = f'夢想實現計畫：基金資料已更新（{len(up)} 筆）'
        lines += ['網站已更新：' + SITE, '']
    elif up and failed_tests:
        subject = '夢想實現計畫：抓到新資料，但檢查未通過，網站未更新'
        lines += ['抓到新資料，但網站測試沒有通過，所以沒有更新網站。請叫我檢查。', '']
    elif err:
        subject = '夢想實現計畫：基金資料更新有部分失敗'
    else:
        subject = '夢想實現計畫：本月基金資料檢查結果'
    if up:
        lines.append('■ 已更新')
        for u in up:
            if u['what'] == '績效':
                lines.append(f"・{u['name']}：績效資料日期 {u['old']} → {u['new']}（成立以來 {u['since'][0]}% → {u['since'][1]}%）")
            else:
                lines.append(f"・{u['name']}：最新配息除息日 {u['old']} → {u['new']}（當期配息率 {u['rate'][0]}% → {u['rate'][1]}%）")
        lines.append('')
    if err:
        lines.append('■ 抓取失敗（維持原資料）')
        lines += [f"・{e['name']}（{e['what']}）：{e['error']}" for e in err]
        lines.append('')
    if warn:
        lines.append('■ 需要留意')
        lines += [f"・{w['name']}（{w['what']}）：{w['note']}" for w in warn]
        lines.append('')
    if wait and (final or not up):
        lines.append('■ 來源尚未出新資料')
        lines += [f"・{w['name']}：目前仍為 {w['asOf']}" for w in wait]
        lines.append('')
    lines.append('00878（國泰）需手動提供月報數字。')
    body = '\n'.join(lines)
    print(subject + '\n\n' + body)

    user, pwd, to = os.environ.get('GMAIL_USER'), os.environ.get('GMAIL_APP_PASSWORD'), os.environ.get('MAIL_TO')
    if not (user and pwd and to):
        print('未設定 Gmail 帳號密碼，略過寄信。')
        return
    msg = MIMEText(body, 'plain', 'utf-8')
    msg['Subject'] = subject
    msg['From'] = formataddr(('夢想實現計畫', user))
    msg['To'] = to
    with smtplib.SMTP_SSL('smtp.gmail.com', 465, timeout=60) as s:
        s.login(user, pwd)
        s.sendmail(user, [a.strip() for a in to.split(',')], msg.as_string())
    print('已寄出。')


if __name__ == '__main__':
    main()
