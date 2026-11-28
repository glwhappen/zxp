---
title: "每天早上 9 点，手机上收到你的简报"
summary: "承接《一条网址，让群自己说话：Webhook 入门》，把「会发一条消息」升级成「每天自动发一条有用的消息」——取数、拼装、定时、出错兜底、逐步改造。"
category: "效率工具"
tags: [Webhook, 飞书机器人, 每日简报, 定时任务]
level: "入门到进阶"
audience: "已经有自己的群机器人，或者刚学完 Webhook 入门课，想让它在固定时间自己说话的人"
prerequisites: "知道怎么往一个 Webhook 网址发消息（学过《Webhook 入门》或做过同等练习）；有一台常开或每天开机的电脑"
---

## 关卡 1 ｜ 简报里放什么才有用
- 一句话目标：选出早上打开手机时最想知道的一件事，确定试发的群。
- 前置：无
- 学会标准：选出一个主要内容，写下一个你能核对消息的群名。

### 教程

想一想你上次早上九点打开手机是为了什么。也许是想确认上午几点出门，也许是想知道开会前该先交哪份材料。简报只要能替你省掉其中一次翻找，就已经值得发。把星期几放在第一行，下面可以放天气、今天的日程和一条待办，每类最多占一行。天气可以帮你决定穿什么，日程告诉你哪段时间要留出来，待办挑一条今天真要动手的事。你也可以先只留其中一项。

没有数据源就先手写一条。拿今天作样本，把「09:30 项目碰头」和「出门前把充电器装包」写进草稿，再用手机看一次。想不出今天要做什么时，留空这一项，或者写明「待办待补」。行业新闻同样可以放进简报，先问哪条消息今天会改变你的决定，写一句发生了什么，再给一个你信得过的来源。能让你看完就行动的一行，比复制五段原文省事。

### 把内容缩到手机一屏

- **天气**。沿用你平时看天气的城市，先选一个数，例如出门前气温。若你关注的是下雨，先写清想看的时间段，整天的预报与当前温度回答的是两件事。
- **日程**。先放一件有时间的安排，告诉自己几点需要空出来。外部参会人、会议密码和会议链接先留在原来的日历里，手机通知上通常只需要看到时间和自己认得出的简称。
- **待办**。挑一个能够开工的动作，例如「午饭前发出修订稿」。如果一行里有四个「然后」，说明那是计划清单，先挑最靠前的一步。

{{deliverable:{"key":"briefing-topic","name":"我最想看到的内容","format":"single","required":true,"prompt":"你最想让早间简报包含哪一类内容？","acceptance":"选一项，后续先围绕这一项试做。","options":["天气","日程","待办","行业新闻"]}}}

决定发到哪里之前，打开上一门课用过的群，看看机器人还在不在，群成员是不是你预期的。要是这条简报主要给自己看，可以沿用只有自己参与测试的群。发到同事都在的群之前，先想他们早上用不用得上这些内容，哪些资料能公开给这个群。你自己的日程里可能同时有工作和私事，试发只挑可以公开的一条。

给群写名字是为了以后排错时找得回来。同一台手机上如果有两个名字相近的群，可以把常用的简称补全，自己在客户端能找对就行。先记住测试群里的那台机器人，以后终端说发送成功，你就回这个群确认新消息。练习当天可以在简报首行写「简报测试」，方便从聊天记录里认出自己刚刚发出的那条。等内容和时间都试过，再考虑要不要换群。

- **预演一次早上九点**。合上日历和待办应用，从锁屏打开群，读完那一屏后说出你现在会做哪一步。只知道「今天有好多事」时，把最先要做的动作写出来。
- **约定哪天可以少发一行**。如果当天没有安排，先区分你查过并确认空闲，还是压根没查。前者可以写「已核对，上午无安排」，后者写「日程待补」或省略。
- **拿明天复看一眼**。手写在一天内有用就够了，先别花时间把一周的样式做齐。过了午夜要更新的示例数据也记下来，免得第二天照搬成一条过期通知。

{{deliverable:{"key":"briefing-group","name":"试发群的名字","format":"short","required":true,"prompt":"你打算把简报发到哪个群？只写群名，可用你认得出的简称。","acceptance":"写一个能在手机客户端找到的群名。"}}}

留着那条手写简报。下一关会把它发到手机上，先检查正文读起来顺不顺。

## 关卡 2 ｜ 先让内容对，再谈定时
- 一句话目标：用一段可直接粘贴的命令发送手写简报，在手机上检查换行。
- 前置：第 1 关
- 学会标准：能出示实际返回，或用文字描述群里收到的消息与排版。

### 教程

先写出一条完整消息并用手机对照。示例中的日期和行程都是手填的，发送前可以换成你那天的实际安排。用纯文本做第一版，四行就能看完。纯文本消息在聊天里逐行显示，卡片则有标题、排版和跳转链接，可等你确实需要分组或者跳转时再做。先确认「星期几」和自己的手机日历一致，再把最需要注意的时间放在一眼能看到的位置。

下面每个系统只复制一整块。命令会先在终端提示输入地址，再发送一次。课程里的地址引用是 {{value:webhook}}。本课和前一课的学习记录分别保存，这里没有显示真实地址时可以留空或保留占位符。从目标群的机器人设置复制地址，直接粘贴到终端提示处。若机器人启用了签名，可沿用自己已跑通的签名发送方式，只换正文；手边只有签名机器人时，也可用第 4 关脚本的签名发送部分完成本关。开启关键词时，把第一行的「简报」换成你实际设置的词。

### Windows PowerShell

```powershell
& {
    $url = Read-Host 'Webhook'
    if (-not $url) { throw 'Webhook is missing' }
    $body = @{
        msg_type = 'text'
        content = @{ text = "简报测试｜星期一`n天气：出门前看雨势`n日程：09:30 项目碰头`n待办：午饭前发修订稿" }
    } | ConvertTo-Json -Depth 4 -Compress
    $response = Invoke-RestMethod -Uri $url -Method Post -ContentType 'application/json; charset=utf-8' -Body ([System.Text.Encoding]::UTF8.GetBytes($body)) -TimeoutSec 15 -ErrorAction Stop
    $response | Select-Object code, msg | ConvertTo-Json -Compress
}
```

### macOS 终端或 Linux 的 zsh

```zsh
(
  read -rs 'webhook?Webhook: '
  printf '\n'
  if [[ -z "$webhook" ]]; then
    printf 'Webhook is missing\n' >&2
    exit 1
  fi
  curl --silent --show-error --fail --max-time 15 \
    --header 'Content-Type: application/json; charset=utf-8' \
    --data-binary @- -- "$webhook" <<'JSON'
{"msg_type":"text","content":{"text":"简报测试｜星期一\n天气：出门前看雨势\n日程：09:30 项目碰头\n待办：午饭前发修订稿"}}
JSON
  curl_status=$?
  printf '\n'
  exit "$curl_status"
)
```

### 对照终端和手机

- **认清换行在哪一层。** PowerShell 双引号里的反引号加小写 `n` 会在字符串中产生换行，再由 JSON 转换命令把它编码。zsh 这段把现成的 JSON 交给 curl，JSON 字符串里的 `\n` 是给接收方解码的记号。直接在这对 JSON 双引号中间按回车，容易把 JSON 写坏；复制时请让正文保持同一行。要在 zsh 的 JSON 文字里用双引号，试验时可以先用中文引号，省去额外的转义。
- **认出本次发送。** 打开目标群，核对最新一条的时间和发送者。可以把标题换成「简报测试二」做第二次试验。群里应能看到标题、天气、日程、待办各占一行。若屏幕较窄，一行也可能自然折成两行；先看标签是否各自从新的一行起头，再决定要不要删长句。
- **认出等待输入的提示。** zsh 读地址时关闭回显，粘贴后屏幕没有变化也可以按回车；PowerShell 会显示你刚输入的值，终端截图先别交。输出显示飞书拒绝时，先核对关键词或已有签名配置。若终端报超时，先到群里看有没有收到，再决定是否重发；服务可能收到了，回应却没及时回来。
- **使用签名机器人。** 如果还没有签名发送命令，按第 4 关的说明保存脚本和本机配置。把手写的四行保存为 UTF-8 的 `manual.txt`，放在脚本旁边。从这个目录执行 `python .\briefing.py --send --text-file .\manual.txt`（PowerShell）或 `python3 ./briefing.py --send --text-file ./manual.txt`（zsh）。脚本会原样发送文件里的多行正文，并在请求中加入签名。
- **核对手机接收方式。** 群里有消息但手机没有提醒，去看群是否免打扰，系统是否给飞书开了通知权限。能在群里看到这条就说明已送进群，锁屏有没有提示可以独立测试。交作业可以手写观察结果，保留消息的行数和换行位置，隐去地址、签名以及个人安排。

{{deliverable:{"key":"manual-send-output","name":"手发简报的结果","format":"output","required":true,"prompt":"贴去掉敏感信息的飞书返回，或用文字描述群里新消息的标题和换行。","acceptance":"能辨认这是一次实际发送，并看到飞书返回或群内排版的观察结果。"}}}

记下群里看到的顺序和机器人要求的关键词。下一关先单独取数据，取到后再替换手写内容。

## 关卡 3 ｜ 取数：三种数据源怎么拿
- 一句话目标：实际读取一份数据，并说清来源、权限和限制。
- 前置：第 2 关
- 学会标准：能交代一种真实来源怎么读取、成功时看哪个字段、失败时有什么线索。

### 教程

把「查到数据」和「放进群里」分两次验证。第一遍只让终端显示你需要的那个字段。天气只查一个城市和一个指标，就可以看懂有没有拿对。下面用 Open-Meteo 的公开接口读上海当前气温，返回的是根据天气模型给出的当前值。纬度和经度决定查询哪里，换城市时两项都要改。要看今天最高温或某段时间会不会下雨，另选对应字段，给群消息换上准确的说法。

你也可以从电脑上的文件取数，把当天确认过的安排写在首行，把一条待办写在第二行，用 UTF-8 保存。脚本可以读这个文件，也可以取你已经手动用过的命令输出。公司日历或待办服务通常另有授权流程，先确认自己有权限让程序读取。能在浏览器里看见资料，和终端能用同样的身份读取，需要各自验证。若当前最需要的资料拿不到，先让手写文件做真实来源，给它安排一个每天更新的时间。

### 公开接口的一次只读试验

- Windows PowerShell 可以直接从返回中取 `current` 这一组值。

```powershell
$weatherUrl = 'https://api.open-meteo.com/v1/forecast?latitude=31.23&longitude=121.47&current=temperature_2m'
(Invoke-RestMethod -Uri $weatherUrl -TimeoutSec 15).current
```

- macOS 或 Linux 的 zsh 可以先看完整 JSON，找到 `current` 和 `temperature_2m`。需要确认单位时，再看 `current_units`。

```zsh
curl --silent --show-error --fail --max-time 15 \
  'https://api.open-meteo.com/v1/forecast?latitude=31.23&longitude=121.47&current=temperature_2m'
```

### 记下每种来源的边界

- **公开接口**。天气示例用 Open-Meteo 无需密钥的开放端点做非商业练习。正式用于工作前先核对适用场景、署名和用量条款。多个定时任务同时反复查询也会增加调用次数，拿到一份结果后，同一条简报可以复用。接口可能限流、调整字段，或遇到网络故障。记下有值时应看哪个字段，超时或遇到空值时标为取数失败。改用其他接口后，重新核对摄氏度和查询地点。
- **自己电脑的文件或命令输出**。在普通文本编辑器里写两行，保存后关掉再打开一次，确认文件名和编码。终端可用 PowerShell 的 `Get-Content -Encoding UTF8` 或 zsh 的 `cat` 加上带引号的真实路径，看看读到的是不是刚写的内容。用命令输出当来源时，先用一份已知结果对照，确认没有把列名、报错或空行当成安排。文件由自己更新时还要约定日期，别把昨天的安排当成今天的。
- **需要授权码的服务**。先查服务文档，看它支持哪种授权，帐号和组织策略允许读什么。若它要求用一次性授权码换访问令牌，按服务给出的流程操作，定时程序使用获准的令牌读取所需资料。给它能查日程的权限就够用时，别同时给修改权限。令牌可能过期或被撤销，碰到拒绝时查服务的重新授权办法。密钥和令牌留在本机配置或运行平台的 Secrets 里，别贴进群、作业、日志或仓库。发到群里的只是经过挑选的一行内容。
- **记录证据**。写下你看到的一项实际结果，比如「当前气温有数值，单位是摄氏度」或「以当前帐号能读到文件两行」。若接口今天失败，保留脱敏后的错误类别，再用自己维护的文件读一次作为练习来源。选择由脚本运行的地方时，把这个来源也算进去，云端进程读不到留在电脑上的文件。

{{deliverable:{"key":"data-source","name":"我的一项数据来源","format":"text","required":true,"prompt":"写出来源、实际读取的方法、你看到了什么，以及它有什么权限、时效或频率限制。","acceptance":"能定位到一项实际读过的数据，并说出至少一个限制或失败信号；不需提供凭据。"}}}

留下一个读到的真实值和它的单位或时间。下一关给它加上可读的标签，再送进群里。

## 关卡 4 ｜ 拼装：把取到的数据变成人话
- 一句话目标：用模板把星期、天气和可补写的两行安排拼成一条可读简报。
- 前置：第 3 关
- 学会标准：运行脚本得到一条真实简报，缺值时能读懂该栏的状态。

### 教程

模板是一张固定的版式，变化的地方留给当天的值。下面脚本每天算一次中国时间的日期和星期，再把当前气温塞进「天气」这一行。它还会尝试读同目录的 `today.txt`，第一行写今天日程，第二行写一条待办，第二行单独填写时记得保留第一行的空行。文件需要每天更新，示例只接受北京时间今天修改的文件。人在群里能读懂「日程待补」，也就不会把 Python 显示的 `None` 当成某人的安排。

先建一个独立的纯文本练习目录，把脚本存为 UTF-8 编码的 `briefing.py`。运行需要 Python 3；先照下面的系统说明确认能启动，再在终端进入这份目录。只运行脚本会预览正文，带 `--send` 才会发送。先认真核对预览里的城市、时间和关键词，想换城市时同时改代码中的城市名与坐标。有帮助的天气信息要带单位；如果你需要的是出门时的雨势，就继续使用手填备注，等找到合适的雨量字段再替换。

### 保存为 `briefing.py`

```python
import argparse
import base64
from datetime import datetime, timedelta, timezone
import hashlib
import hmac
import json
import os
from pathlib import Path
import time
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent
CHINA_TIME = timezone(timedelta(hours=8))
TITLE = "早间简报"
CITY = "上海"
LATITUDE, LONGITUDE = 31.23, 121.47
WEEKDAYS = "一二三四五六日"


def now():
    return datetime.now(CHINA_TIME)


def report(event):
    line = f"{now().isoformat(timespec='seconds')} {event}"
    print(line, flush=True)
    with (ROOT / "briefing.log").open("a", encoding="utf-8") as log:
        print(line, file=log)


def setting(name, filename):
    value = os.environ.get(name, "").strip()
    if value:
        return value
    path = ROOT / filename
    if path.is_file():
        return path.read_text(encoding="utf-8-sig").strip()
    return ""


def read_json(request):
    with urlopen(request, timeout=15) as response:
        return json.load(response)


def build_message(test_failure):
    today = now().date()
    weekday = WEEKDAYS[today.weekday()]
    header = f"{TITLE}｜{today} 星期{weekday}"
    params = urlencode({
        "latitude": LATITUDE,
        "longitude": LONGITUDE,
        "current": "temperature_2m",
    })
    weather_url = f"https://api.open-meteo.com/v1/forecast?{params}"
    try:
        if test_failure:
            raise ValueError("exercise")
        data = read_json(weather_url)
        temperature = data["current"]["temperature_2m"]
        if type(temperature) not in (int, float):
            raise ValueError("missing temperature")
        path = ROOT / "today.txt"
        lines = []
        if path.is_file():
            updated = datetime.fromtimestamp(path.stat().st_mtime, CHINA_TIME)
            if updated.date() == today:
                lines = path.read_text(encoding="utf-8-sig").splitlines()
    except (OSError, ValueError, KeyError, TypeError) as error:
        report(f"data_failed {type(error).__name__}")
        return f"{header}\n今天取数失败，请打开天气或日历核对。", False

    agenda = (lines[0].strip() if lines else "") or "待补"
    todo = (lines[1].strip() if len(lines) > 1 else "") or "待补"
    return f"{header}\n天气：{CITY}当前 {temperature:g} °C（Open-Meteo）\n日程：{agenda}\n待办：{todo}", True


def send_message(message):
    try:
        url = setting("BRIEFING_WEBHOOK", "webhook.txt")
        secret = setting("BRIEFING_SIGNING_SECRET", "signing-secret.txt")
    except (OSError, UnicodeError) as error:
        report(f"send_failed config_{type(error).__name__}")
        return False
    if not url:
        report("send_failed missing_webhook")
        return False
    payload = {"msg_type": "text", "content": {"text": message}}
    if secret:
        timestamp = str(int(time.time()))
        key = f"{timestamp}\n{secret}".encode("utf-8")
        signature = hmac.digest(key, b"", hashlib.sha256)
        payload["timestamp"] = timestamp
        payload["sign"] = base64.b64encode(signature).decode("ascii")

    try:
        request = Request(
            url,
            data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
            headers={"Content-Type": "application/json; charset=utf-8"},
            method="POST",
        )
        result = read_json(request)
    except HTTPError as error:
        report(f"send_failed http_status={error.code}")
        return False
    except (OSError, ValueError) as error:
        report(f"send_failed {type(error).__name__}")
        return False

    code = result.get("code") if isinstance(result, dict) else None
    if type(code) is int and code == 0:
        report("send_ok")
        return True
    report(f"send_rejected code={code}" if type(code) is int else "send_failed unexpected_response")
    return False


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--send", action="store_true")
    source = parser.add_mutually_exclusive_group()
    source.add_argument("--test-failure", action="store_true")
    source.add_argument("--text-file", type=Path)
    args = parser.parse_args()

    report("started")
    if args.text_file:
        try:
            message = args.text_file.read_text(encoding="utf-8-sig").strip()
        except (OSError, UnicodeError) as error:
            report(f"manual_text_failed {type(error).__name__}")
            return 1
        if not message:
            report("manual_text_failed empty_file")
            return 1
        data_ok = True
    else:
        message, data_ok = build_message(args.test_failure)
    if args.send:
        sent = send_message(message)
    else:
        print(message)
        sent = True
    return 0 if data_ok and sent else 1


if __name__ == "__main__":
    raise SystemExit(main())
```

### 按顺序验证

- **检查解释器和文件位置。** Windows 在 PowerShell 运行 `python --version`，确认是 Python 3，再执行 `python .\briefing.py`。如果只有 `py -3 --version` 成功，可以用 `py -3 .\briefing.py`。macOS 或 Linux 在 zsh 运行 `python3 --version`，再执行 `python3 ./briefing.py`。命令不存在时先安装 Python 3，再开一个新终端检查；找到的是应用商店占位程序时，以实际能跑脚本为准。
- **对照手写样本。** 给 `today.txt` 填两行已确认的安排并保存，试一次预览。把第二行清空再试一次，看「待办：待补」是不是出现在正确的位置。没有文件或昨天就写完且今天还没更新时，仍然能显示星期和气温。示例用修改日期做粗略检查，今天打开旧文件重新保存也会改变这个日期，发之前仍要自己核对安排。
- **做一次实发。** 在同目录建一个只供本机读取的 `webhook.txt`，把机器人的地址单独放在第一行，可参考课程里的 {{value:webhook}}。若课程栏为空，从群机器人设置复制。签名机器人再建 `signing-secret.txt`，放真实签名密钥；同时开启关键词时，改 `TITLE` 让正常内容和异常内容都保留该词。限定这两个文件的读取权限，保存到自己的非共享目录。用刚才可运行的命令加上 `--send`，在手机确认消息；预览会显示正文，发送模式只记结果。GitHub Actions 会改用 Secrets，无须把这两份文件送上去。
- **看出内容失败与送达的区别。** 若天气接口读不到，但群里收到「今天取数失败」，说明发送链路是通的。正常练习提交一条用当天真实数据拼出的简报；若天气服务临时不可用，可以等它恢复后再跑，手填的安排也要在当天重核。日志里的 `send_ok` 只记录飞书接受请求，仍可从手机核对群名和具体内容。若预览没问题而群里看到的排版不对，先确认那里显示的是刚才实发的那条。

{{deliverable:{"key":"built-briefing","name":"我实际拼出的一条简报","format":"output","required":true,"prompt":"贴脚本用今天的数据拼出的简报，隐去日程中的个人细节。","acceptance":"能看到当天的日期和星期，以及有标签、可读的数据或缺项说明。"}}}

记下能运行脚本的那条命令。下一关只换启动方式，保留你已验证过的正文和群。

## 关卡 5 ｜ 定时：三条路选一条
- 一句话目标：选一处运行脚本，先把时间设成三分钟后验证，再改回每天早上九点。
- 前置：第 4 关
- 学会标准：提交实际使用的定时脚本或工作流，能核对自动触发和群里送达的时间。

### 教程

现在选实际启动脚本的系统。如果用 Windows 笔记本编写、却打算把脚本放到 Linux 服务器，就按服务器选。如果准备走 GitHub Actions，可以按手边电脑选，稍后直接看云端那一段。选路时先看数据放在哪里。文件留在本机，任务也留在本机最省事。已有一台常开的服务器，可以把脚本和私下配置放到那里，让服务器负责定时。只查公开天气时，也可以交给云端运行。

先把时间设成三分钟后验证，再改回正式时间。手动按一次运行只能确认入口可以启动，等到测试时刻自己触发，才能确认时间也写对了。先记下手机当前时间、运行机器时区和你要等的时刻。样例的正式时间是北京时间九点，脚本标题也用北京时间。确认测试消息抵达后，换掉刚才的临时触发器，只留一条正式的。否则明天可能在两个时刻各发一次。

{{deliverable:{"key":"os","name":"实际运行在哪个系统","format":"single","required":true,"prompt":"选实际运行本地脚本的系统；采用 GitHub Actions 时可选手边电脑的系统。","acceptance":"与实际运行入口对应。","options":["Windows","macOS","Linux（含国产系统）"]}}}

定时任务启动时，通常不会带上你在终端临时设的变量，启动目录也可能与刚才不同。这就是第 4 关把本机配置放在脚本同目录的原因。给任务填写解释器和脚本的完整路径。目录有空格时保留引号，先检查解释器确实是手动试过的那一份。测试时让电脑开机并保持联网。用户级任务还可能依赖登录状态；电脑关机时无法按点发。

你只需要完成一条路线。下面先按系统给出本机或服务器的写法，再给出所有系统都可以选的云端写法。每次跑完看同一份证据：运行记录里的时间、脚本输出或日志里的一次启动、目标群里同一时段的消息。某一项对不上就先停在那里调查，等近时测试通过再改为九点。先不要在三个地方都装一份，免得收到消息时无法判断是哪一处发的。

{{#if:os=Windows}}

### 路线一 · Windows 任务计划程序

- 开 PowerShell 进入练习目录，运行下面的命令，记下解释器路径、脚本路径和三分钟后的时间。若上一关只能用 `py -3`，第一行换成 `py -3 -c "import sys; print(sys.executable)"`。把查到的完整路径粘进任务表单，不需要在表单里寻找 Python 的安装目录。

```powershell
python -c "import sys; print(sys.executable)"
(Resolve-Path .\briefing.py).Path
(Get-Date).AddMinutes(3).ToString('yyyy-MM-dd HH:mm')
```

- 在开始菜单打开「任务计划程序」，选「创建基本任务」，名称填「早间简报」，触发器先选「一次」。日期和时间用刚才算出的值，若跨到次日就选次日。操作选「启动程序」，程序一栏填 Python 的完整路径，用「浏览」选中也行。参数一栏填下面这一行，再把引号里的文字换成脚本完整路径。先用手动测试时的用户运行，保持登录。保存后看「下次运行时间」，时间已经过去就重新算一次。

```text
"脚本的完整路径" --send
```

- 等测试触发后，看任务计划程序「上次运行时间」以及脚本同目录的 `briefing.log`；再到手机确认。打开同一任务的「属性 → 触发器」，删除刚才的一次性触发器，添加「每天」，按电脑时区设置对应北京时间九点的时刻。只有电脑本身使用北京时间时才直接填 09:00。确认「操作」仍指向原脚本。若计划在电池供电时运行，核对任务的电源条件；测试通过也要留意电脑在九点是否开机、联网且处于任务允许的运行状态。

{{#else}}

### 路线一 · macOS 的 launchd

- 在已放好 `briefing.py` 的目录打开 zsh。下面用 Python 生成当前用户的 LaunchAgent，把解释器和脚本位置按绝对路径写进配置。选 `test` 时算三分钟后的本机时间；脚本的输出和启动器的报错会分别写到练习目录。使用普通用户的图形登录会话执行，登记后可以从终端查看该服务。

```zsh
(
  set -e
  plist="$HOME/Library/LaunchAgents/local.daily-briefing.plist"
  domain="gui/$(id -u)"
  mkdir -p "$HOME/Library/LaunchAgents"
  launchctl bootout "$domain/local.daily-briefing" 2>/dev/null || true
  python3 - "$plist" test <<'PY'
from datetime import datetime, timedelta
from pathlib import Path
import plistlib
import sys

path = Path("briefing.py").resolve(strict=True)
test_time = datetime.now() + timedelta(minutes=3)
hour, minute = (test_time.hour, test_time.minute) if sys.argv[2] == "test" else (9, 0)
config = {
    "Label": "local.daily-briefing",
    "ProgramArguments": [sys.executable, str(path), "--send"],
    "StartCalendarInterval": {"Hour": hour, "Minute": minute},
    "StandardOutPath": str(path.parent / "launchd-out.log"),
    "StandardErrorPath": str(path.parent / "launchd-error.log"),
}
with open(sys.argv[1], "wb") as target:
    plistlib.dump(config, target)
print(f"本机触发时间 {hour:02d}:{minute:02d}")
PY
  plutil -lint "$plist"
  launchctl bootstrap "$domain" "$plist"
)
```

- 手机收到测试消息后，在同一目录重跑这段，把 `python3 - "$plist" test` 中的 `test` 改成 `daily`。它会先卸载临时任务，再装正式任务。示例里的 `(9, 0)` 是 Mac 自己的九点；若 Mac 用其他时区，要把数字换算成对应北京时间九点的本机时刻。用 `launchctl print "gui/$(id -u)/local.daily-briefing"` 查看登记状态。若测试失败，先看 `launchd-error.log`；测试时保持登录和唤醒。Mac 睡眠时错过的日历触发可能在唤醒后补跑，关机期间无法准时发。

### 路线三 · 自己的服务器 cron

- 如果实际选的是 Linux，在你有管理权限的常开服务器上放好脚本和本机配置。在 zsh 用 `command -v python3` 找解释器，用 `pwd` 确定练习目录。先以准备设任务的用户手动运行一次完整路径的发送命令，再运行下面这条，让它按服务器本机时间算出三分钟后的时间。也可以用这条路在常开的 Linux 桌面机练习，前提是已经启用 cron 服务。

```zsh
python3 -c 'from datetime import datetime, timedelta; t = datetime.now() + timedelta(minutes=3); print(t.minute, t.hour)'
```

- 以同一用户用 `crontab -e` 编辑自己的任务表。把下面的前两项先换成刚才输出的分钟、小时，路径都换成实际的绝对路径。保存后用 `crontab -l` 检查。任务跑过并在手机看到消息后，再把前两项改回正式时刻。样例适用于系统用北京时间的机器，UTC 服务器应改为 `0 1`；其他时区先换算。保留这一条即可。编辑时保留原来其他用途的任务，并让文件以换行结束。

```cron
0 9 * * * "/usr/bin/python3" "/脚本目录/briefing.py" --send >> "/脚本目录/cron.log" 2>&1
```

{{/if}}

### 路线二 · GitHub Actions 云端定时

- 在你自己的 GitHub 仓库根目录放 `briefing.py`。在仓库 Settings → Secrets and variables → Actions 下新建仓库 Secret `BRIEFING_WEBHOOK`，值用你的机器人地址；如果启用了签名，再建 `BRIEFING_SIGNING_SECRET`。仓库只放脚本和工作流，练习时使用的本机配置、个人日程和日志留在本机。云端这一版仍可取公开天气，读不到 `today.txt` 时两项显示「待补」。标准 GitHub 托管运行器在公开仓库有免费用法，私有仓库看当前套餐的内含用量和计费设置。
- 把下方内容存成 `.github/workflows/briefing.yml`，放到默认分支。先在电脑上运行其系统对应的命令，得到三分钟后的 UTC 分钟和小时。把算出的两个数替换 `cron` 字符串开头的 `0 1` 并尽快保存到默认分支。到 Actions 页看是否出现名为 `schedule` 的运行，再到手机核对。GitHub 可能延迟或跳过计划运行，整点更容易排队；错过时重新安排近时试验。如果只想先查发送链路，可用页面里的 Run workflow 手动跑一次，随后仍需等到实际定时触发再勾选。测试完成后，把该行改回 `0 1 * * *`，也就是每天 01:00 UTC、北京时间 09:00，删掉临时测试时刻。

```powershell
[datetime]::UtcNow.AddMinutes(3).ToString('m H', [Globalization.CultureInfo]::InvariantCulture)
```

```zsh
python3 -c 'from datetime import datetime, timedelta, timezone; t = datetime.now(timezone.utc) + timedelta(minutes=3); print(t.minute, t.hour)'
```

```yaml
name: Daily briefing
on:
  workflow_dispatch:
  schedule:
    - cron: '0 1 * * *'
permissions:
  contents: read
jobs:
  send:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
        with:
          persist-credentials: false
      - name: Send briefing
        env:
          BRIEFING_WEBHOOK: ${{ secrets.BRIEFING_WEBHOOK }}
          BRIEFING_SIGNING_SECRET: ${{ secrets.BRIEFING_SIGNING_SECRET }}
        run: python3 briefing.py --send
```

{{deliverable:{"key":"scheduled-script","name":"我的定时脚本","format":"file","required":true,"prompt":"上传定时入口实际调用的 briefing.py，或实际使用的 GitHub Actions 工作流；本机和服务器路线可在脚本首行注释注明调度器。","acceptance":"文件包含实际运行的代码或入口，没有群机器人地址、签名密钥、个人日程或日志。"}}}

把「有任务」和「它按时跑了」分开检查。测试消息最好带着这次跑出来的日期和时间线索。只看到群里有一条之前手发的消息时，回到任务运行记录找对应时刻，再对照日志是否出现新的 `started`。若用了 GitHub，展开那次运行，核对启动事件和 `Send briefing` 下的结果。等手机上看到的是那次自动发出的新消息，再改正式时间。

正式时间改好之后，回头再读一遍配置。Windows 看任务列表的下次运行，macOS 看重新生成的时分和任务的登记状态，服务器看当前用户的任务表，GitHub 看默认分支上的日程配置。确认没有一条临时任务残留，手机也能打开那个群。如果正式时刻刚好是电脑还没开机的时间，先决定是早点开机还是改走常开机器。改了运行地点，近时测试也要在新地点再做一次。

{{deliverable:{"key":"three-minute-tested","name":"我先把时间设成 3 分钟后验证过","format":"confirm","required":true,"prompt":"先把触发时间设成 3 分钟后，确认自动发送，再改回每天早上九点，完成后勾选。","acceptance":"实际观察到临时定时触发、发送和群内送达，并已将临时时间换为正式时间。"}}}

记下去哪儿看运行记录。下一关会故意制造一次取数失败，确认机器人有话可说。

## 关卡 6 ｜ 失败怎么办
- 一句话目标：用运行记录和发送结果定位问题，实际收到一条取数失败提示。
- 前置：第 5 关
- 学会标准：记录一次真实排查，并验证取数失败时群里仍然有提示。

### 教程

九点到了，手机没响。先打开群看消息列表。那里也没有新消息时，按顺序查：任务有没有启动，启动后有没有发出请求，飞书有没有接受，输入数据有没有拿到。随手重跑之前先记下目标时刻、机器时区和最后一条已知成功的消息。这样就能把今天的证据与之前练习留下的记录对上。手机若已显示群消息，就单独去查通知权限和群免打扰。

先在测试群做一轮可控的失败。第 4 关的脚本有 `--test-failure`，加了它会让取数步骤走真实的失败处理，然后继续尝试发送「今天取数失败」。运行时带上 `--send`，并沿用实际机器人配置。你也可以在 GitHub 工作流的发送命令临时加这个参数，保存后用 Run workflow 试一次，随即恢复。先告诉测试群里的参与者这是一次演练。脚本会留下 `data_failed`，即使提示成功发到群里，进程仍以失败状态结束，便于调度器知晓数据没取到。

### 按证据区分四种情况

- **任务没跑。** 目标时刻没有启动记录，就先查任务是否启用、机器可用、时间和时区是否对。如果调度器有启动记录，脚本却没有 `started`，继续看解释器、脚本路径、运行用户和权限。能在自己的终端跑通，不能保证定时用户也能读取同一份文件。
- **任务跑了但请求失败。** 有 `started` 和 `send_failed` 时，先按类型查地址配置、网络、超时或 HTTP 状态。每次只修一个地方，再试一次。配置缺失时确认 `webhook.txt` 放在脚本同目录，云端确认 Secret 名字拼写。超时后先看群消息，重复提交有可能让群里出现两条。
- **关键词或签名不匹配。** 有 `send_rejected` 时，用实际返回的 `code` 同飞书文档对照。关键词要在消息正文里出现，连失败提示也要带上它。签名使用运行当时的时间戳和与此机器人对应的密钥，检查系统时间与配置文件。若启用了 IP 白名单，也检查实际发送机器的出口是否符合配置。
- **数据源挂了。** `data_failed` 后面若还有 `send_ok`，表示通知已发，问题在取数；若同时记录发送失败，两个问题都要查。再次单独取数确认接口是否恢复，文件是否可读。昨天那条天气或昨天的日程不能替今天的值，先让群里看见失败提示。

```powershell
python .\briefing.py --send --test-failure
```

```zsh
python3 ./briefing.py --send --test-failure
```

{{deliverable:{"key":"failure-notes","name":"我遇到的一次失败和排查","format":"text","required":true,"prompt":"记录实际发生的失败或真实运行的取数失败演练，写出你先查了哪里、看到了什么、最后怎么判断。","acceptance":"至少有一项脱敏的运行证据，能从中区分调度、发送和取数三层。"}}}

取数失败时能发消息，是因为取数和发送是两件事：只要群机器人通道还能用，就能替你解释今天少了什么。整台机器没开、网络全断、机器人拒绝请求时，同一条发送通道也会失败。那时本机日志、调度记录或 GitHub 运行历史还能帮你找原因。也可以让自己每天第一次进群时看一眼当天日期，别把昨天的简报当成今天已到达。

演练结束后，再按平时的方式运行一遍，去掉故障参数。只要天气恢复，群里就应该出现正常四行，日志里也不再有这次演练的取数失败标记。如果你临时改过工作流，要核对默认分支上的命令已经恢复，否则明天九点会继续发失败提示。提交前只需勾选你实际做过的动作：试过失败、看过提示、把正式设置恢复。

{{deliverable:{"key":"failure-fallback-tested","name":"我见到了失败提示","format":"confirm","required":true,"prompt":"确认你实际跑过失败演练、在群里收到取数失败提示，并恢复了正常执行方式。","acceptance":"能指出收到的提示和恢复正常的证据。"}}}

保留这次排查的第一条证据。以后遇到同样的症状，可以从那一层开始核对。

## 关卡 7 ｜ 收尾：让它自己长大
- 一句话目标：根据真实使用情况选一种升级，或暂停没有用的简报。
- 前置：第 6 关
- 学会标准：写出当前简报的一句话版本，并选定下一步。

### 教程

第一个版本能按时到达后，给自己三天看看它有没有被使用。每天只记一个具体动作，比如「看了气温，多带一件外套」或「看了日程，提前十分钟出门」。连续三天没有帮自己或群里的任何人做一件事，就把这份简报删掉：先停用唯一的触发器，确认第二天不再发送，再清理这次专用的配置。群里有别的任务共用同一个机器人时，保留那些任务使用的配置，只撤掉这份简报的定时入口。

决定保留时，从一天里最明显的一个问题入手。看天气却老想知道降雨时段，就换内容。自己每天用，别人也有同样需求，才考虑加人。几个人每天看完都会跑去打开同一份清单，先考虑加一个能跳转的链接。每次只改一项，给自己留一条昨天的消息作对照。这样明天反馈内容太长或者发错了群时，你能知道刚才动了什么。

### 三个可选的升级方向

- **换内容**。把天气改成早高峰降雨概率，或把一行待办换成当天截止事项。换前先单独取数，标好时间段和单位。旧内容没人用就删掉一行，保持手机一眼看完。字段缺失时仍要有一句清楚的解释。
- **加人**。先确认哪些内容适合给对方看、他们希望几点收到。新增目标群时，到新群配置对应机器人，先手动验证一条不含私事的消息。给两个群发的时候分别核对状态，免得一边失败，另一边的成功让你以为都发到了。
- **加交互**。先在有明确答案的位置放一个跳转入口，例如去看待办清单；让使用者能从简报顺着点过去。飞书自定义机器人的卡片支持链接跳转。想在群里点按钮后更新任务状态，需要使用支持回调的应用机器人，再单独处理身份和权限。

{{deliverable:{"key":"briefing-next","name":"我想做的下一步","format":"single","required":true,"prompt":"保留、调整或停掉简报，你现在准备做哪一项？","acceptance":"选一项你准备实际验证的动作。","options":["换一项内容","先邀请一位读者","加一个跳转链接","继续观察","停用并删掉这份简报"]}}}

最后把手机上现在看到的简报压成一句好记的话。它可以是「星期一，上海 18 °C，09:30 碰头，午饭前发稿」，也可以是「每天九点提醒我第一件该做的事」。先按实际内容写，未来想接入的字段留到真跑通时再加。看一句话里有没有可行动的信息：是需要出门、需要开会，还是需要把一项任务排在前面。哪一部分让你不用再翻一次手机，就把它留下。

如果你准备继续用，记下自己以后会在哪儿看任务是否还在运行。改云端仓库、换电脑或更换群机器人后，都可能需要重新手发和做一次三分钟测试。下一次调整之前，先拿现在这一句当对照。以后只剩「今天又发了一条」能概括时，就用三天的使用记录决定是否继续留着。已经决定停用的人也可以在作业里写关掉前最后一条简报的样子。

- **自查一句话**。给同一个群的读者看，他知道这是哪天的、哪件事与他有关吗？如果一句话必须把内部会议名或朋友姓名都抄下来才能解释，可以换成自己看得懂的简称。
- **自查下一次触发**。保留时看是否只剩唯一的正式入口，停用时看它是否还列着下一次运行。用实际记录回答，有需要时再改，避免留下两个同名任务让手机收到重复消息。

{{deliverable:{"key":"current-briefing","name":"我现在的简报长这样","format":"short","required":true,"prompt":"用一句话写出你实际收到的这份简报，可以替换私人细节。","acceptance":"至少有一项真实内容，能看出这条消息平时提醒你什么。"}}}

明早九点，按平时的方式打开手机。你能从那条消息里省下一次翻找，它就完成了今天的工作。

## 素材出处

- 飞书开放平台《自定义机器人使用指南》，用于核对文本、富文本、消息卡片、发送返回及关键词、签名和 IP 白名单设置。[官方文档](https://open.feishu.cn/document/client-docs/bot-v3/add-custom-bot?lang=zh-CN)
- Microsoft Learn《Daily Trigger Example》和 `schtasks create`，用于核对任务计划程序的一次、每日触发与操作设置。[每日触发](https://learn.microsoft.com/en-us/windows/win32/taskschd/daily-trigger-example--xml-) · [任务计划程序命令](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/schtasks-create)
- Apple 的 `launchd.plist(5)` 手册页和《Creating Launch Daemons and Agents》，用于核对用户级任务、参数和按日历触发的行为；登记命令见本机 `man launchctl)。[手册页](https://github.com/apple-oss-distributions/launchd/blob/main/man/launchd.plist.5) · [Apple 开发文档](https://developer.apple.com/library/archive/documentation/MacOSX/Conceptual/BPSystemStartup/Chapters/CreatingLaunchdJobs.html)
- Cronie 的 `crontab(5)` 手册页，用于核对用户任务表的分钟、小时、命令与文件格式。[手册页](https://github.com/cronie-crond/cronie/blob/master/man/crontab.5)
- GitHub Docs 的 `schedule` 触发器与计费用量文档，用于核对默认分支、UTC、调度延迟与托管运行器用量。[schedule](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) · [计费与用量](https://docs.github.com/en/actions/concepts/billing-and-usage)
- Open-Meteo 的天气预报 API、使用条款与开放端点用量说明，用于核对经纬度、当前气温字段和使用条件。[天气 API](https://open-meteo.com/en/docs) · [使用条款](https://open-meteo.com/en/terms) · [用量与方案](https://open-meteo.com/en/pricing)
