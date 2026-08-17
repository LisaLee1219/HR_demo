import { NextRequest, NextResponse } from "next/server";
import { createDemoMatch, isDemoMode } from "@/lib/demo-data";

// POST /api/match/candidate
// 基于 Talent Spec 匹配单个候选人简历
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { talentSpec, resume, candidateName, specText, dimensions } = body;

    if (!resume) {
      return NextResponse.json(
        { error: "缺少简历内容" },
        { status: 400 }
      );
    }

    if (isDemoMode()) {
      return NextResponse.json(createDemoMatch(candidateName || "候选人", resume));
    }

    const { createLLMClient, CLARIFICATION_SYSTEM_PROMPT, DEFAULT_MODEL } =
      await import("@/lib/llm-client");
    const client = createLLMClient(request.headers);

    // 支持两种输入：完整 talentSpec 对象 或 specText + dimensions
    const specTitle =
      talentSpec?.title ||
      (specText ? "自定义招聘标准" : "招聘画像");
    const specMission = talentSpec?.mission || specText || "";
    const competencies =
      talentSpec?.competencies ||
      (dimensions || []).map((d: Record<string, unknown>, i: number) => ({
        id: `dim_${i}`,
        name: d.name,
        nameZh: d.nameZh || d.name,
        weight: d.weight || 20,
        definition: d.definition || "",
      }));

    const competenciesJson = JSON.stringify(competencies, null, 2);

    const userPrompt = `请基于以下 Talent Spec，对候选人简历进行基于证据的匹配评估。

## Talent Spec

岗位：${specTitle}
使命：${specMission || "（未提供）"}

能力维度：
\`\`\`json
${competenciesJson}
\`\`\`

## 候选人简历

姓名：${candidateName || "未知"}

简历内容：
""${resume}""

## 评估要求

请严格按照 "Trait → Evidence → Strength → Confidence" 的框架进行评估。

**核心原则**：
1. **证据优先**：每个维度的评分必须有简历中的具体证据支撑，不能凭感觉打分
2. **敢于说不知道**：如果某个维度没有足够证据，明确标注 "Insufficient Evidence"，分数设为 null
3. **区分证据分和潜力分**：
   - Evidence Fit：简历中已有明确证据的能力匹配度
   - Potential Fit：有相关信号但需要验证的潜力匹配度
   - Confidence：当前信息的充分程度

## 输出格式（严格 JSON）

\`\`\`json
{
  "candidateName": "${candidateName || "候选人"}",
  "overallScore": 82,
  "evidenceFit": 75,
  "potentialFit": 88,
  "confidence": 70,
  "dimensionScores": [
    {
      "competencyId": "comp_1",
      "name": "Problem Framing",
      "nameZh": "问题定义",
      "score": 9,
      "evidence": [
        "Reframed an enterprise search feature after 12 customer interviews",
        "Led a product pivot from data visualization to insight extraction"
      ],
      "confidence": "high",
      "insufficientEvidence": false
    },
    {
      "competencyId": "comp_2",
      "name": "AI Product Sense",
      "nameZh": "AI产品感觉",
      "score": null,
      "evidence": [],
      "confidence": "low",
      "insufficientEvidence": true,
      "insufficientReason": "简历中没有提到对 hallucination、evaluation、model trade-off 等 AI 产品特有概念的理解"
    }
  ],
  "resumeAnnotations": [
    {
      "id": "ann_1",
      "quote": "必须逐字来自简历原文的短句",
      "competencyId": "comp_1",
      "competencyName": "问题定义",
      "note": "说明这段原文为什么能支撑该能力判断；如果缺少个人贡献或结果，也要明确指出",
      "strength": "strong",
      "kind": "evidence"
    }
  ],
  "evidenceSummary": "整体评估摘要...",
  "insufficientEvidence": ["AI Product Sense"],
  "interviewQuestions": [
    "你提到自己搭过 RAG 产品。如果 retrieval accuracy 和 generation quality 同时出现问题，你会怎么判断问题到底发生在哪一层？",
    "能否举一个你主动 challenge 原始需求的例子？"
  ]
}
\`\`\`

评分规则：
- score：1-10 分，整数；证据不足时为 null
- confidence：high / medium / low
- overallScore：综合匹配度 0-100
- evidenceFit：已有证据支持的匹配度 0-100
- potentialFit：基于信号推断的潜力匹配度 0-100
- confidence：信息充分度 0-100
- insufficientEvidence：维度级布尔值；全局字符串数组（列出证据不足的维度中文名）
- resumeAnnotations：选择 3-6 个最有判断价值的原文片段进行批注；quote 必须逐字出自简历，不得改写
- strength：strong / medium / weak；kind：evidence / gap
- 当简历只写“参与、协助、跟进”且没有个人行动或结果时，可用 kind=gap 标明证据缺口
- interviewQuestions：3-5 个针对性面试问题

请确保输出是合法的 JSON 格式。`;

    const response = await client.invoke(
      [
        { role: "system", content: CLARIFICATION_SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      {
        model: DEFAULT_MODEL,
        temperature: 0.2,
      }
    );

    const jsonStr = extractJson(response.content);
    const result = JSON.parse(jsonStr);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Candidate match error:", error);
    return NextResponse.json(
      { error: "候选人匹配分析失败，请稍后重试" },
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
