import { NextRequest, NextResponse } from "next/server";
import { createDemoDrilldown, isDemoMode } from "@/lib/demo-data";

type LLMClientLike = ReturnType<
  (typeof import("@/lib/llm-client"))["createLLMClient"]
>;

// POST /api/clarify/drilldown
// 根据用户选择的澄清选项，进行下一层的深度澄清
export async function POST(request: NextRequest) {
  try {
    const { preference, question, selectedOptions, currentDepth, maxDepth, fullContext } =
      await request.json();

    if (!preference || !selectedOptions || selectedOptions.length === 0) {
      return NextResponse.json(
        { error: "缺少必要参数" },
        { status: 400 }
      );
    }

    if (isDemoMode()) {
      return NextResponse.json(createDemoDrilldown(preference, currentDepth));
    }

    const { createLLMClient, CLARIFICATION_SYSTEM_PROMPT, DEFAULT_MODEL } =
      await import("@/lib/llm-client");
    const client = createLLMClient(request.headers);

    // 如果已达到最大深度，生成最终的能力维度定义
    if (currentDepth >= maxDepth) {
      return generateCompetencyDimension(
        client,
        preference,
        selectedOptions,
        fullContext
      );
    }

    const selectedLabels = selectedOptions.map((opt: { label: string }) => opt.label).join("、");

    const userPrompt = `我们正在对招聘需求进行逐层澄清。

当前澄清的模糊词："${preference.word}"
上一轮问题：${question}
用户选择了：${selectedLabels}
当前深度：第 ${currentDepth} 层 / 共 ${maxDepth} 层

完整的招聘需求上下文：
""${fullContext || preference.word}""

请基于用户的选择，进行下一层的深度澄清。

要求：
1. 进一步下钻，问更具体的问题，让标准越来越可观察、可验证
2. 提供 4-6 个选项，每个选项描述一个具体的行为场景或能力表现
3. 选项之间应该有差异，覆盖不同的侧重点
4. 问题应该引导用户思考"在实际工作中，这个能力最可能体现在哪里？"

输出格式（严格 JSON）：
\`\`\`json
{
  "nextQuestion": {
    "id": "q_xxx",
    "preferenceId": "${preference.id}",
    "question": "具体的下钻问题",
    "options": [
      {
        "id": "opt_xxx_1",
        "label": "选项1",
        "description": "简短解释"
      }
    ],
    "allowsMultiple": true,
    "currentDepth": ${currentDepth + 1},
    "maxDepth": ${maxDepth}
  },
  "canStop": false
}
\`\`\`

请确保输出是合法的 JSON 格式。`;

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

    return NextResponse.json(result);
  } catch (error) {
    console.error("Drilldown error:", error);
    return NextResponse.json(
      { error: "下钻澄清失败，请稍后重试" },
      { status: 500 }
    );
  }
}

async function generateCompetencyDimension(
  client: LLMClientLike,
  preference: { word: string; id: string },
  selectedOptions: Array<{ label: string; description?: string }>,
  fullContext: string
) {
  const { CLARIFICATION_SYSTEM_PROMPT, DEFAULT_MODEL } =
    await import("@/lib/llm-client");
  const selectedLabels = selectedOptions.map((opt) => opt.label).join("、");

  const userPrompt = `招聘需求澄清已达到最大深度。现在请将澄清结果转化为结构化的能力维度。

原始模糊词："${preference.word}"
经过澄清后，用户确认的关键表现：${selectedLabels}
完整招聘上下文：${fullContext || preference.word}

请生成 2-4 个具体的能力维度，每个维度包含：
1. 名称（英文 + 中文）
2. 权重建议（百分比，所有维度加起来为该模糊词对应的总权重）
3. 清晰的定义
4. 正向信号列表（3-5 条，可在简历或面试中观察到的行为）
5. 证据来源说明

输出格式（严格 JSON）：
\`\`\`json
{
  "canStop": true,
  "competencies": [
    {
      "id": "comp_1",
      "name": "Problem Framing",
      "nameZh": "问题定义能力",
      "weight": 40,
      "definition": "面对模糊问题时，能够识别真正需要解决的问题，而不是直接接受已有需求。",
      "positiveSignals": [
        "曾经 challenge stakeholder 原始需求",
        "能解释 user request ≠ user problem"
      ],
      "evidenceSources": ["resume", "interview"]
    }
  ]
}
\`\`\`

请确保输出是合法的 JSON 格式。`;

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

  return NextResponse.json(result);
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
