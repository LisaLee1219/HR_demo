"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Users, Target, ArrowRight, Lightbulb, Zap } from "lucide-react";
import { AppProvider, useApp } from "@/store/app-context";
import { InputStep } from "@/components/input-step";
import { ClarifyStep } from "@/components/clarify-step";
import { SpecStep } from "@/components/spec-step";
import { ScreeningMode } from "@/components/screening-mode";
import type { TalentSpec } from "@/types/talent-spec";

type AppMode = "home" | "clarify" | "screening";
type ClarifySubStep = "input" | "clarify" | "spec";

export default function Home() {
  return (
    <AppProvider>
      <HomeContent />
    </AppProvider>
  );
}

function HomeContent() {
  const { dispatch } = useApp();
  const [mode, setMode] = useState<AppMode>("home");
  const [clarifyStep, setClarifyStep] = useState<ClarifySubStep>("input");
  const [talentSpec, setTalentSpec] = useState<TalentSpec | null>(null);

  const goToClarify = () => {
    dispatch({ type: "RESET" });
    setTalentSpec(null);
    setMode("clarify");
    setClarifyStep("input");
  };

  const goToScreening = () => {
    setTalentSpec(null);
    setMode("screening");
  };

  const goHome = () => {
    dispatch({ type: "RESET" });
    setMode("home");
    setClarifyStep("input");
  };

  // 从 Spec 直接跳转去筛选
  const goScreeningFromSpec = () => {
    setMode("screening");
  };

  if (mode === "home") {
    return <HomePage onClarify={goToClarify} onScreening={goToScreening} />;
  }

  if (mode === "screening") {
    return (
      <ScreeningMode
        onBack={goHome}
        initialSpec={talentSpec}
      />
    );
  }

  // 画像澄清模式
  return (
    <div className="min-h-screen bg-background">
      <ClarifyHeader
        step={clarifyStep}
        onBack={goHome}
        onReset={() => setClarifyStep("input")}
      />
      <main className="px-4 py-8 md:py-12">
        {clarifyStep === "input" && (
          <InputStep
            onAnalyzed={() => setClarifyStep("clarify")}
          />
        )}
        {clarifyStep === "clarify" && (
          <ClarifyStep
            onCompleted={(spec) => {
              setTalentSpec(spec);
              setClarifyStep("spec");
            }}
          />
        )}
        {clarifyStep === "spec" && talentSpec && (
          <SpecStep
            spec={talentSpec}
            onGoScreening={goScreeningFromSpec}
          />
        )}
      </main>
      <Footer />
    </div>
  );
}

function HomePage({
  onClarify,
  onScreening,
}: {
  onClarify: () => void;
  onScreening: () => void;
}) {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="px-4 py-12 md:py-20">
        <div className="max-w-5xl mx-auto">
          {/* Hero */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-5">
              <Sparkles className="w-4 h-4" />
              Talent Spec Clarifier
            </div>
            <h1 className="text-4xl md:text-5xl font-semibold text-foreground mb-5 tracking-tight leading-tight">
              把模糊的招聘直觉
              <br />
              <span className="gradient-text">变成可验证的标准</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              AI 帮你把「聪明、好奇、年轻」这类抽象描述，逐层拆解成结构化、可观察、可用于筛选的 Talent Specification
            </p>
          </div>

          {/* 两种模式卡片 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
            {/* 模式一：画像澄清 */}
            <button
              onClick={onClarify}
              className="group text-left bg-card rounded-2xl border border-border p-8 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 card-hover"
            >
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Target className="w-7 h-7 text-white" />
              </div>
              <Badge className="mb-3 bg-indigo-50 text-indigo-700 border-indigo-100 hover:bg-indigo-50">
                模式 01
              </Badge>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                制作招聘画像
              </h2>
              <p className="text-muted-foreground mb-5 leading-relaxed">
                输入一句模糊的招聘描述，AI 帮你逐层澄清，生成完整的 Talent Specification — 包含能力维度、权重、行为证据信号
              </p>
              <div className="flex items-center gap-2 text-primary font-medium text-sm">
                开始制作
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>

              <div className="mt-6 pt-6 border-t border-border/50">
                <div className="text-xs text-muted-foreground mb-3">你可以：</div>
                <div className="flex flex-wrap gap-2">
                  {["模糊词检测", "三层下钻澄清", "生成 Talent Spec", "反事实对比"].map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2.5 py-1 rounded-full bg-muted text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </button>

            {/* 模式二：候选人筛选 */}
            <button
              onClick={onScreening}
              className="group text-left bg-card rounded-2xl border border-border p-8 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 card-hover"
            >
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Users className="w-7 h-7 text-white" />
              </div>
              <Badge className="mb-3 bg-amber-50 text-amber-700 border-amber-100 hover:bg-amber-50">
                模式 02
              </Badge>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                批量候选人筛选
              </h2>
              <p className="text-muted-foreground mb-5 leading-relaxed">
                上传大量候选人简历，基于你的 Talent Spec 进行证据化匹配，输出排序、维度评分、置信度和面试建议
              </p>
              <div className="flex items-center gap-2 text-primary font-medium text-sm">
                开始筛选
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>

              <div className="mt-6 pt-6 border-t border-border/50">
                <div className="text-xs text-muted-foreground mb-3">你可以：</div>
                <div className="flex flex-wrap gap-2">
                  {["批量上传简历", "证据化匹配", "三维评分", "面试问题生成"].map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2.5 py-1 rounded-full bg-muted text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </button>
          </div>

          {/* 方法论说明 */}
          <div className="bg-card/50 rounded-2xl border border-border/50 p-8">
            <div className="flex items-center gap-2 mb-6">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              <span className="font-medium text-foreground">核心理念</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  icon: "Adjective",
                  title: "从形容词到能力",
                  desc: "「聪明」→ Problem Framing、Learning Agility、Reasoning",
                },
                {
                  icon: "Evidence",
                  title: "从感觉到证据",
                  desc: "所有标准对应可观察的行为和简历/面试中的具体证据",
                },
                {
                  icon: "Confidence",
                  title: "诚实面对不足",
                  desc: "证据不足就明确标注，而不是硬给一个虚假的分数",
                },
              ].map((item, idx) => (
                <div key={idx}>
                  <div className="text-2xl font-bold text-primary/20 mb-2 font-mono">
                    {item.icon}
                  </div>
                  <div className="font-medium text-foreground mb-1">
                    {item.title}
                  </div>
                  <div className="text-sm text-muted-foreground leading-relaxed">
                    {item.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
      <div className="max-w-5xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-amber-500 flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-semibold text-foreground">
                Talent Spec Clarifier
              </div>
              <div className="text-xs text-muted-foreground">
                Persona Clarification Agent
              </div>
            </div>
          </div>
          <Badge variant="outline" className="text-xs border-emerald-200 bg-emerald-50 text-emerald-700">
            Demo 数据已就绪
          </Badge>
        </div>
      </div>
    </header>
  );
}

function ClarifyHeader({
  step,
  onBack,
  onReset,
}: {
  step: ClarifySubStep;
  onBack: () => void;
  onReset: () => void;
}) {
  const steps = [
    { id: "input", label: "描述需求" },
    { id: "clarify", label: "精准澄清" },
    { id: "spec", label: "Talent Spec" },
  ];
  const currentIndex = steps.findIndex((s) => s.id === step);

  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
      <div className="max-w-6xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowRight className="w-4 h-4 rotate-180" />
            返回首页
          </button>
          <div className="hidden sm:flex items-center gap-2">
            <span className="font-medium text-foreground text-sm">
              制作招聘画像
            </span>
          </div>
          {step !== "input" && (
            <button
              onClick={onReset}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              重新开始
            </button>
          )}
        </div>
      </div>
      {step !== "input" && (
        <div className="border-t border-border/50 bg-card/30">
          <div className="max-w-3xl mx-auto px-8 py-3">
            <MiniStepIndicator
              steps={steps.map((s) => s.label)}
              currentIndex={currentIndex}
            />
          </div>
        </div>
      )}
    </header>
  );
}

function MiniStepIndicator({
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
          className="h-full bg-gradient-to-r from-primary to-amber-500 transition-all duration-500"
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
                  ? "bg-primary text-primary-foreground"
                  : isActive
                  ? "bg-primary/10 text-primary ring-2 ring-primary/30"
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
                  ? "text-primary"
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

function Footer() {
  return (
    <footer className="border-t border-border/50 py-6 mt-12">
      <div className="max-w-5xl mx-auto px-4 text-center text-xs text-muted-foreground">
        <p>Talent Spec Clarifier · 把模糊的招聘直觉变成可验证的标准</p>
      </div>
    </footer>
  );
}
