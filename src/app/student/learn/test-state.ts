export interface TestResultState {
  submitted: boolean;
  score: number;
  maxScore: number;
  correct: number;
  total: number;
  pct: number;
  status: "pass" | "fail" | null;
  preview: boolean;
  penaltyApplied: number;
}

export const initialTestState: TestResultState = {
  submitted: false,
  score: 0,
  maxScore: 0,
  correct: 0,
  total: 0,
  pct: 0,
  status: null,
  preview: false,
  penaltyApplied: 0,
};
