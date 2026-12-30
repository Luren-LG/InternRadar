"""Run from repository root. Only the built-in directory is checked."""
import html
import json
import re
import subprocess
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlsplit

SOURCE = Path("src/main/resources/static/companies.json")


def check(item):
    url = item["url"]
    result = subprocess.run([
        "curl", "--silent", "--location", "--compressed", "--proto", "=https",
        "--max-redirs", "5", "--connect-timeout", "6", "--max-time", "18",
        "--max-filesize", "6000000", "--write-out", "\n%{http_code} %{url_effective}",
        "--url", url
    ], capture_output=True)
    body, _, info = result.stdout.rpartition(b"\n")
    status, _, final = info.decode(errors="replace").partition(" ")
    host = urlsplit(final).hostname or ""
    text = body[:150000].decode("utf8", "replace")
    if "�" in text[:1000]:
        text = body[:150000].decode("gb18030", "replace")
    match = re.search(r"<title\b[^>]*>(.*?)</title>", text, re.I | re.S)
    title = html.unescape(" ".join(match[1].split()))[:95] if match else ""
    if status in {"403", "412", "429", "401"}:
        note = "访问受限"
    elif result.returncode or status != "200" or not body:
        note = "请求异常"
    elif re.search(r"not found|404|不存在|已关闭|已停用|提示信息|access denied|^sorry", title, re.I):
        note = "疑似失效"
    elif host != urlsplit(url).hostname:
        note = "跨域跳转"
    elif not title or re.search("loading|template application|登录|^首页$", title, re.I):
        note = "人工复核"
    else:
        note = "可达"
    return [item["name"], item["channel"], status, host, title, note]


def main():
    data = json.loads(SOURCE.read_text(encoding="utf8"))
    for key in ("name", "url"):
        if len(set(x[key] for x in data)) != len(data):
            raise ValueError("Duplicate " + key)
    if any(not x["url"].startswith("https://") for x in data):
        raise ValueError("HTTPS required")
    with ThreadPoolExecutor(8) as pool:
        rows = list(pool.map(check, data))
    count = sum(row[2] == "200" for row in rows)
    date = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    report = ["# 招聘入口巡检", "", f"{date} · 共 {len(rows)} 个入口，{count} 个返回 HTTP 200。",
              "检查 HTTPS 响应、最终域名与静态标题。岗位开放情况、地点和资格请在官网确认。", "",
              "| 单位 | 类型 | HTTP | 最终域名 | 标题 | 结果 |", "|---|---|---|---|---|---|"]
    for row in rows:
        report.append("| " + " | ".join(html.escape(x).replace("|", "／").replace("[","［").replace("]","］") for x in row) + " |")
    Path("LINKS.md").write_text("\n".join(report) + "\n", encoding="utf8")
    print(report[2])
    for row in rows:
        if row[-1] in {"访问受限","请求异常","疑似失效"}:
            print(row[0],row[2],row[-1])


if __name__ == "__main__":
    main()
