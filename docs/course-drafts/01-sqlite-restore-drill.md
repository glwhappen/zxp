---
title: "SQLite 备份恢复演练：把副本还原到新库"
summary: "用一张练习表跑通在线备份、隔离恢复与数据核对。"
category: "编程开发"
tags: [SQLite, 备份, 恢复]
level: "入门"
audience: "用单文件数据库保存个人工具数据的开发者"
prerequisites: "能使用终端和创建文件；只操作新建的练习库。"
mode: "Agent 可执行版"
---

## 关卡 1 ｜ 建一份可核对的源库
- 一句话目标：创建处于预写日志模式的练习库和两行样本。
- 前置：无
- 学会标准：确认日志模式为 `wal`，并查到两行约定样本。

### 教程

装好 SQLite 命令行工具 `sqlite3`；Debian 或 Ubuntu 使用 `sudo apt install sqlite3`。课程用 SQLite 3.45.1 核对过。打开终端，保留这个终端供后续关卡继续使用：

```sh
sqlite3 --version
lab=$(mktemp -d)
cd "$lab"
sqlite3 source.sqlite <<'SQL'
PRAGMA journal_mode=WAL;
CREATE TABLE tasks(id INTEGER PRIMARY KEY, title TEXT NOT NULL);
INSERT INTO tasks VALUES (1,'午休'),(2,'复盘');
SELECT * FROM tasks ORDER BY id;
SQL
```

预期输出为 `wal`、`1|午休` 和 `2|复盘`。这三行分别用来确认日志模式、第一条记录和第二条记录。不要用终端提示符后的当前路径来猜数据库位置：用 `pwd` 核对刚创建的练习目录，再用 `ls source.sqlite` 确认文件就在该处。若提示表已存在，重新创建一个练习目录，不要对已有业务库执行脚本。若 `sqlite3` 找不到，先确认安装完成。验收时重新只读查询，不要重跑建表或插入语句。

```sh
sqlite3 -readonly source.sqlite 'PRAGMA journal_mode; SELECT * FROM tasks ORDER BY id;'
```

```prompt 让 AI 建立并验收练习源库
仅在本关新建的练习目录执行建库步骤。然后运行关卡末尾交付前的只读命令，保留实际的三行标准输出。若建表提示已存在，另建练习目录从头开始；不要打开业务库，没有真实输出就报告失败。
```

{{deliverable:{"key":"sqlite-source","name":"源库基线","format":"output","prompt":"粘贴只读验收命令的三行实际输出。","acceptance":"第一行为 wal，其余两行为 1|午休 和 2|复盘。","required":true}}}

保留本终端和工作目录，下一关需要其中的源库。

## 关卡 2 ｜ 做副本，再让源库继续变化
- 一句话目标：用 SQLite 自带备份命令形成独立快照。
- 前置：第 1 关
- 学会标准：备份只保留前两行；源库已增加第三行。

### 教程

继续在上一关的目录里执行。不要拿正在写入的库只复制一个主文件来代替备份，预写日志里可能还有已提交的修改。

```sh
sqlite3 source.sqlite '.backup snapshot.sqlite'
sqlite3 source.sqlite "INSERT INTO tasks VALUES (3,'备份后新增'); SELECT COUNT(*) FROM tasks;"
sqlite3 -readonly snapshot.sqlite 'SELECT COUNT(*) FROM tasks;'
```

计数应先是 `3`、再是 `2`。先备份再写入是本关的关键：如果顺序反了，副本虽然能打开，却不是预期恢复点。分别检查两个数据库文件的实际内容，不要把同一个路径执行两次当作对比。把命令输出记录成「源库行数、副本行数」两项，供恢复时核对。如果出现 `database is locked`，先结束自己在练习目录开启的未提交事务再重试，不要删除日志文件解锁。不要重跑第三行插入语句，主键 3 已经写入；若顺序错了，请到新的练习目录重跑第 1 关，不要篡改副本凑数。

```sh
sqlite3 -readonly source.sqlite 'SELECT COUNT(*) FROM tasks;'
sqlite3 -readonly snapshot.sqlite 'SELECT COUNT(*) FROM tasks;'
```

```prompt 让 AI 对照两个恢复点
在当前练习目录先备份，再向源库写入第三条。按验收命令顺序读取两个计数，交实际输出并说明备份先于新增。结果不对时停止下一关，另建目录重新演练，不删日志、不改造副本。
```

{{deliverable:{"key":"sqlite-isolated-copy","name":"源库和副本对照","format":"output","prompt":"贴两条计数命令的实际输出，再写一行说明为什么两者不同。","acceptance":"源库为 3，副本为 2，并说明先备份后新增。","required":true}}}

把这份副本留作第 3 关恢复输入，不再对它写入。

## 关卡 3 ｜ 在新文件里恢复并验收
- 一句话目标：恢复到绝不会覆盖源库的位置，然后检查结构和业务数据。
- 前置：第 2 关
- 学会标准：恢复库的完整性检查为 `ok`，且只恢复出第 1、2 行。

### 教程

把备份恢复到新目录，避免误覆盖正在使用的数据。新文件能打开不等于恢复成功，要同时比对预期行。

```sh
restore_dir=$(mktemp -d "$PWD/restore.XXXXXX")
sqlite3 "$restore_dir/restored.sqlite" '.restore snapshot.sqlite'
sqlite3 -readonly "$restore_dir/restored.sqlite" 'PRAGMA integrity_check; SELECT * FROM tasks ORDER BY id;'
sqlite3 -readonly source.sqlite 'SELECT COUNT(*) FROM tasks;'
```

应依次看到 `ok`、`1|午休`、`2|复盘`、`3`。第一行只检查数据库本身能否通过完整性校验，并不能证明恢复到了正确时点；中间两行验证业务内容，末行则证明原库没有被覆盖。核对完三个条件再保留报告。如果样本不符，先对照上一关的两个计数，检查选中的备份是否来自本次练习。如果完整性检查不是 `ok`，保留原件并换一份已知良好的副本，不用失败的恢复文件替换源库。需要重试时只用新的恢复目录。

```prompt 让 AI 写出恢复验收报告
用第 2 关的副本恢复到新目录，不覆盖任何已有文件。执行完整性检查和行查询，交实际输出；明确标出恢复库与源库各自的结果。任一检查失败时停止，不输出伪造的成功报告。
```

{{deliverable:{"key":"sqlite-restore-report","name":"恢复检查报告","format":"output","prompt":"粘贴完整性检查、恢复出的两行与源库行数。","acceptance":"结果依次是 ok、1|午休、2|复盘、3。","required":true}}}

结束前保留报告与副本路径；不要把恢复文件换回源库。

## 素材出处

- `/root/.openclaw/workspace/memory/服务器备份与监控.md`：备份分层、数据库快照与逻辑备份的区分。
- 本课的演练数据库、表及样本为独立构造，不使用实际业务数据。
