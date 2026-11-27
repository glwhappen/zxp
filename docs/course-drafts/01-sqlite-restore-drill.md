---
title: "SQLite 备份恢复演练：把副本还原到新库"
summary: "用一张练习表跑通在线备份、隔离恢复与数据核对。"
category: "编程开发"
tags: [SQLite, 备份, 恢复]
level: "入门"
audience: "用单文件数据库保存个人工具数据的开发者"
prerequisites: "能使用终端和创建文件；只操作新建的练习库。"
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

预期输出为 `wal`、`1|午休` 和 `2|复盘`。若提示表已存在，重新创建一个练习目录，不要对已有业务库执行脚本。若 `sqlite3` 找不到，先确认安装完成。

{{submit:answer|交日志模式和按编号输出的两行样本。}}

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

计数应先是 `3`、再是 `2`。如果出现 `database is locked`，先在练习目录结束其他未提交的写事务再执行备份；不要删除日志文件来解锁。不要重跑第三行插入语句，主键 3 已写入。

{{submit:answer|交源库和副本的行数，并说明为什么副本没有第 3 行。}}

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

应依次看到 `ok`、`1|午休`、`2|复盘`、`3`。如果前两行不符，核对选中的备份是否来自第 2 关；如果完整性检查不是 `ok`，保留原件并换一份已知良好的副本，不用失败的恢复文件替换源库。

{{submit:answer|交完整性检查、恢复出的两行，以及未被覆盖的源库行数。}}

## 素材出处

- `/root/.openclaw/workspace/memory/服务器备份与监控.md`：备份分层、数据库快照与逻辑备份的区分。
- 本课的演练数据库、表及样本为独立构造，不使用实际业务数据。
