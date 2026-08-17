import { NextRequest, NextResponse } from "next/server";
import { createDemoDetection, isDemoMode } from "@/lib/demo-data";

// POST /api/clarify/detect
// 输入一句自然语言招聘描述，检测其中的模糊词并生成初步澄清问题
export async function POST(request: NextRequest) {
  try {
    const { input } = await request.json();

    if (!input || typeof input !== "string" || input.trim().length === 0) {
      return NextResponse.json(
        { error: "请输入招聘描述" },
        { status: 400 }
      );
    }

    if (isDemoMode()) {
      return NextResponse.json(createDemoDetection());
    }

    const { createLLMClient, CLARIFICATION_SYSTEM_PROMPT, DEFAULT_MODEL } =
      await import("@/lib/llm-client");
    const client = createLLMClient(request.headers);

    const userPrompt = `请分析以下招聘描述，识别其中的模糊抽象词汇，并为每个模糊词生成澄清选项。

招聘描述：
""${input}""

请执行以下步骤：

1. **识别模糊词**：找出描述中所有抽象、主观、难以直接验证的形容词或标签（如"聪明"、"好奇"、"年轻"、"有激情"、"entrepreneurial"等）。
   - 对于每个词，给出 0-100 的模糊度分数
   - 标记是否是敏感词（涉及年龄、性别、外貌、出身等可能有歧视风险的词）

2. **生成澄清问题**：为每个模糊词生成一个澄清问题，提供 5-7 个具体选项。
   - 问题应该是"你说的'XX'，在这个岗位中最重要的表现是什么？"
   - 选项应该是可观察的行为或能力，而不是同义词
   - 对于敏感词（如"年轻"），要特别设计将其转化为工作能力维度的选项

3. **输出格式**：严格按照以下 JSON 格式输出，不要有额外的解释文字。

\`\`\`json
{
  "preferences": [
    {
      "id": "pref_1",
      "word": "聪明",
      "ambiguity": "high" | "medium" | "low",
      "ambiguityScore": 85,
      "isSensitive": false,
      "sensitivityNote": null
    }
  ],
  "questions": [
    {
      "id": "q_1",
      "preferenceId": "pref_1",
      "question": "你说的'聪明'，在这个岗位中最重要的表现是什么？",
      "options": [
        {
          "id": "opt_1_1",
          "label": "快速理解复杂问题",
          "description": "能在短时间内 grasp 复杂的业务或技术概念"
        }
      ],
      "allowsMultiple": true,
      "currentDepth": 1,
      "maxDepth": 3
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

    // 解析 JSON 响应
    const jsonStr = extractJson(response.content);
    const result = JSON.parse(jsonStr);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Detect ambiguity error:", error);
    return NextResponse.json(
      { error: "分析失败，请稍后重试" },
      { status: 500 }
    );
  }
}

function extractJson(text: string): string {
  // 尝试提取 ```json ... ``` 块
  const match = text.match(/```(?:json)?\s*\n([\s\S]*?)\n```/);
  if (match) {
    return match[1].trim();
  }
  // 如果没有代码块，尝试找到第一个 { 和最后一个 }
  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1) {
    return text.substring(firstBrace, lastBrace + 1);
  }
  return text.trim();
}
