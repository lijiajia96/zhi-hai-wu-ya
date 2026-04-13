<div align="center">

# 🌊 职海无涯

**AI 职业导航系统 · 人生航线规划师**

[![React](https://img.shields.io/badge/React-18-blue)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18-green)](https://nodejs.org/)
[![Ollama](https://img.shields.io/badge/Ollama-qwen3.5-purple)](https://ollama.ai/)
[![License](https://img.shields.io/badge/license-MIT-yellow.svg)](LICENSE)

<p align="center">
  <img src="screenshots/hero.png" alt="职海无涯首页" width="800" style="border-radius: 12px; box-shadow: 0 8px 32px rgba(0,0,0,0.1);">
</p>

</div>

---

## 📋 目录

- [✨ 功能演示](#-功能演示)
- [🚀 本地部署](#-本地部署)
- [🛠 技术栈](#-技术栈)
- [📁 项目结构](#-项目结构)
- [🔧 配置说明](#-配置说明)
- [❓ 常见问题](#-常见问题)
- [📸 截图预览](#-截图预览)

---

## ✨ 功能演示

### 🎯 核心功能

| 功能模块 | 描述 | 截图 |
|---------|------|------|
| **🧭 人生路线图** | AI 绘制职业登山路线图，小人沿 30° 斜坡动态攀登 | [查看截图](#-人生路线图) |
| **📄 简历时光机** | 版本管理 + 结构化表格对照查看 | [查看截图](#-简历时光机) |
| **💰 窝囊费计算器** | Offer 动态对比表格 + AI 智能决策分析 | [查看截图](#-窝囊费计算器) |
| **💬 聊聊人生** | AI 职业教练流式对话，Markdown 实时渲染 | [查看截图](#-聊聊人生) |

---

## 🚀 本地部署

### 0️⃣ 环境要求

确保你的系统已安装：

| 依赖 | 版本要求 | 下载地址 |
|------|---------|---------|
| **Node.js** | >= 18.0 | https://nodejs.org/ |
| **Ollama** | >= 0.1 | https://ollama.com/ |
| **Git** | Any | https://git-scm.com/ |

---

### 1️⃣ 克隆项目

```bash
git clone https://github.com/your-username/zhi-hai-wu-ya.git
cd zhi-hai-wu-ya
```

---

### 2️⃣ 安装依赖

> ⚠️ **重要提醒**: 必须分别安装**前端**和**后端**两部分的依赖！

---

#### 🔴 第一步：安装后端依赖（必须执行！）

```bash
# 进入后端目录
cd backend

# 安装后端依赖（express/prisma/ollama/pdf解析等）
npm install

# 安装完成后返回项目根目录
cd ..
```

✅ 后端依赖包括：Express、Prisma、SQLite、PDF解析、Word解析、dotenv等

---

#### 🟢 第二步：安装前端依赖

```bash
# 在项目根目录执行
npm install
```

✅ 前端依赖包括：React、Ant Design、Tailwind CSS、axios等

---

### 📦 完整依赖清单说明

> 执行 `npm install` 后会自动安装以下依赖，**无需手动单独安装**

#### 🎨 前端核心依赖

| 依赖包 | 用途 | 版本 |
|--------|------|------|
| **react** + **react-dom** | React 前端框架 | ^18 |
| **typescript** | TypeScript 类型安全 | ^5 |
| **vite** | 前端构建工具 | ^5 |
| **antd** | Ant Design 5 组件库 | ^5 |
| **tailwindcss** | Tailwind CSS 样式框架 | ^4 |
| **axios** | HTTP 网络请求 | ^1 |
| **react-markdown** | Markdown 渲染组件 | ^10 |
| **@ant-design/icons** | Ant Design 图标库 | ^5 |

#### 🖥 后端核心依赖

| 依赖包 | 用途 | 版本 |
|--------|------|------|
| **express** | Node.js Web 框架 | ^4 |
| **prisma** | ORM 数据库框架 | ^5 |
| **sqlite3** | SQLite 嵌入式数据库 | ^5 |
| **axios** | 调用 Ollama AI 服务 | ^1 |
| **cors** | 跨域资源共享 | ^2 |
| **multer** | 文件上传处理 | ^1 |
| **pdf-parse** | PDF 简历解析 | ^1 |
| **mammoth** | Word (docx) 简历解析 | ^1 |
| **dotenv** | 环境变量配置加载 | ^16 |
| **nodemon** | 开发模式热重载 | ^3 |
| **typescript** + **ts-node** | TypeScript 运行时 | ^5 |

---

### 3️⃣ 初始化数据库

> ✅ **执行前确认**: 你已经执行 `cd backend && npm install` 安装了后端依赖

```bash
# 必须在 backend 目录下执行
cd backend
npx prisma generate
npx prisma migrate dev --name init
```

✅ 执行完成后，会在 `backend/prisma/` 目录下生成 `dev.db` SQLite 数据库文件。

---

### 4️⃣ 启动 Ollama AI 服务

> **重要**: AI 解析和对话功能需要 Ollama 服务支持

```bash
# 1. 拉取 qwen3.5 模型（约 70GB，首次执行需要）
ollama pull qwen3.5:122b

# 2. 启动 Ollama 服务
ollama serve
```

💡 **提示**: 如果没有 GPU 资源，可以使用 qwen3.5:7b 等小模型，修改 `backend/.env` 中的 `OLLAMA_MODEL` 配置即可。

---

### 5️⃣ 启动应用服务

> ✅ **启动前检查清单**:
> 1. ✅ 已执行 `cd backend && npm install` （后端依赖）
> 2. ✅ 已执行 `npm install` （前端依赖，根目录下）
> 3. ✅ Ollama 服务已启动

```bash
# ==================== 启动后端服务 (端口 8000) ====================
# 新开一个终端
cd backend
npm run dev

# ✅ 成功后首先会显示配置：
# =====================================
#   🚀 职海无涯 - 配置加载完成
# =====================================
# 📡  服务器端口: 8000
# 🤖  Ollama地址: http://localhost:11434

# ✅ 最终显示：
# 🚀 Server is running on http://localhost:8000
```

```bash
# ==================== 启动前端服务 (端口 3000) ====================
# 再新开一个终端
npm run dev

# ✅ 成功后显示：
# ➜  Local:   http://localhost:3000/
```

---

### 6️⃣ 访问应用

🎉 部署完成！在浏览器中打开：

| 服务 | 地址 |
|------|------|
| **🌐 前端应用** | http://localhost:3000 |
| **🔌 后端 API** | http://localhost:8000 |
| **📄 API 文档** | http://localhost:8000/api-docs |

---

## 🛠 技术栈

### 前端

| 技术 | 版本 | 用途 |
|------|------|------|
| **React** | 18 | 前端框架 |
| **TypeScript** | 5 | 类型安全 |
| **Vite** | 5 | 构建工具 |
| **Ant Design** | 5 | UI 组件库 |
| **Tailwind CSS** | 4 | 样式方案 |
| **React Markdown** | 10 | Markdown 渲染 |

### 后端

| 技术 | 版本 | 用途 |
|------|------|------|
| **Node.js** | 18 | 运行时 |
| **Express** | 4 | Web 框架 |
| **Prisma** | 5 | ORM 数据库 |
| **SQLite** | 3 | 嵌入式数据库 |
| **Ollama API** | - | AI 大模型服务 |
| **SSE 流式响应** | - | 流式输出 |

---

## 📁 项目结构

```
zhi-hai-wu-ya/
├── src/
│   ├── App.tsx                    # 主应用组件
│   ├── pages/
│   │   └── Workbench.tsx          # 工作台（所有功能页面）
│   ├── services/
│   │   └── api.ts                 # API 服务封装
│   └── main.tsx                   # 应用入口
├── backend/
│   ├── src/
│   │   ├── index.ts               # 服务入口
│   │   ├── routes/
│   │   │   ├── resume.ts          # 简历上传解析（PDF/Word/TXT）
│   │   │   ├── chat.ts            # AI 对话（流式 SSE）
│   │   │   └── milestone.ts       # 里程碑数据持久化
│   │   └── services/
│   │       ├── ollamaService.ts   # Ollama AI 服务
│   │       └── db.ts              # Prisma 数据库服务
│   ├── prisma/
│   │   ├── schema.prisma          # 数据库模型定义
│   │   └── dev.db                 # SQLite 数据库文件
│   ├── uploads/                   # 简历文件存储
│   └── package.json
├── screenshots/                    # 项目截图目录
│   ├── hero.png
│   ├── roadmap.png
│   ├── timeline.png
│   ├── salary.png
│   └── chat.png
└── package.json
```

---

## 🔧 配置说明

> ✅ **重要更新**: 所有可配置项已提取到独立配置文件，无需修改源代码！

---

### 📋 快速配置（推荐）

#### 1. 后端配置

复制模板文件并修改：

```bash
# 进入后端目录
cd backend

# 复制环境变量模板
cp .env.example .env
```

然后编辑 `backend/.env` 文件：

```env
# ==============================================
# 服务器配置
# ==============================================
PORT=8000                      # 后端服务端口
NODE_ENV=development           # 运行环境
CORS_ORIGIN=http://localhost:3000  # 跨域白名单

# ==============================================
# Ollama AI 服务配置（最常修改）
# ==============================================
# Ollama 服务地址
# - 本机部署: http://localhost:11434
# - 远程服务器: http://你的服务器IP:11434
OLLAMA_BASE_URL=http://localhost:11434

# 默认使用的大模型
# - 大模型: qwen3.5:122b
# - 小模型: qwen3.5:7b
OLLAMA_MODEL=qwen3.5:122b

# ==============================================
# 数据库配置
# ==============================================
DATABASE_URL="file:./prisma/dev.db"

# ==============================================
# 文件上传配置
# ==============================================
MAX_UPLOAD_SIZE=50  # 单文件大小限制（MB）
```

#### 2. 前端配置

复制模板文件并修改：

```bash
# 在项目根目录
cp .env.example .env
```

编辑根目录 `.env` 文件：

```env
# 前端开发服务器端口
VITE_PORT=3000

# 后端 API 代理地址
VITE_API_PROXY_TARGET=http://localhost:8000

# API 基础路径
VITE_API_BASE_URL=/api

# Ollama 默认模型
VITE_OLLAMA_MODEL=qwen3.5:122b
```

---

### 🔧 配置文件清单

| 位置 | 配置文件 | 说明 |
|------|---------|------|
| 🎨 **前端** | `/.env` | 开发端口、API 代理地址 |
| ⚙️ **前端** | `/src/config.ts` | 应用全局配置（类型安全） |
| 🖥 **后端** | `/backend/.env` | 端口、Ollama地址、数据库 |
| 🔧 **后端** | `/backend/src/config.ts` | 后端配置加载（类型安全） |

---

### 💡 常见配置场景

#### 场景 1: Ollama 部署在远程服务器

修改 `backend/.env`:
```env
OLLAMA_BASE_URL=http://你的服务器IP:11434
```

#### 场景 2: 端口被占用需要修改

- **前端端口**: 修改根目录 `.env` 中的 `VITE_PORT`
- **后端端口**: 修改 `backend/.env` 中的 `PORT`

#### 场景 3: 使用更小的模型（无GPU）

修改 `backend/.env`:
```env
OLLAMA_MODEL=qwen3.5:7b
```

---

### ✅ 配置生效验证

启动后端服务时，配置信息会自动打印：

```
=====================================
  🚀 职海无涯 - 配置加载完成
=====================================
📡  服务器端口: 8000
🌐  Node环境: development
🤖  Ollama地址: http://localhost:11434
🧠  AI模型: qwen3.5:122b
📦  数据库: file:./prisma/dev.db
=====================================
```

---

## ❓ 常见问题

### Q0: 启动后端提示 "Cannot find module 'express'" 或其他模块缺失

这是因为**没有安装后端依赖**！请确保执行了以下步骤：

```bash
# ✅ 必须进入 backend 目录安装依赖
cd backend
npm install
```

> 💡 注意：项目根目录的 `npm install` 只安装前端依赖，不包含后端依赖！

---

### Q1: 启动后端提示 "端口 8000 被占用"

```bash
# 杀死占用 8000 端口的进程
lsof -ti:8000 | xargs -r kill -9

# 重新启动
cd backend && npm run dev
```

### Q2: AI 功能无法使用，提示网络错误

1. 确认 Ollama 服务已启动：`ollama serve`
2. 确认模型已下载：`ollama list`
3. 检查网络连接是否正常
4. 查看后端日志：`cd backend && npm run logs`

### Q3: 上传简历后一直显示"解析中"

1. 大模型推理需要时间（qwen3.5:122b 约 1-3 分钟）
2. 查看后端日志确认进度：`cd backend && tail -f logs/server.log`
3. 建议使用较小的模型如 qwen3.5:7b 加快速度

### Q4: 数据库初始化失败

```bash
# 删除旧数据库重新初始化
cd backend
rm -rf prisma/dev.db prisma/migrations
npx prisma migrate dev --name init
```

---

## 📸 截图预览

### 🏠 首页 Hero

![首页](screenshots/hero.png)
> 清新渐变设计，居中 Logo + 技术特性展示

---

### 🧭 人生路线图

![人生路线图](screenshots/roadmap.png)
> 🌃 沉浸式星空背景 + 30° 登山斜坡 + 🚶 动态攀登小人动画

---

### 📄 简历时光机

![简历时光机](screenshots/timeline.png)
> 顶部版本时间轴切换 + 左右分栏对照查看
> - 🔵 左侧：结构化里程碑表格
> - 🟢 右侧：简历原文滚动预览

---

### 💰 窝囊费计算器

![窝囊费计算器](screenshots/salary.png)
> - 动态行列：支持新增 Offer 列和对比项行
> - 默认 6 行 3 列：公司 / 岗位 / 工作内容 / 月薪 / 年终 / 补贴
> - 🔥 解决纠结按钮：AI 流式分析，帮你果断做选择！

---

### 💬 聊聊人生

![聊聊人生](screenshots/chat.png)
> - SSE 流式响应输出
> - Markdown 格式实时渲染
> - 聊天记录持久化到数据库

---

<div align="center">

## ⭐ 如果觉得项目不错，欢迎点个 Star 支持！

[![GitHub Stars](https://img.shields.io/github/stars/your-username/zhi-hai-wu-ya.svg?style=social&label=Star)](https://github.com/your-username/zhi-hai-wu-ya)

**职海无涯，AI 作舟 🚢 祝您职场顺利！**

</div>
