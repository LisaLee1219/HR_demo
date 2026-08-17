// 三层画像模型核心类型定义
// Layer 1: Abstract Preference → Layer 2: Competency → Layer 3: Behavioral Evidence

// 模糊度等级
export type AmbiguityLevel = "high" | "medium" | "low";

// 置信度等级
export type ConfidenceLevel = "high" | "medium" | "low";

// Layer 1: 抽象偏好词（用户原始输入中的关键词）
export interface AbstractPreference {
  id: string;
  word: string;          // 原始模糊词，如 "聪明"
  ambiguity: AmbiguityLevel;  // 模糊度评估
  ambiguityScore: number;     // 0-100 模糊度分数
  isSensitive?: boolean;      // 是否是敏感词（如年龄、性别等）
  sensitivityNote?: string;   // 敏感说明
}

// 澄清选项（用于下钻提问）
export interface ClarificationOption {
  id: string;
  label: string;       // 选项文字
  description?: string; // 简短解释
  selected?: boolean;
}

// 澄清问题
export interface ClarificationQuestion {
  id: string;
  preferenceId: string;       // 对应哪个模糊词
  question: string;           // 问题文字
  options: ClarificationOption[];
  allowsMultiple: boolean;    // 是否允许多选
  currentDepth: number;       // 当前下钻深度
  maxDepth: number;           // 最大下钻深度
}

// Layer 2: 能力维度
export interface CompetencyDimension {
  id: string;
  name: string;              // 维度名，如 "Problem Framing"
  nameZh: string;            // 中文名，如 "问题定义能力"
  weight: number;            // 权重百分比 0-100
  definition: string;        // 定义描述
  sourcePreference: string;  // 源自哪个模糊词
  positiveSignals?: string[]; // 可观察的正向行为信号
  strongEvidence?: string;    // 强证据示例
}

// Layer 3: 行为证据信号
export interface EvidenceSignal {
  id: string;
  competencyId: string;     // 属于哪个能力维度
  type: "positive" | "negative";  // 正向 / 负向信号
  description: string;      // 信号描述
  source: "resume" | "interview" | "portfolio";  // 证据来源
}

// 完整 Talent Specification
export interface TalentSpec {
  id: string;
  title: string;            // 岗位名称
  mission: string;          // 使命描述
  originalInput: string;    // 用户原始输入
  competencies: CompetencyDimension[];  // 能力维度列表
  evidenceSignals: EvidenceSignal[];    // 行为证据信号
  mustHave: string[];       // 必备条件
  niceToHave: string[];     // 加分项
  notRelevant: string[];    // 不相关因素
  clarifiedAt: string;      // 生成时间
}

// 候选人简历
export interface CandidateResume {
  id: string;
  name: string;
  content: string;          // 简历全文
  fileName?: string;
}

// 维度评分
export interface DimensionScore {
  competencyId: string;
  name: string;               // 英文名
  nameZh: string;             // 中文名
  score: number | null;       // 1-10 分，null 表示证据不足
  evidence: string[];         // 具体证据引用
  confidence: ConfidenceLevel;  // 置信度
  insufficientEvidence: boolean; // 证据是否不足
  insufficientReason?: string;   // 证据不足的原因
}

// AI 对原始简历片段的证据批注
export interface ResumeAnnotation {
  id: string;
  quote: string;                 // 必须来自简历原文的片段
  competencyId: string;
  competencyName: string;
  note: string;                  // 为什么该片段能支持或不能支持判断
  strength: "strong" | "medium" | "weak";
  kind: "evidence" | "gap";
}

// 反事实对（用于 pairwise preference elicitation）
export interface CounterfactualPair {
  id: string;
  dimension: string;        // 正在澄清的维度
  candidateA: {
    description: string;    // 候选人 A 描述
    traits: string[];       // 突出特征
  };
  candidateB: {
    description: string;    // 候选人 B 描述
    traits: string[];       // 突出特征
  };
  question: string;         // 引导问题
  preference?: "A" | "B" | null;  // 用户选择
}

// 候选人匹配结果
export interface MatchResult {
  candidateId: string;
  candidateName: string;
  overallScore: number;     // 总体匹配度 0-100
  evidenceFit: number;      // 证据匹配分
  potentialFit: number;     // 潜力匹配分
  confidence: number;       // 置信度 0-100
  dimensionScores: DimensionScore[];  // 各维度评分
  evidenceSummary: string;  // 整体评价
  insufficientEvidence: string[]; // 证据不足的维度
  interviewQuestions: string[];    // 建议面试问题
  resumeContent?: string;           // 用于展示的原始简历
  resumeAnnotations?: ResumeAnnotation[]; // AI 对简历原文的证据批注
}

// 澄清会话状态
export type ClarificationStep = "input" | "detect" | "clarify" | "spec" | "match";

// 整个应用状态
export interface ClarificationSession {
  step: ClarificationStep;
  originalInput: string;
  preferences: AbstractPreference[];
  questions: ClarificationQuestion[];
  currentQuestionIndex: number;
  talentSpec: TalentSpec | null;
  candidates: CandidateResume[];
  matchResults: MatchResult[];
  counterfactualPairs: CounterfactualPair[];
}
