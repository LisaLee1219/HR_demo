"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Sparkles,
  Wand2,
  Loader2,
  Brain,
  Target,
  ArrowRight,
} from "lucide-react";
import { useApp } from "@/store/app-context";
import { createDemoDetection, DEMO_JOB_DESCRIPTION } from "@/lib/demo-data";

interface InputStepProps {
  onAnalyzed: () => void;
}

const EXAMPLES = [
  {
    label: "AI 产品经理",
    text: "我们想招一个 AI 产品经理，希望这个人聪明、有好奇心、年轻一点、对 AI 敏感。",
  },
  {
    label: "前端工程师",
    text: "要一个聪明的前端，能抗事，有 ownership，学习能力强，最好年轻有活力。",
  },
  {
    label: "增长负责人",
    text: "找一个增长 sense 好的，数据驱动，entrepreneurial，能从 0 到 1 搞事情。",
  },
];

export function InputStep({ onAnalyzed }: InputStepProps) {
  const { dispatch } = useApp();
  const [input, setInput] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    if (!input.trim()) return;
    setError("");
    setIsAnalyzing(true);
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 450));
      const data = createDemoDetection();
      dispatch({ type: "SET_INPUT", payload: input.trim() });
      dispatch({ type: "SET_PREFERENCES", payload: data.preferences });
      dispatch({ type: "SET_QUESTIONS", payload: data.questions });
      dispatch({ type: "SET_STEP", payload: "clarify" });
      onAnalyzed();
    } catch (err) {
      console.error("检测失败", err);
      setError("分析未完成，请稍后重试。");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-5">
          <Brain className="w-4 h-4" />
          Step 1 · 描述你的理想候选人
        </div>
        <h1 className="text-3xl md:text-4xl font-semibold text-foreground mb-4 tracking-tight">
          你想招什么样的人？
        </h1>
        <p className="text-muted-foreground max-w-xl mx-auto">
          哪怕是直觉化的描述也没关系 — 用你习惯的语言说出来，AI 会帮你把它拆解成精准、可验证的招聘标准。
        </p>
      </div>

      <Card className="p-6 md:p-8 shadow-sm card-hover">
        <div className="mb-4">
          <label className="block text-sm font-medium text-foreground mb-2">
            招聘描述
          </label>
          <Textarea
            placeholder="比如：我们想招一个 AI 产品经理，希望这个人聪明、有好奇心、年轻一点、对 AI 敏感。"
            className="min-h-[140px] resize-none text-base leading-relaxed"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <div className="mt-2 text-xs text-muted-foreground text-right">
            {input.length} 字
          </div>
        </div>

        {error && (
          <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
          <Button
            variant="outline"
            onClick={() => setInput(DEMO_JOB_DESCRIPTION)}
            disabled={isAnalyzing}
          >
            填入推荐演示案例
          </Button>
          <Button
            size="lg"
            onClick={handleAnalyze}
            disabled={!input.trim() || isAnalyzing}
            className="gap-2"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                正在检测模糊词…
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4" />
                开始澄清
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </Button>
        </div>
      </Card>

      {/* 示例 */}
      <div className="mt-10">
        <div className="text-sm text-muted-foreground mb-3">
          试试这些示例：
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {EXAMPLES.map((example) => (
            <button
              key={example.label}
              onClick={() => setInput(example.text)}
              className="text-left p-4 rounded-xl border border-border/80 bg-card/50 hover:border-primary/30 hover:bg-primary/5 transition-all group"
            >
              <div className="text-sm font-medium text-foreground mb-2 group-hover:text-primary transition-colors">
                {example.label}
              </div>
              <div className="text-xs text-muted-foreground line-clamp-2">
                {example.text}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 方法论提示 */}
      <div className="mt-12 p-5 rounded-xl bg-gradient-to-br from-indigo-50 to-amber-50/50 border border-indigo-100/50">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-white/80 flex items-center justify-center flex-shrink-0">
            <Target className="w-5 h-5 text-primary" />
          </div>
          <div>
            <div className="font-medium text-foreground mb-1">
              核心转换：Adjective → Competency → Behavior → Evidence
            </div>
            <div className="text-sm text-muted-foreground leading-relaxed">
              AI 不直接给你同义词，而是通过逐层下钻，把「聪明」变成 Problem Framing、Learning Agility
              等可观察的能力维度，再对应到简历和面试中的具体证据。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
