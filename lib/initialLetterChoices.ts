import {
  DEFAULT_CHOICES,
  RECIPIENTS,
  WALLET_CHOICES,
  type LetterChoices,
  type RecipientId,
  type WhoKnowsId,
} from "@/lib/letterChoices";
import type { Answers } from "@/lib/pathLogic";
import { NO_HARDWARE_WALLET } from "@/lib/wallets";

/** Map planner heir answers onto letter recipient choices. Adult child stays unset until son/daughter is tapped. */
export function recipientFromHeir(heir: string | undefined): RecipientId | null {
  if (heir === "Spouse / partner") return "partner";
  if (heir === "Adult child") return null;
  if (heir === "Other trusted family member") return "another";
  if (heir?.includes("professional executor") || heir?.includes("Lawyer") || heir?.includes("Solicitor")) {
    return "executor";
  }
  return "partner";
}

export function whoKnowsFromAnswers(answers: Answers): WhoKnowsId {
  if (
    answers.othersInvolved === "Yes, include my solicitor" ||
    answers.othersInvolved === "Yes, include my lawyer"
  ) {
    return "solicitor";
  }
  return DEFAULT_CHOICES.whoKnows;
}

export function initialLetterChoices(answers: Answers, walletLabel: string | undefined): LetterChoices {
  const wallet =
    walletLabel && WALLET_CHOICES.includes(walletLabel) ? walletLabel : NO_HARDWARE_WALLET;
  return {
    ...DEFAULT_CHOICES,
    wallet,
    recipient: recipientFromHeir(answers.heir),
    whoKnows: whoKnowsFromAnswers(answers),
  };
}

export function needsChildRecipientPick(answers: Answers, recipient: RecipientId | null): boolean {
  return answers.heir === "Adult child" && recipient !== "son" && recipient !== "daughter";
}

export function recipientOptionsForAnswers(answers: Answers) {
  if (answers.heir !== "Adult child") return [...RECIPIENTS];
  const childFirst = RECIPIENTS.filter((item) => item.id === "son" || item.id === "daughter");
  const rest = RECIPIENTS.filter((item) => item.id !== "son" && item.id !== "daughter");
  return [...childFirst, ...rest];
}
