"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  Users,
  Upload,
  Target,
  ArrowRight,
  ArrowLeft,
  Loader2,
  FileText,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Award,
  TrendingUp,
  HelpCircle,
  X,
  ScanSearch,
  BarChart3,
  MessageSquareText,
  Quote,
} from "lucide-react";
import type { TalentSpec, CandidateResume, MatchResult, ResumeAnnotation } from "@/types/talent-spec";
import { createDemoMatch, DEMO_SPEC_TEXT } from "@/lib/demo-data";

type ScreeningStage = "setup" | "upload" | "matching" | "results";

interface ScreeningModeProps {
  onBack: () => void;
  initialSpec: TalentSpec | null;
}

const SAMPLE_RESUMES: CandidateResume[] = [
  {
    id: "sample-1",
    name: "李明远",
    content: `李明远
高级产品经理 · 5年经验
Email: mingyuan.li@email.com

工作经历：
高级产品经理 · ByteFlow AI (2022 - 至今)
- 从0到1主导企业级 RAG 搜索产品，覆盖 200+ 企业客户，ARR 达 800 万
- 通过 15 场客户深度访谈，将用户提出的"AI 客服"需求重新定义为"知识检索效率优化"，产品方向获得业务方认可
- 设计了 retrieval accuracy 和 response relevance 双维度评估体系，建立 500 条标注测试集
- 与算法团队紧密协作，完成 3 轮模型选型和 prompt 优化，将答案准确率从 68% 提升至 89%
- 独立搭建了第一个 RAG prototype 验证可行性，用 LangChain + Pinecone 跑通全链路

产品经理 · FinTech 云服务 (2020 - 2022)
- 负责企业对账 SaaS 产品，从传统规则引擎升级到 ML 异常检测
- 自学机器学习基础，能与算法团队讨论模型边界和 trade-off
- 主导用户调研 30+ 场，输出产品 roadmap

教育背景：
复旦大学 · 计算机科学 · 本科

其他：
- 个人技术博客，累计发布 20+ 篇 AI 产品实践文章
- 独立开发过一个 AI 读书笔记助手 side project，用户 2000+`,
  },
  {
    id: "sample-2",
    name: "王思琪",
    content: `王思琪
AI 产品经理 · 3年经验
Email: siqi.wang@email.com

工作经历：
AI 产品经理 · DeepMind 实验室(中国) (2022 - 至今)
- 参与对话式 AI 平台的产品设计，负责开发者工具模块
- 协助撰写产品文档和 API 规范
- 跟进模型迭代进度，同步给业务团队

产品专员 · 某大厂搜索事业部 (2021 - 2022)
- 负责搜索结果页样式优化
- 整理用户反馈，输出周报
- 参与 A/B test 数据整理

教育背景：
清华大学 · 工商管理 · 硕士
北京大学 · 新闻学 · 本科

技能：
- 熟悉 GPT、Claude 等主流大模型 API 使用
- 会写简单的 Python 脚本
- 英语流利`,
  },
  {
    id: "sample-3",
    name: "张一帆",
    content: `张一帆
产品负责人 · 7年经验
Email: yifan.zhang@email.com

工作经历：
产品总监 · CloudBase SaaS (2021 - 至今)
- 带领 8 人产品团队，负责 B2B 云数据库产品线，年营收 5000 万
- 制定产品战略和路线图，推动从单机版到云原生架构转型
- 深度参与大客户售前，理解复杂企业需求并转化为产品功能
- 建立数据驱动的产品决策体系，所有核心功能上线前必须有明确 success metric

高级产品经理 · 某电商平台 (2018 - 2021)
- 负责商家后台产品线，从 0 到 1 搭建数据看板系统
- 管理 3 人产品小组
- 推动跨部门协作，协调产研运 50+ 人项目

AI 探索（业余）：
- 2023 年开始自学 LLM 相关知识，完成 Coursera 深度学习专项
- 业余时间用 ChatGPT API 做了一个内部效率工具，被团队 30 人使用
- 对 AI 产品有浓厚兴趣，希望转型 AI 方向

教育背景：
浙江大学 · 软件工程 · 硕士`,
  },
];

export function ScreeningMode({ onBack, initialSpec }: ScreeningModeProps) {
  const [stage, setStage] = useState<ScreeningStage>(
    initialSpec ? "upload" : "setup"
  );
  const [specText, setSpecText] = useState(initialSpec?.mission || DEMO_SPEC_TEXT);
  const [spec, setSpec] = useState<TalentSpec | null>(initialSpec);
  const [candidates, setCandidates] = useState<CandidateResume[]>([]);
  const [results, setResults] = useState<MatchResult[]>([]);
  const [selectedResult, setSelectedResult] = useState<MatchResult | null>(
    null
  );
  const [isMatching, setIsMatching] = useState(false);
  const [matchProgress, setMatchProgress] = useState(0);
  const [pasteText, setPasteText] = useState("");
  const [candidateName, setCandidateName] = useState("");

  const loadSampleResumes = () => {
    setCandidates(SAMPLE_RESUMES);
  };

  const addCandidate = () => {
    if (!pasteText.trim()) return;
    const name = candidateName.trim() || `候选人 ${candidates.length + 1}`;
    const newCandidate: CandidateResume = {
      id: `cand-${Date.now()}`,
      name,
      content: pasteText,
    };
    setCandidates([...candidates, newCandidate]);
    setPasteText("");
    setCandidateName("");
  };

  const removeCandidate = (id: string) => {
    setCandidates(candidates.filter((c) => c.id !== id));
  };

  const runMatching = async () => {
    setIsMatching(true);
    setMatchProgress(0);
    setStage("matching");

    const newResults: MatchResult[] = [];

    for (let i = 0; i < candidates.length; i++) {
      const candidate = candidates[i];
      try {
        await new Promise((resolve) => window.setTimeout(resolve, 300));
        const data = createDemoMatch(candidate.name, candidate.content);
        newResults.push({
          ...data,
          candidateId: candidate.id,
          resumeContent: candidate.content,
        });
      } catch (err) {
        console.error(`匹配 ${candidate.name} 失败`, err);
      }
      setMatchProgress(Math.round(((i + 1) / candidates.length) * 100));
    }

    // 按总分排序
    newResults.sort((a, b) => b.overallScore - a.overallScore);
    setResults(newResults);
    setSelectedResult(newResults[0] || null);
    setIsMatching(false);
    setStage("results");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-6xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              返回首页
            </button>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-600" />
              <span className="font-medium text-foreground text-sm">
                批量候选人筛选
              </span>
            </div>
            <div className="w-20" />
          </div>
        </div>
        {/* progress */}
        <div className="border-t border-border/50 bg-card/30">
          <div className="max-w-3xl mx-auto px-8 py-3">
            <ScreeningProgress
              steps={["画像输入", "上传简历", "智能匹配", "查看结果"]}
              currentIndex={
                stage === "setup"
                  ? 0
                  : stage === "upload"
                  ? 1
                  : stage === "matching"
                  ? 2
                  : 3
              }
            />
          </div>
        </div>
      </header>

      <main className="px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {stage === "setup" && (
            <SetupStage
              specText={specText}
              setSpecText={setSpecText}
              onNext={() => setStage("upload")}
            />
          )}

          {stage === "upload" && (
            <UploadStage
              candidates={candidates}
              pasteText={pasteText}
              candidateName={candidateName}
              setPasteText={setPasteText}
              setCandidateName={setCandidateName}
              addCandidate={addCandidate}
              removeCandidate={removeCandidate}
              loadSampleResumes={loadSampleResumes}
              onBack={() => setStage(initialSpec ? "setup" : "setup")}
              onNext={runMatching}
              hasSpec={!!spec || !!specText}
            />
          )}

          {stage === "matching" && (
            <MatchingStage progress={matchProgress} total={candidates.length} />
          )}

          {stage === "results" && (
            <ResultsStage
              results={results}
              selectedResult={selectedResult}
              setSelectedResult={setSelectedResult}
              onReupload={() => setStage("upload")}
            />
          )}
        </div>
      </main>
    </div>
  );
}

function ScreeningProgress({
  steps,
  currentIndex,
}: {
  steps: string[];
  currentIndex: number;
}) {
  return (
    <div className="flex items-center justify-between relative">
      <div className="absolute top-3 left-6 right-6 h-0.5 bg-border -z-0">
        <div
          className="h-full bg-gradient-to-r from-amber-500 to-primary transition-all duration-500"
          style={{
            width: `${(currentIndex / (steps.length - 1)) * 100}%`,
          }}
        />
      </div>
      {steps.map((label, idx) => {
        const isActive = idx === currentIndex;
        const isDone = idx < currentIndex;
        return (
          <div key={idx} className="flex flex-col items-center relative z-10">
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium transition-all ${
                isDone
                  ? "bg-amber-500 text-white"
                  : isActive
                  ? "bg-amber-500/10 text-amber-600 ring-2 ring-amber-500/30"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {isDone ? "✓" : idx + 1}
            </div>
            <span
              className={`mt-1.5 text-xs transition-colors ${
                isActive
                  ? "text-foreground font-medium"
                  : isDone
                  ? "text-amber-600"
                  : "text-muted-foreground"
              }`}
            >
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function SetupStage({
  specText,
  setSpecText,
  onNext,
}: {
  specText: string;
  setSpecText: (v: string) => void;
  onNext: () => void;
}) {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-600 text-sm font-medium mb-5">
          <Target className="w-4 h-4" />
          第一步 · 输入你的招聘标准
        </div>
        <h1 className="text-3xl md:text-4xl font-semibold text-foreground mb-4 tracking-tight">
          你要按什么标准筛选？
        </h1>
        <p className="text-muted-foreground max-w-xl mx-auto">
          可以直接粘贴 JD，或者描述你看重的能力维度。越具体，匹配结果越精准。
        </p>
      </div>

      <Card className="p-6 md:p-8 shadow-sm">
        <div className="mb-4">
          <label className="block text-sm font-medium text-foreground mb-2">
            招聘标准 / Job Description
          </label>
          <Textarea
            placeholder="比如：我们要招一位 AI 产品经理，看重问题定义能力、学习敏捷性、探索好奇心、产品判断力和 AI 产品感觉..."
            className="min-h-[200px] resize-none text-base leading-relaxed"
            value={specText}
            onChange={(e) => setSpecText(e.target.value)}
          />
        </div>

        <div className="flex justify-end">
          <Button
            size="lg"
            onClick={onNext}
            disabled={!specText.trim()}
            className="gap-2"
          >
            下一步：上传简历
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </Card>

      <div className="mt-6 text-sm text-muted-foreground text-center">
        提示：如果你还没有清晰的标准，可以先去「
        <span className="text-primary cursor-pointer hover:underline">
          制作招聘画像
        </span>
        」模块生成 Talent Spec
      </div>
    </div>
  );
}

function UploadStage({
  candidates,
  pasteText,
  candidateName,
  setPasteText,
  setCandidateName,
  addCandidate,
  removeCandidate,
  loadSampleResumes,
  onBack,
  onNext,
  hasSpec,
}: {
  candidates: CandidateResume[];
  pasteText: string;
  candidateName: string;
  setPasteText: (v: string) => void;
  setCandidateName: (v: string) => void;
  addCandidate: () => void;
  removeCandidate: (id: string) => void;
  loadSampleResumes: () => void;
  onBack: () => void;
  onNext: () => void;
  hasSpec: boolean;
}) {
  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-600 text-sm font-medium mb-5">
          <Upload className="w-4 h-4" />
          第二步 · 上传候选人简历
        </div>
        <h1 className="text-3xl md:text-4xl font-semibold text-foreground mb-4 tracking-tight">
          批量导入候选人
        </h1>
        <p className="text-muted-foreground max-w-xl mx-auto">
          粘贴简历文本，AI 将基于你的招聘标准进行证据化匹配分析
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 左侧：添加候选人 */}
        <div>
          <Card className="p-5 shadow-sm mb-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium text-foreground flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" />
                添加候选人简历
              </h3>
              {candidates.length > 0 && (
                <Badge variant="secondary">{candidates.length} 位</Badge>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs text-muted-foreground mb-1">
                  候选人姓名（可选）
                </label>
                <input
                  type="text"
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  placeholder="例如：张三"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-xs text-muted-foreground mb-1">
                  简历内容
                </label>
                <Textarea
                  placeholder="粘贴候选人简历文本..."
                  className="min-h-[180px] resize-none text-sm"
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={addCandidate}
                  disabled={!pasteText.trim()}
                  className="flex-1 gap-2"
                >
                  <Upload className="w-4 h-4" />
                  添加候选人
                </Button>
              </div>
            </div>
          </Card>

          {/* 快速加载示例 */}
          <Card className="p-5 shadow-sm bg-gradient-to-br from-amber-50/50 to-transparent border-amber-100">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-4 h-4 text-amber-600" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium text-foreground mb-1">
                  想快速体验？
                </div>
                <div className="text-xs text-muted-foreground mb-3">
                  加载 3 份示例简历，一键体验完整匹配流程
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={loadSampleResumes}
                  className="w-full"
                >
                  加载示例简历
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* 右侧：已添加的候选人列表 */}
        <div>
          <Card className="p-5 shadow-sm">
            <h3 className="font-medium text-foreground mb-4 flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              候选人列表
            </h3>

            {candidates.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <div className="text-sm">还没有添加候选人</div>
                <div className="text-xs mt-1">
                  在左侧粘贴简历或加载示例
                </div>
              </div>
            ) : (
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {candidates.map((cand, idx) => (
                  <div
                    key={cand.id}
                    className="p-3 rounded-lg border border-border/80 bg-card/50 flex items-start gap-3 group hover:border-primary/30 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-amber-500/20 flex items-center justify-center text-sm font-medium text-foreground flex-shrink-0">
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-foreground text-sm">
                        {cand.name}
                      </div>
                      <div className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                        {cand.content.substring(0, 80)}...
                      </div>
                    </div>
                    <button
                      onClick={() => removeCandidate(cand.id)}
                      className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <div className="mt-4 flex justify-between">
            <Button variant="outline" onClick={onBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              上一步
            </Button>
            <Button
              onClick={onNext}
              disabled={candidates.length === 0}
              className="gap-2"
            >
              开始智能匹配
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MatchingStage({
  progress,
  total,
}: {
  progress: number;
  total: number;
}) {
  return (
    <div className="max-w-xl mx-auto text-center py-20">
      <div className="relative w-24 h-24 mx-auto mb-6">
        <div className="absolute inset-0 rounded-full border-4 border-border" />
        <div
          className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary border-r-amber-500 transition-all duration-300"
          style={{
            transform: `rotate(${progress * 3.6}deg)`,
          }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-lg font-semibold text-foreground">
            {progress}%
          </span>
        </div>
      </div>

      <h2 className="text-xl font-semibold text-foreground mb-2">
        AI 正在分析候选人…
      </h2>
      <p className="text-muted-foreground text-sm mb-6">
        正在逐位提取证据、维度评分、生成面试建议
      </p>

      <div className="flex justify-center gap-4 text-sm">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin text-primary" />
          <span>共 {total} 位候选人</span>
        </div>
      </div>
    </div>
  );
}

function ResultsStage({
  results,
  selectedResult,
  setSelectedResult,
  onReupload,
}: {
  results: MatchResult[];
  selectedResult: MatchResult | null;
  setSelectedResult: (r: MatchResult | null) => void;
  onReupload: () => void;
}) {
  if (results.length === 0) {
    return (
      <div className="text-center py-20">
        <AlertCircle className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
        <h2 className="text-xl font-semibold text-foreground mb-2">
          暂无匹配结果
        </h2>
        <Button variant="outline" onClick={onReupload}>
          重新上传简历
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            匹配结果
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            共 {results.length} 位候选人，按综合匹配度排序
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onReupload}>
          重新上传
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 左侧：候选人列表 */}
        <div className="lg:col-span-1 space-y-2">
          {results.map((result, idx) => (
            <button
              key={result.candidateId}
              onClick={() => setSelectedResult(result)}
              className={`w-full text-left p-4 rounded-xl border transition-all ${
                selectedResult?.candidateId === result.candidateId
                  ? "border-primary/50 bg-primary/5 shadow-md"
                  : "border-border/80 bg-card hover:border-primary/30 hover:shadow-sm"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="relative">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold ${
                      idx === 0
                        ? "bg-gradient-to-br from-amber-400 to-amber-600 text-white"
                        : idx === 1
                        ? "bg-gradient-to-br from-slate-300 to-slate-500 text-white"
                        : idx === 2
                        ? "bg-gradient-to-br from-amber-600 to-amber-800 text-white"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {idx + 1}
                  </div>
                  {idx < 3 && (
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-foreground rounded-full flex items-center justify-center">
                      <Award className="w-2.5 h-2.5 text-background" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-foreground truncate">
                      {result.candidateName}
                    </span>
                    <span
                      className={`text-lg font-bold font-mono ${
                        result.overallScore >= 80
                          ? "text-emerald-600"
                          : result.overallScore >= 60
                          ? "text-amber-600"
                          : "text-slate-500"
                      }`}
                    >
                      {result.overallScore}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-1.5 text-xs">
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                      证据 {result.evidenceFit}
                    </span>
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <TrendingUp className="w-3 h-3 text-amber-500" />
                      潜力 {result.potentialFit}
                    </span>
                  </div>
                  <div className="mt-2">
                    <div className="h-1 bg-border rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary to-amber-500 rounded-full"
                        style={{ width: `${result.overallScore}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* 右侧：详细结果 */}
        <div className="lg:col-span-2">
          {selectedResult && <ResultDetail result={selectedResult} />}
        </div>
      </div>
    </div>
  );
}

function ResultDetail({ result }: { result: MatchResult }) {
  const [viewMode, setViewMode] = useState<"evidence" | "score">("evidence");

  return (
    <Card className="p-6 shadow-sm">
      {/* 顶部：候选人信息 + 三维评分 */}
      <div className="flex items-start justify-between mb-6 pb-6 border-b border-border/50">
        <div>
          <h2 className="text-xl font-semibold text-foreground">
            {result.candidateName}
          </h2>
          <div className="text-sm text-muted-foreground mt-1">
            综合匹配度
          </div>
          <div
            className={`text-3xl font-bold font-mono mt-1 ${
              result.overallScore >= 80
                ? "text-emerald-600"
                : result.overallScore >= 60
                ? "text-amber-600"
                : "text-slate-500"
            }`}
          >
            {result.overallScore}
            <span className="text-sm font-normal text-muted-foreground ml-1">
              / 100
            </span>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-emerald-600 font-mono">
              {result.evidenceFit}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Evidence Fit
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-amber-600 font-mono">
              {result.potentialFit}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Potential Fit
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-primary font-mono">
              {result.confidence}%
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Confidence
            </div>
          </div>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-muted/70 p-1">
        <button
          onClick={() => setViewMode("evidence")}
          className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
            viewMode === "evidence"
              ? "bg-card text-primary shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <ScanSearch className="h-4 w-4" />
          简历证据地图
          <Badge variant="secondary" className="h-5 px-1.5 text-[10px]">
            {result.resumeAnnotations?.length ?? 0}
          </Badge>
        </button>
        <button
          onClick={() => setViewMode("score")}
          className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
            viewMode === "score"
              ? "bg-card text-primary shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          评分与面试建议
        </button>
      </div>

      {viewMode === "evidence" ? (
        <ResumeEvidenceView result={result} />
      ) : (
        <>

      {/* 维度评分 */}
      <div className="mb-6">
        <h3 className="font-medium text-foreground mb-4 flex items-center gap-2">
          <Target className="w-4 h-4 text-primary" />
          维度评分
        </h3>
        <div className="space-y-3">
          {result.dimensionScores.map((dim) => (
            <div key={dim.name} className="group">
              <div className="flex items-center justify-between text-sm mb-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-foreground">
                    {dim.nameZh}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {dim.name}
                  </span>
                  {dim.insufficientEvidence && (
                    <Badge
                      variant="outline"
                      className="text-[10px] px-1.5 py-0 h-4 text-amber-600 border-amber-200 bg-amber-50"
                    >
                      证据不足
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-mono font-medium text-foreground">
                    {dim.score ?? "?"}
                    <span className="text-xs text-muted-foreground font-normal">
                      /10
                    </span>
                  </span>
                  <Badge
                    variant="outline"
                    className={`text-[10px] px-1.5 py-0 h-4 ${
                      dim.confidence === "high"
                        ? "text-emerald-600 border-emerald-200 bg-emerald-50"
                        : dim.confidence === "medium"
                        ? "text-amber-600 border-amber-200 bg-amber-50"
                        : "text-slate-500 border-slate-200 bg-slate-50"
                    }`}
                  >
                    {dim.confidence === "high"
                      ? "高置信"
                      : dim.confidence === "medium"
                      ? "中置信"
                      : "低置信"}
                  </Badge>
                </div>
              </div>
              <div className="h-2 bg-border rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    (dim.score ?? 0) >= 8
                      ? "bg-gradient-to-r from-emerald-400 to-emerald-600"
                      : (dim.score ?? 0) >= 6
                      ? "bg-gradient-to-r from-amber-400 to-amber-600"
                      : "bg-gradient-to-r from-slate-300 to-slate-500"
                  }`}
                  style={{
                    width: `${dim.score ? dim.score * 10 : 10}%`,
                    opacity: dim.insufficientEvidence ? 0.5 : 1,
                  }}
                />
              </div>
              {dim.evidence && dim.evidence.length > 0 && (
                <div className="mt-2 space-y-1">
                  {dim.evidence.slice(0, 2).map((ev, i) => (
                    <div
                      key={i}
                      className="text-xs text-muted-foreground pl-3 border-l-2 border-primary/20"
                    >
                      {ev}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 证据不足的维度 */}
      {result.insufficientEvidence && result.insufficientEvidence.length > 0 && (
        <div className="mb-6 p-4 rounded-xl bg-amber-50/50 border border-amber-100">
          <div className="flex items-start gap-2">
            <HelpCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
            <div>
              <div className="text-sm font-medium text-amber-800 mb-1">
                证据不足的维度
              </div>
              <div className="text-xs text-amber-700">
                以下维度在简历中缺乏明确证据，建议在面试中重点考察：
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {result.insufficientEvidence.map((dim) => (
                  <Badge
                    key={dim}
                    variant="outline"
                    className="text-xs bg-white border-amber-200 text-amber-700"
                  >
                    {dim}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 推荐面试问题 */}
      {result.interviewQuestions && result.interviewQuestions.length > 0 && (
        <div>
          <h3 className="font-medium text-foreground mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            推荐面试问题
          </h3>
          <div className="space-y-2">
            {result.interviewQuestions.map((q, idx) => (
              <div
                key={idx}
                className="p-3 rounded-lg bg-muted/50 border border-border/50"
              >
                <div className="text-xs text-primary mb-1 font-medium">
                  Q{idx + 1}
                </div>
                <div className="text-sm text-foreground leading-relaxed">
                  {q}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
        </>
      )}
    </Card>
  );
}

function ResumeEvidenceView({ result }: { result: MatchResult }) {
  const annotations = result.resumeAnnotations ?? [];
  const resumeLines = (result.resumeContent || "暂无简历原文")
    .split("\n")
    .map((line) => line.trimEnd());
  const evidenceCount = annotations.filter((item) => item.kind === "evidence").length;
  const gapCount = annotations.filter((item) => item.kind === "gap").length;

  return (
    <div>
      <div className="mb-5 rounded-xl border border-primary/10 bg-primary/[0.035] p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <MessageSquareText className="h-4 w-4 text-primary" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-foreground">AI 证据审阅</span>
              <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
                {evidenceCount} 条能力证据
              </Badge>
              {gapCount > 0 && (
                <Badge className="border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-50">
                  {gapCount} 条待验证
                </Badge>
              )}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              AI 只引用简历原文，不补写候选人经历。绿色代表较强证据，琥珀色代表相关信号，灰色虚线代表信息不足。
            </p>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-[#fffdfa] shadow-[0_8px_30px_-24px_rgba(30,58,95,0.35)]">
        <div className="flex items-center justify-between border-b border-border/70 bg-muted/30 px-5 py-3">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <FileText className="h-4 w-4 text-primary" />
            原始简历 · {result.candidateName}
          </div>
          <span className="text-[11px] text-muted-foreground">高亮内容由 AI 标注</span>
        </div>

        <div className="max-h-[680px] overflow-y-auto p-5 md:p-6">
          <div className="space-y-1 font-sans text-sm leading-7">
            {resumeLines.map((line, index) => {
              const lineAnnotations = annotations.filter((annotation) =>
                line.includes(annotation.quote)
              );
              const isHeading =
                line.length > 0 &&
                !line.startsWith("-") &&
                (line.endsWith("：") || index < 2);

              if (!line) {
                return <div key={`blank-${index}`} className="h-3" />;
              }

              return (
                <AnnotatedResumeLine
                  key={`${index}-${line}`}
                  line={line}
                  annotations={lineAnnotations}
                  isHeading={isHeading}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function AnnotatedResumeLine({
  line,
  annotations,
  isHeading,
}: {
  line: string;
  annotations: ResumeAnnotation[];
  isHeading: boolean;
}) {
  const primaryAnnotation = annotations[0];
  const strengthStyles = primaryAnnotation
    ? primaryAnnotation.kind === "gap"
      ? "border-slate-300 bg-slate-50/80"
      : primaryAnnotation.strength === "strong"
      ? "border-emerald-400 bg-emerald-50/70"
      : "border-amber-300 bg-amber-50/70"
    : "border-transparent";

  const renderLine = () => {
    if (!primaryAnnotation) return line;
    const quoteIndex = line.indexOf(primaryAnnotation.quote);
    if (quoteIndex < 0) return line;
    const before = line.slice(0, quoteIndex);
    const after = line.slice(quoteIndex + primaryAnnotation.quote.length);
    const highlightClass =
      primaryAnnotation.kind === "gap"
        ? "bg-transparent decoration-slate-400 decoration-dashed"
        : primaryAnnotation.strength === "strong"
        ? "bg-emerald-100/80 decoration-emerald-500"
        : "bg-amber-100/80 decoration-amber-500";

    return (
      <>
        {before}
        <mark className={`rounded-sm px-0.5 text-inherit underline decoration-2 underline-offset-4 ${highlightClass}`}>
          {primaryAnnotation.quote}
        </mark>
        {after}
      </>
    );
  };

  return (
    <div className={`rounded-lg border-l-2 px-3 py-1.5 transition-colors ${strengthStyles}`}>
      <div className={isHeading ? "font-semibold text-foreground" : "text-foreground/85"}>
        {renderLine()}
      </div>
      {annotations.map((annotation) => (
        <div
          key={annotation.id}
          className={`mt-2 mb-1 rounded-lg border p-3 ${
            annotation.kind === "gap"
              ? "border-slate-200 bg-white/80"
              : annotation.strength === "strong"
              ? "border-emerald-200 bg-white/85"
              : "border-amber-200 bg-white/85"
          }`}
        >
          <div className="flex flex-wrap items-center gap-2">
            <Quote className={`h-3.5 w-3.5 ${annotation.kind === "gap" ? "text-slate-500" : "text-primary"}`} />
            <Badge
              variant="outline"
              className={
                annotation.kind === "gap"
                  ? "border-slate-200 bg-slate-50 text-slate-600"
                  : annotation.strength === "strong"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-amber-200 bg-amber-50 text-amber-700"
              }
            >
              {annotation.competencyName}
            </Badge>
            <span className="text-[11px] font-medium text-muted-foreground">
              {annotation.kind === "gap"
                ? "证据待验证"
                : annotation.strength === "strong"
                ? "强证据"
                : "相关信号"}
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">AI 批注：</span>
            {annotation.note}
          </p>
        </div>
      ))}
    </div>
  );
}
