"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { TalentSpec } from "@/types/talent-spec";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
} from "recharts";
import {
  ArrowRight,
  CheckCircle2,
  Star,
  Ban,
  Copy,
  Download,
  Users,
} from "lucide-react";

interface SpecStepProps {
  spec: TalentSpec;
  onGoScreening?: () => void;
}

export function SpecStep({ spec, onGoScreening }: SpecStepProps) {
  const [copied, setCopied] = useState(false);

  // 准备雷达图数据
  const radarData = spec.competencies.map((comp) => ({
    name: comp.nameZh,
    value: comp.weight,
    fullMark: 30,
  }));

  const handleCopySpec = () => {
    const text = JSON.stringify(spec, null, 2);
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSpec = () => {
    const blob = new Blob([JSON.stringify(spec, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${spec.title.replace(/\s+/g, "-").toLowerCase()}-talent-spec.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto animate-fade-in-up">
      {/* 头部 */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-sm font-medium mb-4">
          <CheckCircle2 className="w-4 h-4" />
          Talent Spec 已生成
        </div>
        <h1 className="text-3xl font-semibold text-foreground mb-2">
          {spec.title}
          <span className="text-muted-foreground font-normal"> — 人才画像规格书</span>
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          {spec.mission}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 左侧：能力维度雷达图 + 列表 */}
        <div className="lg:col-span-2 space-y-6">
          {/* 能力维度卡片 */}
          <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-semibold text-foreground text-lg">
                Top Attributes · 核心能力维度
              </h2>
              <Badge variant="outline" className="text-xs">
                共 {spec.competencies.length} 个维度
              </Badge>
            </div>

            {/* 雷达图 */}
            <div className="h-72 mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
                  <PolarGrid stroke="hsl(var(--border))" />
                  <PolarAngleAxis
                    dataKey="name"
                    tick={{
                      fill: "hsl(var(--muted-foreground))",
                      fontSize: 12,
                    }}
                  />
                  <PolarRadiusAxis
                    angle={90}
                    domain={[0, 30]}
                    tick={false}
                    axisLine={false}
                  />
                  <Radar
                    name="权重"
                    dataKey="value"
                    stroke="hsl(var(--primary))"
                    fill="hsl(var(--primary))"
                    fillOpacity={0.25}
                    strokeWidth={2}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* 能力维度详细列表 */}
            <div className="space-y-4">
              {spec.competencies.map((comp, idx) => (
                <div
                  key={comp.id}
                  className="p-4 rounded-xl border border-border hover:border-primary/20 transition-colors"
                  style={{ animationDelay: `${idx * 80}ms` }}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">
                          {comp.nameZh}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {comp.name}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <span className="text-lg font-bold text-primary">
                          {comp.weight}%
                        </span>
                        <span className="text-xs text-muted-foreground ml-1">
                          权重
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 权重进度条 */}
                  <div className="h-1.5 bg-muted rounded-full mb-3 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-amber-500 rounded-full transition-all duration-700"
                      style={{ width: `${comp.weight}%` }}
                    />
                  </div>

                  <p className="text-sm text-muted-foreground mb-3">
                    {comp.definition}
                  </p>

                  {/* 正向信号 */}
                  {comp.positiveSignals && (
                    <div className="flex flex-wrap gap-1.5">
                      {comp.positiveSignals.map(
                        (signal, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            {signal}
                          </span>
                        )
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 右侧：Must Have / Nice to Have / Not Relevant */}
        <div className="space-y-4">
          {/* Must Have */}
          <div className="bg-card rounded-2xl border border-border p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <h3 className="font-semibold text-foreground">Must Have</h3>
            </div>
            <ul className="space-y-2">
              {spec.mustHave.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm">
                  <span className="text-emerald-500 mt-0.5">✓</span>
                  <span className="text-foreground">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Nice to Have */}
          <div className="bg-card rounded-2xl border border-border p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                <Star className="w-4 h-4 text-amber-600" />
              </div>
              <h3 className="font-semibold text-foreground">Nice to Have</h3>
            </div>
            <ul className="space-y-2">
              {spec.niceToHave.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm">
                  <span className="text-amber-500 mt-0.5">★</span>
                  <span className="text-foreground">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Not Relevant */}
          <div className="bg-card rounded-2xl border border-border p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                <Ban className="w-4 h-4 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-foreground">Not Relevant</h3>
            </div>
            <p className="text-xs text-muted-foreground mb-3">
              以下因素不应作为判断标准
            </p>
            <ul className="space-y-2">
              {spec.notRelevant.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm">
                  <span className="text-muted-foreground mt-0.5">✕</span>
                  <span className="text-muted-foreground">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 操作按钮 */}
          <div className="space-y-2">
            {onGoScreening && (
              <Button
                onClick={onGoScreening}
                className="w-full gap-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700"
                size="lg"
              >
                <Users className="w-4 h-4" />
                用这个 Spec 批量筛选候选人
                <ArrowRight className="w-4 h-4" />
              </Button>
            )}
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 gap-1"
                onClick={handleCopySpec}
              >
                {copied ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    已复制
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    复制 JSON
                  </>
                )}
              </Button>
              <Button variant="outline" size="sm" className="flex-1 gap-1" onClick={handleDownloadSpec}>
                <Download className="w-3.5 h-3.5" />
                导出
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
