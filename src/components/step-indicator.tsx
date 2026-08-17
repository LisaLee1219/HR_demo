"use client";

import { useApp } from "@/store/app-context";
import { Check, Search, Target, Users } from "lucide-react";

const steps = [
  { id: "input", label: "描述需求", icon: Search },
  { id: "clarify", label: "精准澄清", icon: Target },
  { id: "spec", label: "Talent Spec", icon: Check },
  { id: "match", label: "候选人匹配", icon: Users },
];

export function StepIndicator() {
  const { state } = useApp();
  const currentStepIndex = steps.findIndex((s) => s.id === state.step);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between relative">
        {/* 连接线 */}
        <div className="absolute top-5 left-8 right-8 h-0.5 bg-border -z-0">
          <div
            className="h-full bg-gradient-to-r from-primary to-amber-500 transition-all duration-500"
            style={{
              width:
                currentStepIndex > 0
                  ? `${(currentStepIndex / (steps.length - 1)) * 100}%`
                  : "0%",
            }}
          />
        </div>

        {steps.map((step, index) => {
          const Icon = step.icon;
          const isActive = index === currentStepIndex;
          const isCompleted = index < currentStepIndex;

          return (
            <div
              key={step.id}
              className="flex flex-col items-center relative z-10"
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 border-2 ${
                  isCompleted
                    ? "bg-primary border-primary text-primary-foreground"
                    : isActive
                    ? "bg-primary/10 border-primary text-primary scale-110"
                    : "bg-background border-border text-muted-foreground"
                }`}
              >
                {isCompleted ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <Icon className="w-5 h-5" />
                )}
              </div>
              <span
                className={`mt-2 text-xs font-medium transition-colors ${
                  isActive
                    ? "text-foreground"
                    : isCompleted
                    ? "text-primary"
                    : "text-muted-foreground"
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
