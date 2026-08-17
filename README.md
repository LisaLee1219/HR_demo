# Talent Spec Clarifier

一个可直接交付和演示的招聘画像澄清 Demo。它把 Hiring Manager 的模糊描述逐层转化为可观察、可验证的 Talent Specification，并用同一套标准对候选人进行证据化排序。

在线演示：[https://lisalee1219.github.io/HR_demo/](https://lisalee1219.github.io/HR_demo/)

## 演示内容

- 模糊词检测：识别“聪明、好奇、ownership、对 AI 敏感”等主观表达
- 三层语义下钻：Adjective → Competency → Behavior → Evidence
- Talent Spec：岗位使命、能力维度、权重、Must Have / Nice to Have / Not Relevant
- 候选人筛选：Evidence Fit / Potential Fit / Confidence 三维评分
- 简历证据地图：展示原始简历，对关键原文进行能力高亮、AI 批注和证据缺口提示
- 证据透明：明确展示简历证据、证据不足项和针对性面试问题

项目默认启用确定性的 Demo 数据，不需要 Coze 账号、模型密钥或外网即可完整演示。

## 快速启动

要求：Node.js 20+、pnpm 9+。

```bash
pnpm install
pnpm dev
```

打开 [http://localhost:5000](http://localhost:5000)。

生产构建与启动：

```bash
pnpm build
pnpm start
```

## 推荐演示路径（约 3–5 分钟）

1. 首页进入“制作招聘画像”。
2. 点击“填入推荐演示案例”，再点“开始澄清”。
3. 可选择若干选项展示下钻；为控制时间，可点“演示模式：直接查看完整画像”。
4. 在 Talent Spec 页解释能力权重、行为信号与 Not Relevant，然后点“用这个 Spec 批量筛选候选人”。
5. 点击“加载示例简历”，再点“开始智能匹配”。
6. 对比三位候选人的排名、证据、置信度和面试问题。

也可以从首页直接进入“批量候选人筛选”；招聘标准已预填，加载示例简历即可演示。

## 数据模式

默认配置：

```env
DEMO_MODE=true
```

此模式的所有结果均为产品演示用途的虚构数据，结果稳定、可重复。接口路径和响应结构与真实模型模式保持一致。

如需恢复 Coze LLM 调用，设置：

```env
DEMO_MODE=false
```

真实模式依赖 `coze-coding-dev-sdk` 的运行环境和鉴权配置。建议在接入生产模型前增加输入输出 schema 校验、超时重试、日志脱敏和招聘合规审核。

## 交付检查

```bash
pnpm ts-check
pnpm lint:build
pnpm lint:style
pnpm build
```

## 关键目录

```text
src/app/                     页面与 API Routes
src/components/              四步演示界面
src/lib/demo-data.ts         统一演示数据与模拟结果
src/lib/llm-client.ts        真实 LLM 接入边界
src/store/app-context.tsx    会话状态
src/types/talent-spec.ts     核心数据模型
```

## 说明

- 示例候选人、公司和履历均为虚构，仅用于产品展示。
- 当前 Demo 不持久化用户输入，刷新页面会重置会话。
- 简历内容只在当前请求中用于生成结果；Demo 模式不会发送到第三方模型。
