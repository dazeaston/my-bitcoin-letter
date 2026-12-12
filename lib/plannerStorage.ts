import { allowedAnswers, PLANNER_STEP_COUNT } from "@/lib/plannerSteps";

const CHOICES_KEY = "bip-planner-choices";
const CHECKLIST_KEY = "bip-next-step-ticks";

type SavedChoices = { step: number; answers: Record<string, string>; finished: boolean };

const EMPTY_CHOICES: SavedChoices = { step: 0, answers: {}, finished: false };
const choiceListeners = new Set<() => void>();
const checklistListeners = new Set<() => void>();
const emptyTicksByCount = new Map<number, boolean[]>();
let choicesSnapshot: SavedChoices = EMPTY_CHOICES;
let choicesRaw: string | null | undefined;
let checklistSnapshot: boolean[] = [];
let checklistRaw: string | null | undefined;
let checklistCount = -1;

function notify(listeners: Set<() => void>) {
  for (const listener of listeners) listener();
}

function emptyTicks(count: number): boolean[] {
  const cached = emptyTicksByCount.get(count);
  if (cached) return cached;
  const ticks = Array(count).fill(false);
  emptyTicksByCount.set(count, ticks);
  return ticks;
}

export function loadChoices(): SavedChoices | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(CHOICES_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedChoices;
    const allowed = allowedAnswers();
    const answers: Record<string, string> = {};
    for (const [key, value] of Object.entries(parsed.answers ?? {})) {
      if (typeof value === "string" && allowed[key]?.has(value)) answers[key] = value;
    }
    const step = Number.isInteger(parsed.step)
      ? Math.min(Math.max(0, parsed.step), PLANNER_STEP_COUNT - 1)
      : 0;
    return { step, answers, finished: parsed.finished === true };
  } catch {
    return null;
  }
}

export function saveChoices(step: number, answers: Record<string, string>, finished = false) {
  if (typeof window === "undefined") return;
  const allowed = allowedAnswers();
  const safe: Record<string, string> = {};
  for (const [key, value] of Object.entries(answers)) {
    if (allowed[key]?.has(value)) safe[key] = value;
  }
  const safeStep = Math.min(Math.max(0, step), PLANNER_STEP_COUNT - 1);
  const snapshot: SavedChoices = { step: safeStep, answers: safe, finished };
  window.sessionStorage.setItem(CHOICES_KEY, JSON.stringify(snapshot));
  choicesSnapshot = snapshot;
  choicesRaw = window.sessionStorage.getItem(CHOICES_KEY);
  notify(choiceListeners);
}

export function clearChoices() {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(CHOICES_KEY);
  choicesSnapshot = EMPTY_CHOICES;
  choicesRaw = null;
  notify(choiceListeners);
}

export function subscribeChoices(listener: () => void) {
  choiceListeners.add(listener);
  return () => {
    choiceListeners.delete(listener);
  };
}

export function getChoicesSnapshot(): SavedChoices {
  if (typeof window === "undefined") return EMPTY_CHOICES;
  const raw = window.sessionStorage.getItem(CHOICES_KEY);
  if (raw === choicesRaw) return choicesSnapshot;
  choicesRaw = raw;
  choicesSnapshot = loadChoices() ?? EMPTY_CHOICES;
  return choicesSnapshot;
}

export function getServerChoicesSnapshot(): SavedChoices {
  return EMPTY_CHOICES;
}

export function loadChecklistTicks(count: number): boolean[] {
  if (typeof window === "undefined") return Array(count).fill(false);
  try {
    const raw = window.sessionStorage.getItem(CHECKLIST_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown[]) : [];
    return Array.from({ length: count }, (_, index) => parsed[index] === true);
  } catch {
    return Array(count).fill(false);
  }
}

export function saveChecklistTicks(ticks: boolean[]) {
  if (typeof window === "undefined") return;
  const safe = ticks.map((tick) => tick === true);
  window.sessionStorage.setItem(CHECKLIST_KEY, JSON.stringify(safe));
  checklistSnapshot = safe;
  checklistRaw = window.sessionStorage.getItem(CHECKLIST_KEY);
  checklistCount = safe.length;
  notify(checklistListeners);
}

export function subscribeChecklist(listener: () => void) {
  checklistListeners.add(listener);
  return () => {
    checklistListeners.delete(listener);
  };
}

export function getChecklistSnapshot(count: number): boolean[] {
  if (typeof window === "undefined") return emptyTicks(count);
  const raw = window.sessionStorage.getItem(CHECKLIST_KEY);
  if (raw === checklistRaw && checklistCount === count) return checklistSnapshot;
  checklistRaw = raw;
  checklistCount = count;
  checklistSnapshot = raw ? loadChecklistTicks(count) : emptyTicks(count);
  return checklistSnapshot;
}

export function getServerChecklistSnapshot(count: number): boolean[] {
  return emptyTicks(count);
}
