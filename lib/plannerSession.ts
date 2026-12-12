import type { Jurisdiction } from "@/lib/jurisdictions";
import type { Answers } from "@/lib/pathLogic";
import { buildSteps, PLANNER_STEP_COUNT } from "@/lib/plannerSteps";

export type PlannerSession = {
  step: number;
  answers: Answers;
  finished: boolean;
};

const BLOCKS_ON_NO = new Set(["selfCustody", "someoneToRecover", "writtenInstructions"]);

/** Index of the first question that has no saved answer, or -1 when every question is answered. */
export function firstUnansweredStep(answers: Answers): number {
  const jurisdiction = (answers.country as Jurisdiction | undefined) ?? null;
  return buildSteps(jurisdiction).findIndex((step) => !answers[step.id]);
}

export function answersAreComplete(answers: Answers): boolean {
  return Boolean(answers.country) && firstUnansweredStep(answers) === -1;
}

/**
 * Apply the selected answer for the current step.
 * Completing the last step keeps the answers and marks the session finished.
 * It does not clear them. A missing answer sends the session back to that question.
 */
export function answerCurrentStep(
  session: PlannerSession,
  value: string,
): { session: PlannerSession; blocked: string | null } {
  const jurisdiction = (session.answers.country as Jurisdiction | undefined) ?? null;
  const step = buildSteps(jurisdiction)[session.step];
  if (!step) return { session, blocked: null };
  const answers = { ...session.answers, [step.id]: value };
  if (BLOCKS_ON_NO.has(step.id) && value === "No") {
    return { session: { step: session.step, answers, finished: false }, blocked: step.id };
  }
  if (session.step >= PLANNER_STEP_COUNT - 1) {
    const missing = firstUnansweredStep(answers);
    if (missing >= 0) return { session: { step: missing, answers, finished: false }, blocked: null };
    return { session: { step: session.step, answers, finished: true }, blocked: null };
  }
  return { session: { step: session.step + 1, answers, finished: false }, blocked: null };
}
