"use client";

import { createContext, useContext, useReducer, ReactNode } from "react";
import type {
  AbstractPreference,
  ClarificationQuestion,
  TalentSpec,
  CandidateResume,
  MatchResult,
  ClarificationStep,
} from "@/types/talent-spec";

interface AppState {
  step: ClarificationStep;
  originalInput: string;
  preferences: AbstractPreference[];
  questions: ClarificationQuestion[];
  currentQuestionIndex: number;
  talentSpec: TalentSpec | null;
  candidates: CandidateResume[];
  matchResults: MatchResult[];
  isAnalyzing: boolean;
}

type AppAction =
  | { type: "SET_STEP"; payload: ClarificationStep }
  | { type: "SET_INPUT"; payload: string }
  | { type: "SET_PREFERENCES"; payload: AbstractPreference[] }
  | { type: "SET_QUESTIONS"; payload: ClarificationQuestion[] }
  | { type: "SET_CURRENT_QUESTION_INDEX"; payload: number }
  | { type: "UPDATE_QUESTION_OPTIONS"; payload: { questionId: string; optionIds: string[] } }
  | { type: "ADD_QUESTION"; payload: ClarificationQuestion }
  | { type: "SET_TALENT_SPEC"; payload: TalentSpec }
  | { type: "SET_CANDIDATES"; payload: CandidateResume[] }
  | { type: "ADD_CANDIDATE"; payload: CandidateResume }
  | { type: "SET_MATCH_RESULTS"; payload: MatchResult[] }
  | { type: "ADD_MATCH_RESULT"; payload: MatchResult }
  | { type: "SET_ANALYZING"; payload: boolean }
  | { type: "RESET" };

const initialState: AppState = {
  step: "input",
  originalInput: "",
  preferences: [],
  questions: [],
  currentQuestionIndex: 0,
  talentSpec: null,
  candidates: [],
  matchResults: [],
  isAnalyzing: false,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "SET_STEP":
      return { ...state, step: action.payload };
    case "SET_INPUT":
      return { ...state, originalInput: action.payload };
    case "SET_PREFERENCES":
      return { ...state, preferences: action.payload };
    case "SET_QUESTIONS":
      return { ...state, questions: action.payload };
    case "SET_CURRENT_QUESTION_INDEX":
      return { ...state, currentQuestionIndex: action.payload };
    case "UPDATE_QUESTION_OPTIONS": {
      const { questionId, optionIds } = action.payload;
      return {
        ...state,
        questions: state.questions.map((q) =>
          q.id === questionId
            ? {
                ...q,
                options: q.options.map((opt) => ({
                  ...opt,
                  selected: optionIds.includes(opt.id),
                })),
              }
            : q
        ),
      };
    }
    case "ADD_QUESTION":
      return { ...state, questions: [...state.questions, action.payload] };
    case "SET_TALENT_SPEC":
      return { ...state, talentSpec: action.payload };
    case "SET_CANDIDATES":
      return { ...state, candidates: action.payload };
    case "ADD_CANDIDATE":
      return { ...state, candidates: [...state.candidates, action.payload] };
    case "SET_MATCH_RESULTS":
      return { ...state, matchResults: action.payload };
    case "ADD_MATCH_RESULT":
      return { ...state, matchResults: [...state.matchResults, action.payload] };
    case "SET_ANALYZING":
      return { ...state, isAnalyzing: action.payload };
    case "RESET":
      return initialState;
    default:
      return state;
  }
}

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within AppProvider");
  }
  return context;
}
