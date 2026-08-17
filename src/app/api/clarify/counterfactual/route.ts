import { NextRequest, NextResponse } from "next/server";
import { isDemoMode } from "@/lib/demo-data";

// POST /api/clarify/counterfactual
// 生成反事实对，通过 pairwise preference 帮助用户澄清自己的真实标准
export async function POST(request: NextRequest) {
  try {
    const { dimension, context, preferenceWord } = await request.json();

    if (!dimension || !preferenceWord) {
      return NextResponse.json(
        { error: "缺少必要参数" },
        { status: 400 }
      );
    }

    if (isDemoMode()) {
      return NextResponse.json({
        id: "cf_demo_1",
        dimension,
        candidateA: {
          description: "大厂 AI 产品经理，流程和协作经验成熟，但主要负责既有产品迭代，缺少主动实验记录。",
          traits: ["大厂经验", "流程成熟", "稳定交付", "主动探索证据较少"],
        },
        candidateB: {
          description: "创业公司产品经理，自己搭建多个 LLM 原型并获得真实用户，但规模化产品经验较少。",
          traits: ["主动探索", "hands-on", "快速实验", "规模化经验较少"],
        },
        question: `哪位候选人更符合你所说的「${preferenceWord}」？为什么？`,
        hint: "这个选择能帮助区分你更看重成熟经验，还是主动探索与快速实践。",
        demo: true,
      });
    }

    const { createLLMClient, CLARIFICATION_SYSTEM_PROMPT, DEFAULT_MODEL } =
      await import("@/lib/llm-client");
    const client = createLLMClient(request.headers);

    const userPrompt = `请设计一组"反事实对比候选人"，用于通过 pairwise preference elicitation（成对偏好启发）帮助 Hiring Manager 澄清他们对"${preferenceWord}"这个特质的真实判断标准。

当前正在澄清的维度：${dimension}
完整招聘上下文：${context || preferenceWord}

## 任务说明

人通常很难描述自己的招聘标准，但很容易比较两个具体的人。
请设计两个形成鲜明对比的虚构候选人 Profile，他们在某个核心维度上有明显差异，但其他方面大致相当。

## 要求

1. **Candidate A 和 Candidate B 必须形成有意义的对比**
   - 他们的差异应该能揭示用户真正看重什么
   - 例如：A 有光鲜背景但缺乏自驱力，B 背景普通但有极强的自学和实验精神

2. **候选人描述要具体、可信**
   - 包含教育背景、工作经历、关键成就
   - 不要太脸谱化，要像真实的简历摘要

3. **引导问题要开放**
   - 不是问"你更喜欢哪个"这么简单
   - 而是问"你认为哪个更符合你说的'XX'？为什么？"

输出格式（严格 JSON）：
\`\`\`json
{
  "id": "cf_1",
  "dimension": "${dimension}",
  "candidateA": {
    "description": "斯坦福计算机毕业，Google PM 3年，负责过1亿DAU的成熟产品，产品判断力强，流程规范。但过去三年没有做过 side project，对新的 AI 技术主要停留在了解层面。",
    "traits": ["名校背景", "大厂经验", "成熟产品经验", "缺乏主动探索", "对新技术偏被动"]
  },
  "candidateB": {
    "description": "普通本科，3年创业公司 PM 经验，从0到1做过两款产品。过去一年自己做了4个 LLM prototype，其中2个有真实用户使用。能清楚解释每个项目为什么成功或失败，但没有大厂规范化经验。",
    "traits": ["自学能力强", "主动探索", "hands-on", "实验精神", "缺乏大厂经验"]
  },
  "question": "你认为哪个候选人更符合你所说的'${preferenceWord}'？",
  "hint": "这能帮助我们理解：在你心中，'${preferenceWord}'更多是指先天智力/背景优势，还是后天的主动学习和探索行为？"
}
\`\`\`

请确保输出是合法的 JSON 格式。两个候选人的对比要有洞察价值。`;

    const response = await client.invoke(
      [
        { role: "system", content: CLARIFICATION_SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      {
        model: DEFAULT_MODEL,
        temperature: 0.7,
      }
    );

    const jsonStr = extractJson(response.content);
    const result = JSON.parse(jsonStr);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Counterfactual error:", error);
    return NextResponse.json(
      { error: "生成反事实对比失败，请稍后重试" },
      { status: 500 }
    );
  }
}

function extractJson(text: string): string {
  const match = text.match(/```(?:json)?\s*\n([\s\S]*?)\n```/);
  if (match) {
    return match[1].trim();
  }
  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1) {
    return text.substring(firstBrace, lastBrace + 1);
  }
  return text.trim();
}
