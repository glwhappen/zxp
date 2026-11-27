---
title: "Docker Compose 配置预检：不启动容器也能查错"
summary: "用最小配置复现变量缺失，验证修复后的配置，再对照可审阅的变更。"
category: "编程开发"
tags: [Docker Compose, 配置, 运维]
level: "入门"
audience: "接手 Compose 项目、想在启动前核对配置的开发者"
prerequisites: "能使用终端和编辑文本；无需启动 Docker 守护进程。"
mode: "Agent 可执行版"
---

## 关卡 1 ｜ 离线读出服务清单
- 一句话目标：写出一份最小配置，检查声明的服务名。
- 前置：无
- 学会标准：`config --services` 输出 `web`，没有拉取镜像或创建容器。

### 教程

安装带 Docker Compose 的 Docker Desktop，或在 Linux 安装 Docker CLI 和 Compose 插件（Docker 软件源的包名为 `docker-compose-plugin`）。本课用 Docker Compose v5.1.4 核对；只执行读取配置的命令。打开终端，后续沿用同一目录：

```sh
docker compose version
lab=$(mktemp -d)
cd "$lab"
cat > compose.yaml <<'YAML'
services:
  web:
    image: nginx:1.27-alpine
YAML
docker compose -f compose.yaml config --services
```

应看到 `web`。命令先解析 YAML，再从服务定义中列出名字；它不读取运行中的容器，因此不需要启动 Docker 服务。若 `compose` 不识别，检查插件是否安装；若提示找不到配置，确认当前目录有 `compose.yaml`。这里的镜像标签只是配置字符串，不需要从仓库下载。遇到缩进错误，检查服务名和镜像字段是否分别比上一级多两个空格，不要换成制表符。

```prompt 让 AI 预检服务定义
在新建目录生成上面的 compose.yaml，只运行版本和 config --services 两条查询，不启动容器、不拉取镜像。输出实际版本行和服务名；如果插件或文件缺失，停止并报告，不用其他项目代替。
```

{{deliverable:{"key":"compose-service-list","name":"预检服务清单","format":"output","prompt":"贴实际版本行和 config --services 的输出。","acceptance":"服务清单恰好只有 web。","required":true}}}

保留这个目录，下一关需要重写同一份练习配置。

## 关卡 2 ｜ 让缺少的变量明确报错
- 一句话目标：把镜像标签改为必填变量，重现并修复一次配置错误。
- 前置：第 1 关
- 学会标准：空变量检查失败且指出变量名，补齐变量后检查通过。

### 教程

```sh
cat > compose.yaml <<'YAML'
services:
  web:
    image: "nginx:${ZXP_DRILL_IMAGE_TAG:?请设置镜像标签}"
YAML
ZXP_DRILL_IMAGE_TAG= docker compose -f compose.yaml config --quiet
echo "退出码：$?"
ZXP_DRILL_IMAGE_TAG=1.27-alpine docker compose -f compose.yaml config --quiet
echo "退出码：$?"
```

第一条检查是故意失败；终端若启用了遇错退出，在未启用该设置的终端里单独运行。预期先看到变量名及非零退出码，再看到退出码 `0`。`--quiet` 通过时不打印配置。一定要在每次检查后立即读取退出码；先执行了别的命令就会丢掉原结果。若缺变量时仍通过，检查模板是否仍有原来的固定镜像标签，或者变量名是否写错。给变量赋值只影响这一条命令，不需要改本机环境。不要在命令行写真实凭据。重试时先用空值重现失败，才能证明检查确实有效。

```prompt 让 AI 核对失败和修复
仅修改练习目录的配置。按本关步骤分别以空值和有效标签运行 config --quiet，每次立即保存退出码。交原始的关键报错和两次数字。如果空值未失败，检查模板后重跑，不把未重现的失败写进报告。
```

{{deliverable:{"key":"compose-required-variable","name":"变量校验记录","format":"output","prompt":"贴指向变量名的报错和修复前后两次退出码。","acceptance":"报错点名 ZXP_DRILL_IMAGE_TAG；第一次非 0，第二次为 0。","required":true}}}

不需要持久化变量；下一关的命令会显式给出标签。

## 关卡 3 ｜ 核对合并配置是否只改一处
- 一句话目标：比较基础配置与叠加文件的解析结果。
- 前置：第 2 关
- 学会标准：差异只新增端口映射，目标容器端口为 80、主机地址为回环地址。

### 教程

```sh
cat > local.yaml <<'YAML'
services:
  web:
    ports:
      - "127.0.0.1:8080:80"
YAML
ZXP_DRILL_IMAGE_TAG=1.27-alpine docker compose -p config-drill -f compose.yaml config > base.yaml
ZXP_DRILL_IMAGE_TAG=1.27-alpine docker compose -p config-drill -f compose.yaml -f local.yaml config > merged.yaml
diff -u base.yaml merged.yaml
```

预期新增 `host_ip: 127.0.0.1`、`target: 80` 和 `published: "8080"`；`diff` 找到差异时退出码是 `1`，不是运行故障。没有差异时，检查第二条命令是否含 `-f local.yaml`。如果两份输出里的网络名也不同，核对两条命令是否使用同一个项目名。这一步不会检查端口占用，因为没有启动容器；实际项目的解析结果还可能含敏感变量，不要上传未经检查的完整输出。回退时只使用未叠加覆盖文件的第一条检查，确认基础配置不带端口。

```prompt 让 AI 对比合并结果
依课文生成 base.yaml、merged.yaml 并运行 diff -u。只取端口变更的差异，不运行 up。若出现无关改动，核对项目名和文件顺序后重跑；两次 YAML 生成失败则不以空文件充当验收。
```

{{deliverable:{"key":"compose-port-diff","name":"端口配置差异","format":"output","prompt":"贴 diff 中新增的端口段，再写一句是否真的监听了端口。","acceptance":"新增 127.0.0.1、目标端口 80、发布端口 8080；没有启动容器。","required":true}}}

保留这段差异向同伴说明改动，不必启动任何服务。

## 素材出处

- `/root/.openclaw/workspace/memory/Docker与容器运维手册.md`：Compose 管理方式与配置迁移场景。
- `/root/.openclaw/workspace/memory/服务器备份与监控.md`：保存 Compose 解析后配置的做法。
