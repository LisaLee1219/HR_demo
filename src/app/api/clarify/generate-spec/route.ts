import { NextRequest, NextResponse } from "next/server";
import { DEMO_TALENT_SPEC, isDemoMode } from "@/lib/demo-data";

// POST /api/clarify/generate-spec
// 整合所有澄清结果，生成完整的 Talent Specification
export async function POST(request: NextRequest) {
  try {
    const { originalInput, clarifiedResults } = await request.json();

    if (!originalInput || !clarifiedResults) {
      return NextResponse.json(
        { error: "缺少必要参数" },
        { status: 400 }
      );
    }

    if (isDemoMode()) {
      return NextResponse.json({
        ...DEMO_TALENT_SPEC,
        originalInput,
        clarifiedAt: new Date().toISOString(),
        demo: true,
      });
    }

    const { createLLMClient, CLARIFICATION_SYSTEM_PROMPT, DEFAULT_MODEL } =
      await import("@/lib/llm-client");
    const client = createLLMClient(request.headers);

    const clarifiedSummary = clarifiedResults
      .map(
        (r: {
          preference: { word: string };
          competencies: Array<{
            name: string;
            nameZh: string;
            weight: number;
            definition: string;
            positiveSignals: string[];
          }>;
        }) => {
          const comps = r.competencies
            .map(
              (c) =>
                `${c.name} (${c.nameZh}) - 权重${c.weight}% - ${c.definition}`
            )
            .join("\n  ");
          return `模糊词"${r.preference.word}" 拆解为：\n  ${comps}`;
        }
      )
      .join("\n\n");

    const userPrompt = `请基于以下澄清结果，生成一份完整的 Talent Specification（人才画像规格书）。

原始招聘需求：
""${originalInput}""

经过澄清后的能力维度：
${clarifiedSummary}

请生成一份结构化的 Talent Spec，包含：

1. **title**：岗位名称（根据原始描述推断）
2. **mission**：岗位使命描述（1-2句话，描述这个角色的核心价值）
3. **competencies**：整合后的能力维度列表
   - 归一化权重（所有维度权重加起来 = 100%）
   - 每个维度包含：名称、中文名、权重、定义、正向信号、证据来源
4. **mustHave**：必备条件（3-5 条）
5. **niceToHave**：加分项（3-5 条）
6. **notRelevant**：不相关因素（明确说明哪些因素不应该作为判断标准，如年龄、学校出身等）

输出格式（严格 JSON）：
\`\`\`json
{
  "title": "AI Product Manager",
  "mission": "负责从 AI 技术变化中识别产品机会，并快速将模糊机会转化为可验证的 AI 产品。",
  "competencies": [
    {
      "id": "comp_1",
      "name": "Problem Framing",
      "nameZh": "问题定义",
      "weight": 25,
      "definition": "面对模糊问题时，能够识别真正需要解决的问题，而不是直接接受已有需求。",
      "positiveSignals": [
        "曾经 challenge stakeholder 原始需求",
        "能解释 user request ≠ user problem",
        "能把复杂问题拆解成 hypothesis"
      ],
      "strongEvidence": "用户要求做 AI 搜索，但通过用户访谈发现核心问题实际上是信息归类，因此重新定义产品方向。"
    }
  ],
  "mustHave": [
    "Problem framing 能力",
    "Learning agility"
  ],
  "niceToHave": [
    "B2B 产品经验",
    "基础 coding ability"
  ],
  "notRelevant": [
    "候选人年龄",
    "学校是否名校"
  ]
}
\`\`\`

请确保输出是合法的 JSON 格式。权重加起来必须等于 100。`;

    const response = await client.invoke(
      [
        { role: "system", content: CLARIFICATION_SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      {
        model: DEFAULT_MODEL,
        temperature: 0.3,
      }
    );

    const jsonStr = extractJson(response.content);
    const result = JSON.parse(jsonStr);

    // 验证权重和为 100
    const totalWeight = result.competencies?.reduce(
      (sum: number, c: { weight: number }) => sum + (c.weight || 0),
      0
    );
    if (totalWeight && Math.abs(totalWeight - 100) > 1) {
      console.warn("Weight sum is not 100:", totalWeight);
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Generate spec error:", error);
    return NextResponse.json(
      { error: "生成 Talent Spec 失败，请稍后重试" },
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
