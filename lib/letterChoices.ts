import { NO_HARDWARE_WALLET, WALLET_OPTIONS } from "@/lib/wallets";

export type RecipientId = "wife" | "husband" | "partner" | "son" | "daughter" | "executor" | "another";
export type LetterKeepId = "solicitor" | "bank" | "home" | "executor" | "later";
export type WhoKnowsId = "nobody" | "executor" | "solicitor" | "recipient";
export type ToneId = "plain" | "detailed";

export type LetterChoices = {
  /** Null until the user taps a recipient (required for Adult child). */
  recipient: RecipientId | null;
  wallet: string;
  letterKeep: LetterKeepId;
  whoKnows: WhoKnowsId;
  tone: ToneId;
};

export const DEFAULT_CHOICES: LetterChoices = {
  recipient: "partner",
  wallet: NO_HARDWARE_WALLET,
  letterKeep: "later",
  whoKnows: "nobody",
  tone: "plain",
};

export const RECIPIENTS: readonly { id: RecipientId; label: string; phrase: string }[] = [
  { id: "wife", label: "My wife", phrase: "my wife" },
  { id: "husband", label: "My husband", phrase: "my husband" },
  { id: "partner", label: "My partner", phrase: "my partner" },
  { id: "son", label: "My son", phrase: "my son" },
  { id: "daughter", label: "My daughter", phrase: "my daughter" },
  { id: "executor", label: "My executor", phrase: "my executor" },
  { id: "another", label: "Another trusted person", phrase: "another trusted person" },
];

export const LETTER_KEEPS: readonly { id: LetterKeepId; label: string; sentence: string }[] = [
  { id: "solicitor", label: "With my solicitor", sentence: "You plan to keep the sealed letter with a solicitor." },
  { id: "bank", label: "In a bank safe deposit box", sentence: "You plan to keep the sealed letter in a bank safe deposit box." },
  { id: "home", label: "In a home safe", sentence: "You plan to keep the sealed letter in a home safe, away from the metal backup." },
  { id: "executor", label: "With my executor", sentence: "You plan to keep the sealed letter with your executor." },
  { id: "later", label: "I'll decide later", sentence: "You have not chosen where the sealed letter will be kept yet." },
];

export const WHO_KNOWS: readonly { id: WhoKnowsId; label: string; sentence: string }[] = [
  {
    id: "nobody",
    label: "No one yet",
    sentence: "You haven't told anyone about the letter yet. Make sure your executor knows it exists.",
  },
  { id: "executor", label: "My executor", sentence: "Your executor has been told that this letter exists, not where the backup is." },
  { id: "solicitor", label: "My solicitor", sentence: "Your solicitor has been told that this letter exists, not where the backup is." },
  {
    id: "recipient",
    label: "The person it's for",
    sentence: "The person this letter is for has been told that it exists, not where the backup is.",
  },
];

export const TONES: readonly { id: ToneId; label: string }[] = [
  { id: "plain", label: "Plain and short" },
  { id: "detailed", label: "Step-by-step with more detail" },
];

export const WALLET_CHOICES = WALLET_OPTIONS.map((option) => option.label);

export function recipientPhrase(id: RecipientId | null, voice: "heir" | "writer" = "heir"): string {
  if (!id) return voice === "heir" ? "the person I trust" : "the person you trust";
  const phrase = RECIPIENTS.find((item) => item.id === id)?.phrase ?? "the person I trust";
  if (voice === "heir") return phrase;
  if (phrase === "the person I trust") return "the person you trust";
  return phrase.replace(/^my\b/, "your");
}

export function letterKeepSentence(id: LetterKeepId): string {
  return LETTER_KEEPS.find((item) => item.id === id)?.sentence ?? "Decide where the sealed letter will be kept.";
}

export function whoKnowsSentence(id: WhoKnowsId): string {
  return WHO_KNOWS.find((item) => item.id === id)?.sentence ?? "No one else has been told that this letter exists yet.";
}
