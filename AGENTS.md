# 项目上下文

## 产品概述

Talent Spec Clarifier — 招聘画像澄清 Agent Demo。

将 HR / Hiring Manager 模糊、直觉化的招聘描述（如"聪明、好奇、年轻"），通过 AI 逐层下钻澄清，转化为结构化、可观察、可验证的 Talent Specification，并用于候选人证据化匹配。

**核心价值主张**：
- Before: "Find me smart, curious AI PMs."
- After: "What does 'smart and curious' actually mean for this job?"

## 版本技术栈

- **Framework**: Next.js 16 (App Router)
- **Core**: React 19
- **Language**: TypeScript 5
- **UI 组件**: shadcn/ui (基于 Radix UI)
- **Styling**: Tailwind CSS 4
- **图表**: Recharts
- **LLM**: coze-coding-dev-sdk (Doubao Seed 2.0 Pro)
- **状态管理**: React Context + useReducer

## 核心方法论：三层画像模型

```
Layer 1 — Abstract Preference（抽象偏好词）
  如：聪明、好奇、年轻、有 ownership
         ↓
Layer 2 — Competency（能力维度）
  如：Problem Framing、Learning Agility、Exploratory Curiosity
         ↓
Layer 3 — Behavioral Evidence（行为证据）
  如：是否重新定义过问题？是否有 side project？能否解释 trade-off？
```

转换公式：**Adjective → Competency → Behavior → Evidence**

## 目录结构

```
├── public/                          # 静态资源
├── src/
│   ├── app/
│   │   ├── api/                     # 后端 API 路由
│   │   │   ├── clarify/
│   │   │   │   ├── detect/route.ts         # POST 检测模糊词 + 生成初步问题
│   │   │   │   ├── drilldown/route.ts      # POST 逐层下钻澄清
│   │   │   │   ├── generate-spec/route.ts  # POST 生成完整 Talent Spec
│   │   │   │   └── counterfactual/route.ts # POST 反事实对比（pairwise）
│   │   │   └── match/
│   │   │       └── candidate/route.ts      # POST 候选人简历匹配
│   │   ├── globals.css              # 全局样式 + 自定义动画
│   │   ├── layout.tsx               # 根布局
│   │   └── page.tsx                 # 主页面（四步骤单页应用）
│   ├── components/
│   │   ├── ui/                      # Shadcn UI 组件库
│   │   ├── step-indicator.tsx       # 四步骤进度指示器
│   │   ├── input-step.tsx           # Step 1: 输入模糊招聘描述
│   │   ├── clarify-step.tsx         # Step 2: 交互式澄清
│   │   ├── spec-step.tsx            # Step 3: Talent Spec 展示（雷达图+维度）
│   │   └── match-step.tsx           # Step 4: 候选人匹配分析
│   ├── lib/
│   │   ├── llm-client.ts            # LLM 客户端 + 系统 Prompt
│   │   └── utils.ts                 # 通用工具函数
│   ├── store/
│   │   └── app-context.tsx          # 全局状态管理（Context + Reducer）
│   └── types/
│       └── talent-spec.ts           # 三层画像模型类型定义
├── DESIGN.md                        # 设计规范
├── next.config.ts
├── package.json
└── tsconfig.json
```

## 功能模块

### 1. 模糊词检测 (Ambiguity Detector)
- API: `POST /api/clarify/detect`
- 输入：自然语言招聘描述
- 输出：识别出的模糊词列表（带模糊度评分、敏感词标记）+ 初步澄清问题

### 2. 逐层澄清 (Persona Clarifier)
- API: `POST /api/clarify/drilldown`
- 支持多层下钻（默认 3 层）
- 每层根据用户选择生成更具体的问题
- 达到最大深度后生成能力维度定义

### 3. Talent Spec 生成器
- API: `POST /api/clarify/generate-spec`
- 整合所有澄清结果
- 归一化权重、生成使命描述、Must Have / Nice to Have / Not Relevant

### 4. 反事实澄清 (Counterfactual Clarification)
- API: `POST /api/clarify/counterfactual`
- 生成成对对比候选人
- 通过 pairwise preference elicitation 挖掘真实招聘标准

### 5. 候选人证据化匹配 (Evidence-based Matcher)
- API: `POST /api/match/candidate`
- 框架：Trait → Evidence → Strength → Confidence
- 三维评分：Evidence Fit / Potential Fit / Confidence
- 证据不足时明确标注 "Insufficient Evidence"
- 生成针对性面试问题

## 包管理规范

**仅允许使用 pnpm** 作为包管理器。
- 安装依赖：`pnpm add <package>`
- 安装开发依赖：`pnpm add -D <package>`

## 开发规范

### 编码规范
- TypeScript strict 模式
- 禁止隐式 `any` 和 `as any`
- 优先复用当前作用域变量

### LLM 调用规范
- 所有 LLM 调用必须在后端（API Route）进行
- 默认使用 `doubao-seed-2-0-pro-260215` 模型
- 结构化输出使用 JSON code block 格式
- 客户端流式输出优先（本项目以结构化 JSON 为主，使用 invoke）

### Hydration 问题防范
- 动态数据使用 'use client' + useEffect + useState
- 禁止非法 HTML 嵌套

### 设计规范
- 主色：深靛蓝 + 琥珀金强调色
- 背景：米白偏暖（paper质感）
- 动画：cubic-bezier(0.4, 0, 0.2, 1) 平滑过渡
- 详细见 `DESIGN.md`

## API 接口清单

| 接口 | 方法 | 功能 |
|------|------|------|
| `/api/clarify/detect` | POST | 检测模糊词 + 生成澄清问题 |
| `/api/clarify/drilldown` | POST | 逐层下钻澄清 |
| `/api/clarify/generate-spec` | POST | 生成完整 Talent Spec |
| `/api/clarify/counterfactual` | POST | 生成反事实对比候选人 |
| `/api/match/candidate` | POST | 候选人简历匹配分析 |
