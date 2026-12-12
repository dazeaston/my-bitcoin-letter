import { SHORT_DISCLAIMER } from "@/lib/letterContent";

export type ExchangeKeepId = "will" | "solicitor" | "home" | "executor" | "later";

export const EXCHANGE_KEEP_OPTIONS: readonly { id: ExchangeKeepId; label: string; guidance: string }[] = [
  { id: "will", label: "With my will", guidance: "Keep this list with your will. Tell your executor where it is." },
  {
    id: "solicitor",
    label: "With my solicitor",
    guidance: "Keep this list with your solicitor. Tell your executor where it is.",
  },
  {
    id: "home",
    label: "In a home safe",
    guidance: "Keep this list in a home safe. Tell your executor where it is.",
  },
  { id: "executor", label: "With my executor", guidance: "Keep this list with your executor." },
  {
    id: "later",
    label: "I'll decide later",
    guidance: "Decide where to keep this list, then tell your executor where it is.",
  },
];

export const EXCHANGE_COLUMNS = [
  "Exchange or app name",
  "Email address used for the account",
  "Roughly what's held (e.g. Bitcoin, Bitcoin and Ethereum)",
  "Date added",
] as const;

export const EXCHANGE_ROW_COUNT = 8;

const EXECUTOR_NOTES = [
  "Contact each exchange through its official website only.",
  "Use its deceased-account or bereavement process.",
  "Never share account access with anyone who contacts you claiming to help.",
  "Get professional advice if you are unsure.",
];

export type ExchangeListDocument = {
  title: string;
  intro: string;
  warning: string;
  columns: readonly string[];
  rowCount: number;
  guidance: string;
  keptAtLabel: string;
  executorLabel: string;
  checkedLabel: string;
  signatureLabel: string;
  executorTitle: string;
  executorNotes: readonly string[];
  disclaimer: string;
};

export function buildExchangeList(keep: ExchangeKeepId = "later"): ExchangeListDocument {
  const guidance = EXCHANGE_KEEP_OPTIONS.find((option) => option.id === keep)?.guidance ?? EXCHANGE_KEEP_OPTIONS[4].guidance;
  return {
    title: "My exchange and crypto app accounts",
    intro: "This list helps my executor find accounts where I hold Bitcoin or other crypto. It contains no passwords or codes.",
    warning: "Do not write passwords, 2FA codes, recovery codes or seed words on this page.",
    columns: EXCHANGE_COLUMNS,
    rowCount: EXCHANGE_ROW_COUNT,
    guidance,
    keptAtLabel: "This list is kept at",
    executorLabel: "My executor is",
    checkedLabel: "Last checked on",
    signatureLabel: "Signature",
    executorTitle: "For my executor",
    executorNotes: EXECUTOR_NOTES,
    disclaimer: SHORT_DISCLAIMER,
  };
}
