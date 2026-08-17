import type {
  AbstractPreference,
  CandidateResume,
  ClarificationQuestion,
  MatchResult,
  ResumeAnnotation,
  TalentSpec,
} from "@/types/talent-spec";

export const DEMO_JOB_DESCRIPTION =
  "我们想招一位 AI 产品经理，希望这个人聪明、有好奇心、有 ownership，对 AI 敏感，能从模糊需求中找到真正的问题并快速验证。";

export const DEMO_SPEC_TEXT =
  "AI 产品经理：负责从客户与技术变化中识别高价值机会，把模糊需求转化为可验证的产品方案。重点考察问题定义、AI 产品判断、学习敏捷性、主动探索和结果担当。";

export const DEMO_PREFERENCES: AbstractPreference[] = [
  { id: "pref_smart", word: "聪明", ambiguity: "high", ambiguityScore: 92 },
  { id: "pref_curious", word: "有好奇心", ambiguity: "high", ambiguityScore: 88 },
  { id: "pref_ownership", word: "有 ownership", ambiguity: "medium", ambiguityScore: 76 },
  { id: "pref_ai", word: "对 AI 敏感", ambiguity: "medium", ambiguityScore: 72 },
];

const QUESTION_OPTIONS: Record<string, Array<{ label: string; description: string }>> = {
  pref_smart: [
    { label: "重新定义问题", description: "不照单全收，能识别表象需求背后的核心问题" },
    { label: "拆解复杂问题", description: "把复杂问题拆成可验证的假设与优先级" },
    { label: "快速理解新领域", description: "能快速建立业务与技术的基本认知框架" },
    { label: "做出有依据的取舍", description: "能清楚解释方案的 trade-off" },
  ],
  pref_curious: [
    { label: "主动追问为什么", description: "持续追问事实背后的原因与机制" },
    { label: "用实验验证想法", description: "会做 prototype 或小规模实验" },
    { label: "持续学习新技术", description: "能把新知识转化为实际工作成果" },
    { label: "探索职责外问题", description: "不局限在已有任务边界内" },
  ],
  pref_ownership: [
    { label: "对结果负责", description: "关注业务结果，而不只是按时交付功能" },
    { label: "主动暴露风险", description: "提前识别阻塞并推动解决" },
    { label: "跨团队推动", description: "在没有直接汇报关系时仍能促成协作" },
    { label: "补位解决问题", description: "职责边界模糊时愿意先推动事情向前" },
  ],
  pref_ai: [
    { label: "理解模型边界", description: "知道幻觉、延迟、成本和准确率之间的取舍" },
    { label: "能设计评估体系", description: "把产品体验转化为可衡量的评估指标" },
    { label: "快速搭建原型", description: "能用现成模型与工具验证产品假设" },
    { label: "跟踪技术变化", description: "能判断新能力对用户价值的实际影响" },
  ],
};

export function createDemoDetection() {
  const questions: ClarificationQuestion[] = DEMO_PREFERENCES.map((preference) => ({
    id: `q_${preference.id}_1`,
    preferenceId: preference.id,
    question: `你说的「${preference.word}」，在这个岗位中最重要的表现是什么？`,
    options: QUESTION_OPTIONS[preference.id].map((option, index) => ({
      id: `opt_${preference.id}_1_${index + 1}`,
      ...option,
    })),
    allowsMultiple: true,
    currentDepth: 1,
    maxDepth: 3,
  }));

  return { preferences: DEMO_PREFERENCES, questions, demo: true };
}

export function createDemoDrilldown(preference: AbstractPreference, currentDepth: number) {
  if (currentDepth >= 3) {
    const competenciesByPreference: Record<string, TalentSpec["competencies"]> = {
      pref_smart: DEMO_TALENT_SPEC.competencies.slice(0, 2),
      pref_curious: DEMO_TALENT_SPEC.competencies.slice(2, 3),
      pref_ownership: DEMO_TALENT_SPEC.competencies.slice(3, 4),
      pref_ai: DEMO_TALENT_SPEC.competencies.slice(4, 5),
    };
    return { canStop: true, competencies: competenciesByPreference[preference.id] ?? DEMO_TALENT_SPEC.competencies.slice(0, 1), demo: true };
  }

  const nextDepth = currentDepth + 1;
  const options = QUESTION_OPTIONS[preference.id] ?? QUESTION_OPTIONS.pref_smart;
  const questions = [
    `在真实工作中，你最希望通过哪个场景观察「${preference.word}」？`,
    `如果只能保留一种证据，哪一种最能证明候选人具备「${preference.word}」？`,
  ];

  return {
    canStop: false,
    demo: true,
    nextQuestion: {
      id: `q_${preference.id}_${nextDepth}`,
      preferenceId: preference.id,
      question: questions[nextDepth - 2],
      options: options.map((option, index) => ({
        id: `opt_${preference.id}_${nextDepth}_${index + 1}`,
        label: nextDepth === 2 ? `${option.label}的实际案例` : `可复盘的${option.label}证据`,
        description: nextDepth === 2 ? option.description : "候选人能说明背景、行动、取舍和可量化结果",
      })),
      allowsMultiple: nextDepth === 2,
      currentDepth: nextDepth,
      maxDepth: 3,
    } satisfies ClarificationQuestion,
  };
}

export const DEMO_TALENT_SPEC: TalentSpec = {
  id: "demo-ai-pm-spec",
  title: "AI Product Manager",
  mission: "从客户问题与 AI 技术变化中识别高价值机会，将模糊需求快速转化为可验证、可规模化的 AI 产品。",
  originalInput: DEMO_JOB_DESCRIPTION,
  competencies: [
    {
      id: "comp_problem_framing",
      name: "Problem Framing",
      nameZh: "问题定义",
      weight: 25,
      definition: "面对模糊需求时识别真正的问题，建立可验证的假设，而不是直接接受表面方案。",
      sourcePreference: "聪明",
      positiveSignals: ["重新定义过原始需求", "能拆解假设与优先级", "清楚解释关键取舍"],
      strongEvidence: "通过用户研究改变原方案，并用结果证明新问题定义更有效。",
    },
    {
      id: "comp_reasoning",
      name: "Structured Reasoning",
      nameZh: "结构化推理",
      weight: 15,
      definition: "能把复杂业务与技术约束拆解为清晰的判断框架，并基于证据做决策。",
      sourcePreference: "聪明",
      positiveSignals: ["建立过决策框架", "能解释 trade-off", "使用数据修正判断"],
    },
    {
      id: "comp_learning",
      name: "Learning Agility",
      nameZh: "学习敏捷性",
      weight: 20,
      definition: "快速进入陌生领域，通过主动探索和实验把新知识转化为工作成果。",
      sourcePreference: "有好奇心",
      positiveSignals: ["有持续输出或 side project", "短期掌握新领域", "从失败实验中迭代"],
    },
    {
      id: "comp_ownership",
      name: "Outcome Ownership",
      nameZh: "结果担当",
      weight: 20,
      definition: "主动识别风险、跨团队推动并对最终业务结果负责，不以职责边界作为停止点。",
      sourcePreference: "有 ownership",
      positiveSignals: ["推动复杂跨团队项目", "主动暴露并解决风险", "用业务结果而非产出衡量成功"],
    },
    {
      id: "comp_ai_sense",
      name: "AI Product Sense",
      nameZh: "AI 产品判断",
      weight: 20,
      definition: "理解模型能力与边界，能在体验、准确率、成本和延迟之间做产品化取舍。",
      sourcePreference: "对 AI 敏感",
      positiveSignals: ["设计过 AI 评估体系", "有 hands-on 原型经验", "能解释模型与产品取舍"],
    },
  ],
  evidenceSignals: [],
  mustHave: ["有从模糊问题到产品验证的完整案例", "能用具体证据解释关键产品取舍", "具备主动学习并快速实践 AI 的记录", "对结果负责并能跨团队推动"],
  niceToHave: ["B2B 或企业服务经验", "具备基础 coding / prototype 能力", "做过 RAG、Agent 或模型评估", "有持续公开输出或 side project"],
  notRelevant: ["候选人年龄", "是否来自名校或大厂", "性别与家庭状况", "只看职位名称或工作年限"],
  clarifiedAt: "2026-08-17T09:00:00.000Z",
};

export const DEMO_CANDIDATES: CandidateResume[] = [
  { id: "sample-1", name: "李明远", content: "5年产品经验；从0到1主导企业级 RAG 搜索产品。通过15场访谈将AI客服需求重新定义为知识检索效率问题；建立500条标注集，将准确率从68%提升至89%；独立用 LangChain 搭建原型；持续撰写AI产品实践文章。" },
  { id: "sample-2", name: "王思琪", content: "3年AI产品经验；参与对话式AI平台开发者工具，负责产品文档、API规范与迭代跟进；熟悉主流大模型API，会写简单Python脚本。项目结果、问题定义和评估体系信息较少。" },
  { id: "sample-3", name: "张一帆", content: "7年B2B产品经验，带领8人团队负责云数据库产品线；建立数据驱动决策体系并推动云原生转型；业余自学LLM，完成课程并用API制作30人使用的内部工具，但缺少正式AI产品落地案例。" },
];

const CANDIDATE_PROFILES: Record<string, { overall: number; evidence: number; potential: number; confidence: number; scores: Array<number | null>; summary: string }> = {
  李明远: { overall: 89, evidence: 91, potential: 88, confidence: 92, scores: [9, 8, 9, 8, 9], summary: "证据链完整：既能重新定义问题，也有 AI 评估、原型和量化结果。建议优先进入终面，重点验证其在更大组织中的跨团队影响力。" },
  张一帆: { overall: 74, evidence: 72, potential: 84, confidence: 78, scores: [8, 8, 7, 9, 5], summary: "成熟的 B2B 产品与结果担当证据突出，AI 方向展现出学习潜力；但正式 AI 产品判断与模型评估经验仍需面试验证。" },
  王思琪: { overall: 58, evidence: 52, potential: 68, confidence: 63, scores: [null, 6, 6, 5, 6], summary: "具备 AI 产品环境经验，但简历更多体现协助与执行，缺少独立定义问题、承担结果和建立评估体系的证据。" },
};

const RESUME_ANNOTATIONS: Record<string, ResumeAnnotation[]> = {
  李明远: [
    {
      id: "ann-li-1",
      quote: "通过 15 场客户深度访谈，将用户提出的\"AI 客服\"需求重新定义为\"知识检索效率优化\"，产品方向获得业务方认可",
      competencyId: "comp_problem_framing",
      competencyName: "问题定义",
      note: "强证据：包含信息来源、原始需求、重新定义后的问题和业务方验证，形成了完整的问题定义闭环。",
      strength: "strong",
      kind: "evidence",
    },
    {
      id: "ann-li-2",
      quote: "设计了 retrieval accuracy 和 response relevance 双维度评估体系，建立 500 条标注测试集",
      competencyId: "comp_ai_sense",
      competencyName: "AI 产品判断",
      note: "强证据：不是泛泛使用 AI，而是把模型质量转化为可测量的产品评估体系。",
      strength: "strong",
      kind: "evidence",
    },
    {
      id: "ann-li-3",
      quote: "将答案准确率从 68% 提升至 89%",
      competencyId: "comp_ownership",
      competencyName: "结果担当",
      note: "结果证据：给出了明确基线和改善结果，可以继续追问候选人在其中的个人贡献。",
      strength: "strong",
      kind: "evidence",
    },
    {
      id: "ann-li-4",
      quote: "独立搭建了第一个 RAG prototype 验证可行性，用 LangChain + Pinecone 跑通全链路",
      competencyId: "comp_learning",
      competencyName: "学习敏捷性",
      note: "强证据：以 hands-on 原型验证产品假设，体现快速学习和低成本实验能力。",
      strength: "strong",
      kind: "evidence",
    },
    {
      id: "ann-li-5",
      quote: "个人技术博客，累计发布 20+ 篇 AI 产品实践文章",
      competencyId: "comp_learning",
      competencyName: "学习敏捷性",
      note: "辅助证据：持续输出说明学习不是一次性行为，但仍需结合内容质量验证。",
      strength: "medium",
      kind: "evidence",
    },
  ],
  张一帆: [
    {
      id: "ann-zhang-1",
      quote: "带领 8 人产品团队，负责 B2B 云数据库产品线，年营收 5000 万",
      competencyId: "comp_ownership",
      competencyName: "结果担当",
      note: "强证据：体现团队责任范围和业务规模，但面试中仍需拆分个人直接贡献。",
      strength: "strong",
      kind: "evidence",
    },
    {
      id: "ann-zhang-2",
      quote: "建立数据驱动的产品决策体系，所有核心功能上线前必须有明确 success metric",
      competencyId: "comp_reasoning",
      competencyName: "结构化推理",
      note: "强证据：将判断标准制度化，体现基于指标做产品决策的能力。",
      strength: "strong",
      kind: "evidence",
    },
    {
      id: "ann-zhang-3",
      quote: "业余时间用 ChatGPT API 做了一个内部效率工具，被团队 30 人使用",
      competencyId: "comp_learning",
      competencyName: "学习敏捷性",
      note: "潜力信号：有主动学习和真实用户验证，但规模小，尚不足以证明成熟的 AI 产品判断。",
      strength: "medium",
      kind: "evidence",
    },
  ],
  王思琪: [
    {
      id: "ann-wang-1",
      quote: "参与对话式 AI 平台的产品设计，负责开发者工具模块",
      competencyId: "comp_ai_sense",
      competencyName: "AI 产品判断",
      note: "相关信号：工作场景与岗位相关，但没有说明解决了什么问题、如何判断或产生了什么结果。",
      strength: "medium",
      kind: "evidence",
    },
    {
      id: "ann-wang-2",
      quote: "协助撰写产品文档和 API 规范",
      competencyId: "comp_ownership",
      competencyName: "结果担当",
      note: "证据缺口：‘协助’只描述参与动作，无法判断独立责任范围和最终结果，需要面试追问。",
      strength: "weak",
      kind: "gap",
    },
    {
      id: "ann-wang-3",
      quote: "跟进模型迭代进度，同步给业务团队",
      competencyId: "comp_problem_framing",
      competencyName: "问题定义",
      note: "证据缺口：体现项目跟进，但没有候选人提出判断、改变方向或验证假设的证据。",
      strength: "weak",
      kind: "gap",
    },
  ],
};

export function createDemoMatch(candidateName: string, resume: string): MatchResult {
  const profile = CANDIDATE_PROFILES[candidateName] ?? {
    overall: resume.length > 160 ? 72 : 61,
    evidence: resume.length > 160 ? 70 : 56,
    potential: 76,
    confidence: resume.length > 160 ? 72 : 58,
    scores: [7, 7, 7, null, 6],
    summary: "候选人展现出部分相关信号，但现有简历信息不足以支撑高置信度结论，建议通过结构化面试补充证据。",
  };
  const evidenceByDimension = [
    ["能描述需求背后的问题与验证过程", "有基于用户反馈调整方向的经历"],
    ["使用数据或框架支持产品决策", "能说明方案取舍"],
    ["主动学习 AI 并转化为实际项目", "有持续探索记录"],
    ["推动跨团队项目并对结果负责", "主动识别和解决风险"],
    ["具备 AI 产品实践或原型经验", "理解基础模型能力边界"],
  ];
  const dimensionScores = DEMO_TALENT_SPEC.competencies.map((competency, index) => {
    const score = profile.scores[index] ?? null;
    return {
      competencyId: competency.id,
      name: competency.name,
      nameZh: competency.nameZh,
      score,
      evidence: score === null ? [] : evidenceByDimension[index],
      confidence: score === null ? "low" as const : score >= 8 ? "high" as const : "medium" as const,
      insufficientEvidence: score === null || (candidateName === "张一帆" && index === 4),
      insufficientReason: score === null ? "简历中没有足够具体的行为与结果证据" : undefined,
    };
  });
  const insufficientEvidence = dimensionScores.filter((item) => item.insufficientEvidence).map((item) => item.nameZh);

  return {
    candidateId: `result-${candidateName}`,
    candidateName,
    overallScore: profile.overall,
    evidenceFit: profile.evidence,
    potentialFit: profile.potential,
    confidence: profile.confidence,
    dimensionScores,
    evidenceSummary: profile.summary,
    insufficientEvidence,
    interviewQuestions: [
      "请讲一个你重新定义原始需求的案例：最初假设是什么，什么证据使你改变了判断？",
      "如果 RAG 产品的准确率和响应速度无法同时提升，你会如何设计取舍与验证？",
      "请复盘一个你主动承担、但并不明确属于你职责范围的问题。",
    ],
    resumeContent: resume,
    resumeAnnotations: RESUME_ANNOTATIONS[candidateName] ?? [],
  };
}

export function isDemoMode() {
  return process.env.DEMO_MODE !== "false";
}
