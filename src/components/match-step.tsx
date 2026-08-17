"use client";

// 旧版单候选人匹配组件（已被 screening-mode 替代，保留用于备用参考）
// 如需使用，可在 page.tsx 中导入并渲染

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  FileText,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import type { MatchResult } from "@/types/talent-spec";

interface MatchStepProps {
  specText?: string;
}

export function MatchStep({ specText = "AI 产品经理" }: MatchStepProps) {
  const [resume, setResume] = useState("");
  const [result, setResult] = useState<MatchResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleMatch = async () => {
    if (!resume.trim()) return;
    setIsAnalyzing(true);
    try {
      const res = await fetch("/api/match/candidate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resume,
          specText,
          candidateName: "候选人",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setResult(data);
      }
    } catch (err) {
      console.error("匹配失败", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-600 text-sm font-medium mb-4">
          <FileText className="w-4 h-4" />
          候选人匹配
        </div>
        <h1 className="text-2xl font-semibold text-foreground mb-2">
          基于证据的候选人评估
        </h1>
        <p className="text-muted-foreground">
          Trait → Evidence → Strength → Confidence
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
            <h3 className="font-medium text-foreground mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              候选人简历
            </h3>
            <Textarea
              placeholder="粘贴候选人简历..."
              className="min-h-[300px] resize-none text-sm"
              value={resume}
              onChange={(e) => setResume(e.target.value)}
            />
            <Button
              className="w-full mt-4 gap-2"
              onClick={handleMatch}
              disabled={!resume.trim() || isAnalyzing}
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  分析中...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  开始匹配分析
                </>
              )}
            </Button>
          </div>
        </div>

        <div>
          {result ? (
            <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground">
                  {result.candidateName}
                </h3>
                <span className="text-3xl font-bold font-mono text-primary">
                  {result.overallScore}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 mb-4 text-center">
                <div className="p-3 rounded-lg bg-muted/50">
                  <div className="text-lg font-semibold text-emerald-600 font-mono">
                    {result.evidenceFit}
                  </div>
                  <div className="text-xs text-muted-foreground">Evidence</div>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <div className="text-lg font-semibold text-amber-600 font-mono">
                    {result.potentialFit}
                  </div>
                  <div className="text-xs text-muted-foreground">Potential</div>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <div className="text-lg font-semibold text-primary font-mono">
                    {result.confidence}%
                  </div>
                  <div className="text-xs text-muted-foreground">Confidence</div>
                </div>
              </div>

              <div className="space-y-2">
                {result.dimensionScores.map((dim) => (
                  <div key={dim.competencyId} className="text-sm">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-foreground">{dim.nameZh || dim.name}</span>
                      <span className="font-mono">
                        {dim.score ?? "?"}
                      </span>
                    </div>
                    <div className="h-1.5 bg-border rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{ width: `${(dim.score ?? 0) * 10}%`, opacity: dim.insufficientEvidence ? 0.4 : 1 }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-card rounded-2xl border border-border p-6 shadow-sm h-full flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="text-sm">粘贴简历后开始匹配分析</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
