"use client";

import { useState } from "react";
import { useApp } from "@/store/app-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, ChevronRight, AlertTriangle, ArrowRight, RotateCcw } from "lucide-react";
import type {
  AbstractPreference,
  ClarificationQuestion,
  AmbiguityLevel,
  CompetencyDimension,
  TalentSpec,
} from "@/types/talent-spec";
import { createDemoDrilldown, DEMO_TALENT_SPEC } from "@/lib/demo-data";

function getAmbiguityLabel(level: AmbiguityLevel): string {
  switch (level) {
    case "high":
      return "高模糊度";
    case "medium":
      return "中模糊度";
    case "low":
      return "低模糊度";
  }
}

function getAmbiguityColor(level: AmbiguityLevel): string {
  switch (level) {
    case "high":
      return "ambiguity-high";
    case "medium":
      return "ambiguity-medium";
    case "low":
      return "ambiguity-low";
  }
}

// 模糊词卡片
function PreferenceCard({
  pref,
  isActive,
  isCompleted,
  onClick,
}: {
  pref: AbstractPreference;
  isActive: boolean;
  isCompleted: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-4 rounded-xl border transition-all duration-200 card-hover ${
        isActive
          ? "border-primary bg-primary/5 shadow-sm"
          : isCompleted
          ? "border-emerald-200 bg-emerald-50/50"
          : "border-border bg-card hover:border-primary/30"
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <span className="font-semibold text-foreground text-lg">{pref.word}</span>
        {isCompleted ? (
          <Check className="w-5 h-5 text-emerald-500" />
        ) : (
          <Badge variant="outline" className={`${getAmbiguityColor(pref.ambiguity)} border-0 text-xs`}>
            {pref.ambiguityScore}% 模糊
          </Badge>
        )}
      </div>
      <div className="text-xs text-muted-foreground">
        {getAmbiguityLabel(pref.ambiguity)}
        {pref.isSensitive && (
          <span className="ml-2 inline-flex items-center gap-1 text-amber-600">
            <AlertTriangle className="w-3 h-3" />
            需注意
          </span>
        )}
      </div>
      {/* 进度条 */}
      <div className="mt-3 h-1 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${
            isCompleted ? "bg-emerald-500" : isActive ? "bg-primary" : "bg-transparent"
          }`}
          style={{ width: isCompleted ? "100%" : isActive ? "40%" : "0%" }}
        />
      </div>
    </button>
  );
}

export function ClarifyStep({
  onCompleted,
}: {
  onCompleted?: (spec: TalentSpec) => void;
}) {
  const { state, dispatch } = useApp();
  const [currentPrefIndex, setCurrentPrefIndex] = useState(0);
  const [isDrillingDown, setIsDrillingDown] = useState(false);
  const [completedPrefs, setCompletedPrefs] = useState<Set<string>>(new Set());
  const [clarifiedResults, setClarifiedResults] = useState<
    Array<{
      preference: AbstractPreference;
      competencies: CompetencyDimension[];
    }>
  >([]);

  const currentPref = state.preferences[currentPrefIndex];
  // 找到当前 preference 对应的所有问题
  const prefQuestions = state.questions.filter(
    (q) => q.preferenceId === currentPref?.id
  );
  const currentQuestion = prefQuestions[prefQuestions.length - 1]; // 总是处理最新的问题

  const selectedOptionIds = currentQuestion?.options
    .filter((o) => o.selected)
    .map((o) => o.id);

  const showDemoSpec = () => {
    const demoSpec: TalentSpec = {
      ...DEMO_TALENT_SPEC,
      originalInput: state.originalInput || DEMO_TALENT_SPEC.originalInput,
      clarifiedAt: new Date().toISOString(),
    };
    dispatch({ type: "SET_TALENT_SPEC", payload: demoSpec });
    dispatch({ type: "SET_STEP", payload: "spec" });
    onCompleted?.(demoSpec);
  };

  const handleOptionToggle = (optionId: string) => {
    if (!currentQuestion) return;

    const currentSelected = currentQuestion.options
      .filter((o) => o.selected)
      .map((o) => o.id);

    let newSelected: string[];
    if (currentQuestion.allowsMultiple) {
      newSelected = currentSelected.includes(optionId)
        ? currentSelected.filter((id) => id !== optionId)
        : [...currentSelected, optionId];
    } else {
      newSelected = currentSelected.includes(optionId) ? [] : [optionId];
    }

    dispatch({
      type: "UPDATE_QUESTION_OPTIONS",
      payload: { questionId: currentQuestion.id, optionIds: newSelected },
    });
  };

  const handleConfirm = async () => {
    if (!currentPref || !currentQuestion || !selectedOptionIds || selectedOptionIds.length === 0) return;

    setIsDrillingDown(true);

    try {
      await new Promise((resolve) => window.setTimeout(resolve, 350));
      const data = createDemoDrilldown(currentPref, currentQuestion.currentDepth);

      if (data.canStop && data.competencies) {
        // 这个维度澄清完成了
        setClarifiedResults((prev) => [
          ...prev,
          { preference: currentPref, competencies: data.competencies },
        ]);
        setCompletedPrefs((prev) => new Set(prev).add(currentPref.id));

        // 移动到下一个 preference
        if (currentPrefIndex < state.preferences.length - 1) {
          setCurrentPrefIndex(currentPrefIndex + 1);
        } else {
          // 全部完成，生成 Talent Spec
          await generateTalentSpec([
            ...clarifiedResults,
            { preference: currentPref, competencies: data.competencies },
          ]);
        }
      } else if (data.nextQuestion) {
        // 继续下钻
        dispatch({ type: "ADD_QUESTION", payload: data.nextQuestion });
      }
    } catch (error) {
      console.error("Drilldown error:", error);
    } finally {
      setIsDrillingDown(false);
    }
  };

  const generateTalentSpec = async (results: typeof clarifiedResults) => {
    try {
      void results;
      await new Promise((resolve) => window.setTimeout(resolve, 400));
      const data = {
        ...DEMO_TALENT_SPEC,
        originalInput: state.originalInput,
      };
      const fullSpec: TalentSpec = {
        ...data,
        id: `spec_${Date.now()}`,
        originalInput: state.originalInput,
        evidenceSignals: [],
        clarifiedAt: new Date().toISOString(),
      };
      dispatch({
        type: "SET_TALENT_SPEC",
        payload: fullSpec,
      });
      dispatch({ type: "SET_STEP", payload: "spec" });
      if (onCompleted) {
        onCompleted(fullSpec);
      }
    } catch (error) {
      console.error("Generate spec error:", error);
    }
  };

  const handleSkip = () => {
    if (!currentPref) return;
    // 跳过当前维度，直接到下一个
    if (currentPrefIndex < state.preferences.length - 1) {
      setCompletedPrefs((prev) => new Set(prev).add(currentPref.id));
      setCurrentPrefIndex(currentPrefIndex + 1);
    } else {
      // 最后一个也跳过，直接生成 spec（使用已澄清的结果）
      if (clarifiedResults.length > 0) {
        generateTalentSpec(clarifiedResults);
      }
    }
  };

  if (!currentPref || !currentQuestion) {
    return <div>加载中...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto animate-fade-in-up">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold text-foreground mb-2">
          让我们把模糊的描述变具体
        </h2>
        <p className="text-muted-foreground">
          点击每个关键词，通过几个问题澄清你真正想表达的意思
        </p>
        <Button variant="outline" size="sm" className="mt-4 gap-2" onClick={showDemoSpec}>
          <ArrowRight className="w-4 h-4" />
          演示模式：直接查看完整画像
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 左侧：模糊词列表 */}
        <div className="lg:col-span-1 space-y-3">
          <div className="text-sm font-medium text-muted-foreground mb-2">
            识别到 {state.preferences.length} 个模糊关键词
          </div>
          {state.preferences.map((pref, idx) => (
            <PreferenceCard
              key={pref.id}
              pref={pref}
              isActive={idx === currentPrefIndex}
              isCompleted={completedPrefs.has(pref.id)}
              onClick={() => setCurrentPrefIndex(idx)}
            />
          ))}
        </div>

        {/* 右侧：当前问题 */}
        <div className="lg:col-span-2">
          <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
            {/* 当前词头部 */}
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <span className="font-bold text-primary text-lg">
                  {currentPref.word.charAt(0)}
                </span>
              </div>
              <div>
                <div className="font-semibold text-foreground text-lg">
                  「{currentPref.word}」
                </div>
                <div className="text-sm text-muted-foreground">
                  第 {currentQuestion.currentDepth} 层澄清 / 共 {currentQuestion.maxDepth} 层
                </div>
              </div>
              {currentPref.isSensitive && (
                <Badge
                  variant="outline"
                  className="ml-auto border-amber-200 bg-amber-50 text-amber-700"
                >
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  敏感词提示
                </Badge>
              )}
            </div>

            {/* 敏感词特殊提示 */}
            {currentPref.isSensitive && currentPref.sensitivityNote && (
              <div className="mb-5 p-4 rounded-lg bg-amber-50 border border-amber-200">
                <p className="text-sm text-amber-800">
                  {currentPref.sensitivityNote}
                </p>
              </div>
            )}

            {/* 问题 */}
            <div className="mb-5">
              <h3 className="font-medium text-foreground text-lg mb-1">
                {currentQuestion.question}
              </h3>
              <p className="text-sm text-muted-foreground">
                {currentQuestion.allowsMultiple ? "可多选" : "单选"}
              </p>
            </div>

            {/* 选项列表 */}
            <div className="space-y-2.5 mb-6">
              {currentQuestion.options.map((option, idx) => (
                <button
                  key={option.id}
                  onClick={() => handleOptionToggle(option.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-all duration-200 option-card ${
                    option.selected
                      ? "selected border-amber-400"
                      : "border-border hover:border-primary/30 hover:bg-muted/30"
                  }`}
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 w-5 h-5 rounded flex-shrink-0 flex items-center justify-center border-2 transition-all ${
                        option.selected
                          ? "bg-amber-500 border-amber-500"
                          : "border-muted-foreground/30"
                      }`}
                    >
                      {option.selected && (
                        <Check className="w-3.5 h-3.5 text-white" />
                      )}
                    </div>
                    <div>
                      <div className="font-medium text-foreground">
                        {option.label}
                      </div>
                      {option.description && (
                        <div className="text-sm text-muted-foreground mt-0.5">
                          {option.description}
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* 操作按钮 */}
            <div className="flex items-center justify-between pt-4 border-t border-border">
              <Button
                variant="ghost"
                onClick={handleSkip}
                className="text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                跳过这个词
              </Button>
              <Button
                onClick={handleConfirm}
                disabled={!selectedOptionIds || selectedOptionIds.length === 0 || isDrillingDown}
                className="gap-2"
              >
                {isDrillingDown ? (
                  <>
                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    继续深入...
                  </>
                ) : currentQuestion.currentDepth >= currentQuestion.maxDepth ? (
                  <>
                    完成此维度
                    <Check className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    确认并继续下钻
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* 进度指示 */}
          <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
            <span>
              {currentPrefIndex + 1} / {state.preferences.length} 个关键词
            </span>
            <span>
              已澄清 {completedPrefs.size} 个
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
