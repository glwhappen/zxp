---
title: "Docker Compose 配置预检：不启动容器也能查错"
summary: "用最小配置复现变量缺失，验证修复后的配置，再对照可审阅的变更。"
category: "编程开发"
tags: [Docker Compose, 配置, 运维]
level: "入门"
audience: "接手 Compose 项目、想在启动前核对配置的开发者"
prerequisites: "能使用终端和编辑文本；无需启动 Docker 守护进程。"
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

应看到 `web`。若 `compose` 不识别，检查插件是否安装；若提示找不到配置，确认当前目录有 `compose.yaml`。这里的镜像标签只是配置字符串，不需要从仓库下载。

{{submit:answer|交 Compose 版本和服务清单。}}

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

第一条检查是故意失败；终端若启用了遇错退出，在未启用该设置的终端里单独运行。预期先看到变量名及非零退出码，再看到退出码 `0`。`--quiet` 通过时不打印配置。不要在命令行写真实凭据。

{{submit:answer|交变量缺失时的关键报错，以及修复前后的退出码。}}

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

预期新增 `host_ip: 127.0.0.1`、`target: 80` 和 `published: "8080"`；`diff` 找到差异时退出码是 `1`，不是运行故障。没有差异时检查第二条命令是否含 `-f local.yaml`。这一步不会检查端口是否被占用，因为没有启动容器；实际项目的解析结果还可能含敏感变量，不要上传未经检查的完整输出。

{{submit:answer|只交合并结果的端口差异，并解释它有没有真的监听端口。}}

## 素材出处

- `/root/.openclaw/workspace/memory/Docker与容器运维手册.md`：Compose 管理方式与配置迁移场景。
- `/root/.openclaw/workspace/memory/服务器备份与监控.md`：保存 Compose 解析后配置的做法。
