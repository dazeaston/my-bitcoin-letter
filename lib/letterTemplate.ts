import { parseLetter, type LetterBlock } from "@/lib/letterContent";
import {
  letterKeepSentence,
  recipientPhrase,
  whoKnowsSentence,
  type LetterChoices,
} from "@/lib/letterChoices";
import { applyJurisdiction, type Jurisdiction } from "@/lib/jurisdictions";
import { applyPlannerLetterRules, ownerNotesFromAnswers } from "@/lib/letterRules";
import type { Answers } from "@/lib/pathLogic";
import { LETTER_OFFICIAL_SITE_LINE } from "@/lib/site";
import { substituteWallet, walletFieldValue, walletHost } from "@/lib/wallets";

export type HandwriteBlock = {
  type: "handwrite";
  label: string;
  hint?: string;
  lines: number;
};

export type InlinePart =
  | { type: "text"; text: string }
  | { type: "blank"; label?: string; suffix?: string }
  | { type: "bold"; text: string };

/** Date blanks (labelled "date" or unlabeled) render shorter so check dates fit one line. */
export function isShortBlank(part: { type: "blank"; label?: string }): boolean {
  return !part.label || part.label === "date";
}

export type LetterNode =
  | { type: "h1" | "h2"; text: string }
  | { type: "p"; parts: InlinePart[] }
  | { type: "ul"; items: InlinePart[][] }
  | { type: "callout"; title: string; items?: InlinePart[][]; paragraphs?: InlinePart[][] }
  | { type: "table"; headers: string[]; rows: InlinePart[][][] }
  | HandwriteBlock;

export type LetterSection = {
  id: string;
  title: string;
  part: "notes" | "letter";
  nodes: LetterNode[];
};

export type LetterDocument = {
  title: string;
  handNote: string;
  sections: LetterSection[];
  checklist: string;
};

export const HAND_NOTE = "Complete the blank lines by hand. Don't type them into this file.";

export const HANDWRITE_LINES: readonly HandwriteBlock[] = [
  { type: "handwrite", label: "My full name", lines: 1 },
  { type: "handwrite", label: "Full name of the person this letter is for", lines: 1 },
  {
    type: "handwrite",
    label: "Where the metal backup is kept",
    hint: "Write this by hand after printing. Don't type it anywhere.",
    lines: 1,
  },
  { type: "handwrite", label: "Where this letter is kept", lines: 1 },
  { type: "handwrite", label: "Anything else they should know", lines: 4 },
  { type: "handwrite", label: "Signature and date", lines: 1 },
];

const NEUTRAL_RECIPIENT = "the person I trust";

export function buildLetter(
  template: string,
  choices: LetterChoices,
  context: { jurisdiction: Jurisdiction; checklist: string; blank?: boolean; answers?: Answers },
): LetterDocument {
  const recipient = context.blank ? NEUTRAL_RECIPIENT : recipientPhrase(choices.recipient);
  const writer = context.blank ? "the person you trust" : recipientPhrase(choices.recipient, "writer");
  const keepRaw = context.blank ? "Decide where the sealed letter will be kept before you store it." : letterKeepSentence(choices.letterKeep);
  const knowsRaw = context.blank
    ? "Decide who should be told that this letter exists."
    : whoKnowsSentence(choices.whoKnows);
  const keep =
    context.jurisdiction === "us"
      ? keepRaw.replaceAll("solicitor", "lawyer").replaceAll("Solicitor", "Lawyer")
      : keepRaw;
  const knows =
    context.jurisdiction === "us"
      ? knowsRaw.replaceAll("solicitor", "lawyer").replaceAll("Solicitor", "Lawyer")
      : knowsRaw;
  const walletName = walletFieldValue(choices.wallet);
  const walletSentence = walletName
    ? `The wallet is a ${walletName}.`
    : "The make of the wallet is written here: [[blank:the make of hardware wallet I set up]].";

  let markdown = substituteWallet(applyJurisdiction(template, context.jurisdiction), choices.wallet);
  markdown = voiceForTrustedPerson(markdown, recipient, writer);
  markdown = markdown
    .replaceAll("This letter is for [Name of trusted person].", `This letter is for ${recipient}.`)
    .replaceAll("[Name of trusted person]", recipient)
    .replaceAll("[Your full name]", "[[blank:your full name]]")
    .replaceAll("The wallet is a [Wallet type].", walletSentence)
    .replaceAll("[Wallet type]", walletName || "the hardware wallet")
    .replaceAll("[Location of metal seed backup]", "[[blank:where the metal backup is kept]]")
    .replaceAll("[Location of sealed letter]", "[[blank:where this letter is kept]]")
    .replaceAll("[Location of passphrase note]", "[[blank:where the passphrase note is kept]]")
    .replaceAll("[Name of second person]", "[[blank:the second person's name]]")
    .replaceAll(
      "[Handwrite name of person this letter is for]",
      "[[blank:the name of the person this letter is for]]",
    )
    .replaceAll("[Recovery method]", "[[blank:the recovery method]]")
    .replaceAll("[Shares required, for example 2 of 3]", "[[blank:how many shares are required]]")
    .replaceAll("[Name of share-holder 1]", "[[blank:who holds share 1]]")
    .replaceAll("[Name of share-holder 2]", "[[blank:who holds share 2]]")
    .replaceAll("[Name of share-holder 3]", "[[blank:who holds share 3]]")
    .replaceAll("[Location of share 1]", "[[blank:where share 1 is kept]]")
    .replaceAll("[Location of share 2]", "[[blank:where share 2 is kept]]")
    .replaceAll("[Location of share 3]", "[[blank:where share 3 is kept]]")
    .replaceAll(
      "This share belongs to [[blank:your full name]].",
      "This share belongs to the owner named here: [[blank:your full name]].",
    )
    .replaceAll(
      "That plate is stored at [[blank:where the metal backup is kept]].",
      "The metal plate is stored here: [[blank:where the metal backup is kept]].",
    )
    .replaceAll(
      "This letter is stored at [[blank:where this letter is kept]].",
      "This letter is stored here: [[blank:where this letter is kept]].",
    )
    .replaceAll(
      "Note A (the sealed letter for the heir), stored at [[blank:where this letter is kept]]:",
      "Note A (the sealed letter for the heir). This note is stored here: [[blank:where this letter is kept]].",
    )
    .replaceAll(
      "The metal seed plate is stored at [[blank:where the metal backup is kept]].",
      "The metal seed plate is stored here: [[blank:where the metal backup is kept]].",
    )
    .replaceAll(
      "Ask [[blank:the second person's name]] for the passphrase, in person, after my death.",
      "Ask the second person for the passphrase, in person, after my death. Their name is written here: [[blank:the second person's name]].",
    )
    .replaceAll(
      "This passphrase belongs to [[blank:your full name]].",
      "This passphrase belongs to the owner named here: [[blank:your full name]].",
    )
    .replaceAll(
      "- Store the plate at [[blank:where the metal backup is kept]], where only you can reach it while you are alive.",
      "- Store the metal plate where only you can reach it while you are alive. The place is written here: [[blank:where the metal backup is kept]].",
    )
    .replaceAll(
      " and that it is stored at [[blank:where this letter is kept]].",
      ". It is stored here: [[blank:where this letter is kept]].",
    )
    .replaceAll(
      "- Put the seed words on a metal plate, in order, and store that plate at [[blank:where the metal backup is kept]].",
      "- Put the seed words on a metal plate, in order. Store that plate here: [[blank:where the metal backup is kept]].",
    )
    .replaceAll(
      "- Store each share at a different place: [[blank:where share 1 is kept]], [[blank:where share 2 is kept]], and [[blank:where share 3 is kept]].",
      "- Store each share in a different place. Share 1 is stored here: [[blank:where share 1 is kept]]. Share 2 is stored here: [[blank:where share 2 is kept]]. Share 3 is stored here: [[blank:where share 3 is kept]].",
    )
    .replaceAll(
      "- Give Note B, with the passphrase filled in by hand, to [[blank:the second person's name]].",
      "- Give Note B, with the passphrase filled in by hand, to the second person. Their name is written here: [[blank:the second person's name]].",
    )
    .replaceAll(
      "Choose a passphrase you can write down accurately. Give Note B, with the passphrase filled in by hand, to [[blank:the second person's name]].",
      "Choose a passphrase you can write down accurately. Give Note B, with the passphrase filled in by hand, to the second person. Their name is written here: [[blank:the second person's name]].",
    )
    .replaceAll(
      "- Choose how many shares you will create and write that number in [[blank:how many shares are required]].",
      "- Choose how many shares you will create. Write that number here: [[blank:how many shares are required]].",
    )
    .replaceAll(
      "- Leave a pointer to the official recovery steps for [[blank:the recovery method]], so your heir is not inventing a process.",
      "- Leave a pointer to the official recovery steps, so your heir is not inventing a process. The method is written here: [[blank:the recovery method]].",
    )
    .replaceAll(
      "- Ask [[blank:the second person's name]] to hold the passphrase note.",
      "- Ask the second person to hold the passphrase note. Their name is written here: [[blank:the second person's name]].",
    )
    .replaceAll(
      " and [[blank:the second person's name]] to follow the letter together.",
      " and the second person to follow the letter together. The second person's name is written here: [[blank:the second person's name]].",
    )
    .replaceAll(
      "It is stored here: [[blank:where this letter is kept]]. Do not give them the seed.",
      "Do not give them the seed. It is stored here: [[blank:where this letter is kept]].",
    )
    .replaceAll(
      "It is stored here: [[blank:where this letter is kept]]. Do not give them the seed or a share.",
      "Do not give them the seed or a share. It is stored here: [[blank:where this letter is kept]].",
    )
    .replaceAll(
      "Write this in your own words, then fill in the brackets. Do not add the seed words, the wallet PIN, or any password.",
      "Do not add the seed words, the wallet PIN, or any password. Complete the blank lines by hand.",
    )
    .replaceAll("[Any other relevant details]", LETTER_OFFICIAL_SITE_LINE);

  markdown = applyPlannerLetterRules(markdown, context.answers, {
    recipient: context.blank ? null : choices.recipient,
    jurisdiction: context.jurisdiction,
  });

  const host = walletHost(choices.wallet);
  let checklist = context.checklist;
  if (host) {
    checklist = checklist.replace(
      "- The hardware wallet was bought directly from the manufacturer.",
      `- The hardware wallet was bought directly from the manufacturer (${host}).`,
    );
  }

  const parsed = parseLetter(markdown);
  const title = parsed.find((block) => block.type === "h1")?.text ?? "Bitcoin inheritance letter";
  const sections = toSections(parsed);
  const choiceNotes = [
    knows,
    keep,
    ...ownerNotesFromAnswers(context.blank ? undefined : context.answers),
  ].filter((line) => line.trim());
  sections.unshift({
    id: "choices",
    title: "Based on your choices",
    part: "notes",
    nodes: choiceNotes.map((text) => ({ type: "p", parts: splitParts(text) })),
  });
  const ordered = [
    ...sections.filter((section) => section.part === "notes"),
    ...sections.filter((section) => section.part === "letter"),
  ];

  return {
    title,
    handNote: HAND_NOTE,
    sections: ordered,
    checklist,
  };
}

function toSections(blocks: LetterBlock[]): LetterSection[] {
  const sections: LetterSection[] = [];
  let current: LetterSection = { id: "setup", title: "Setup", part: "notes", nodes: [] };
  let pendingCallout: string | null = null;

  function flushPendingCalloutAsHeading() {
    if (!pendingCallout) return;
    current.nodes.push({ type: "h2", text: pendingCallout });
    pendingCallout = null;
  }

  for (const block of blocks) {
    if (block.type === "h1") continue;
    if (block.type === "h2") {
      flushPendingCalloutAsHeading();
      if (current.nodes.length > 0) sections.push(current);
      const id = sectionId(block.text);
      current = { id, title: block.text, part: sectionPart(id, block.text), nodes: [] };
      continue;
    }
    if (block.type === "h3") {
      flushPendingCalloutAsHeading();
      pendingCallout = block.text;
      continue;
    }
    if (block.type === "ul" && pendingCallout) {
      current.nodes.push({
        type: "callout",
        title: pendingCallout,
        items: block.items.map((item) => splitParts(item)),
      });
      pendingCallout = null;
      continue;
    }
    if (block.type === "p" && pendingCallout) {
      current.nodes.push({
        type: "callout",
        title: pendingCallout,
        paragraphs: [splitParts(block.text)],
      });
      pendingCallout = null;
      continue;
    }
    flushPendingCalloutAsHeading();
    if (block.type === "p" && !block.text.trim()) continue;
    current.nodes.push(toNode(block));
  }
  flushPendingCalloutAsHeading();
  if (current.nodes.length > 0) sections.push(current);
  return sections;
}

function sectionPart(id: string, title: string): "notes" | "letter" {
  if (id === "letter-of-instruction" || title.toLowerCase().includes("letter of instruction")) return "letter";
  return "notes";
}

function voiceForTrustedPerson(markdown: string, heir: string, writer: string): string {
  const marker = "## Letter of Instruction";
  const start = markdown.indexOf(marker);
  if (start < 0) return markdown.replaceAll("[Name of trusted person]", heir);
  const before = markdown.slice(0, start).replaceAll("[Name of trusted person]", writer);
  const rest = markdown.slice(start);
  const next = rest.indexOf("\n## ", marker.length);
  if (next < 0) return before + rest.replaceAll("[Name of trusted person]", heir);
  return before + rest.slice(0, next).replaceAll("[Name of trusted person]", heir) + rest.slice(next).replaceAll("[Name of trusted person]", writer);
}

function sectionId(title: string): string {
  const lower = title.toLowerCase();
  if (lower.includes("store")) return "store";
  if (lower.includes("checklist")) return "checklist";
  if (lower.includes("will")) return "wills";
  if (lower.includes("test")) return "test";
  return lower.replace(/[^a-z0-9]+/g, "-");
}

const BLANK = /\[\[blank(?::([^\]]*))?\]\]/g;
const TRAILING_PUNCT = /^[.,;:!?)]+/;
const BOLD = /\*\*([^*]+)\*\*/g;

function splitBold(text: string): InlinePart[] {
  const parts: InlinePart[] = [];
  let last = 0;
  for (const match of text.matchAll(BOLD)) {
    const index = match.index ?? 0;
    if (index > last) parts.push({ type: "text", text: text.slice(last, index) });
    parts.push({ type: "bold", text: match[1] });
    last = index + match[0].length;
  }
  if (last < text.length) parts.push({ type: "text", text: text.slice(last) });
  return parts;
}

export function splitParts(text: string): InlinePart[] {
  const parts: InlinePart[] = [];
  let last = 0;
  for (const match of text.matchAll(BLANK)) {
    const index = match.index ?? 0;
    if (index > last) parts.push(...splitBold(text.slice(last, index)));
    last = index + match[0].length;
    const rawLabel = match[1];
    const label = rawLabel && rawLabel.length > 0 ? rawLabel : undefined;
    let suffix: string | undefined;
    const punct = text.slice(last).match(TRAILING_PUNCT);
    if (punct) {
      suffix = punct[0];
      last += punct[0].length;
    }
    parts.push(suffix ? { type: "blank", label, suffix } : { type: "blank", label });
  }
  if (last < text.length) parts.push(...splitBold(text.slice(last)));
  if (parts.length === 0) parts.push({ type: "text", text: "" });
  return parts;
}

function toNode(block: LetterBlock): LetterNode {
  if (block.type === "p") return { type: "p", parts: splitParts(block.text) };
  if (block.type === "ul") return { type: "ul", items: block.items.map((item) => splitParts(item)) };
  if (block.type === "table") {
    return {
      type: "table",
      headers: block.headers,
      rows: block.rows.map((row) => row.map((cell) => splitParts(cell))),
    };
  }
  if (block.type === "h3") return { type: "h2", text: block.text };
  return block;
}

export function partsText(parts: InlinePart[], blank = "______"): string {
  return parts
    .map((part) => {
      if (part.type === "blank") return `${blank}${part.suffix ?? ""}`;
      return part.text;
    })
    .join("");
}

export function paragraphText(document: LetterDocument): string {
  return document.sections
    .flatMap((section) => section.nodes)
    .filter((node) => node.type === "p" || node.type === "ul" || node.type === "callout" || node.type === "table")
    .map((node) => {
      if (node.type === "p") return partsText(node.parts);
      if (node.type === "ul") return node.items.map((item) => partsText(item)).join(" ");
      if (node.type === "table") {
        const header = node.headers.join(" | ");
        const rows = node.rows.map((row) => row.map((cell) => partsText(cell)).join(" | ")).join("\n");
        return `${header}\n${rows}`;
      }
      const items = node.items?.map((item) => partsText(item)).join("\n") ?? "";
      const paragraphs = node.paragraphs?.map((parts) => partsText(parts)).join("\n") ?? "";
      return `${node.title}\n${[items, paragraphs].filter(Boolean).join("\n")}`;
    })
    .join("\n");
}

/** Count Never-do callouts in a letter (should be exactly one per path). */
export function neverDoCalloutCount(document: LetterDocument): number {
  return document.sections
    .flatMap((section) => section.nodes)
    .filter((node) => node.type === "callout" && node.title === "Never do these things").length;
}

export function calloutCount(document: LetterDocument, title: string): number {
  return document.sections
    .flatMap((section) => section.nodes)
    .filter((node) => node.type === "callout" && node.title === title).length;
}

export function letterTables(document: LetterDocument) {
  return document.sections.flatMap((section) => section.nodes).filter((node) => node.type === "table");
}

/** Readable markdown for review packs: notes vs letter, preserved breaks, long blanks. */
export function formatLetterReviewMarkdown(document: LetterDocument, blank = "________"): string {
  const lines: string[] = [];

  function emitNodes(nodes: LetterNode[]) {
    for (const node of nodes) {
      if (node.type === "h1" || node.type === "h2") {
        lines.push("", `#### ${node.text}`, "");
        continue;
      }
      if (node.type === "p") {
        const text = partsText(node.parts, blank).trim();
        if (text) lines.push(text, "");
        continue;
      }
      if (node.type === "ul") {
        for (const item of node.items) {
          lines.push(`- ${partsText(item, blank)}`);
        }
        lines.push("");
        continue;
      }
      if (node.type === "callout") {
        lines.push("", `#### ${node.title}`, "");
        for (const item of node.items ?? []) {
          lines.push(`- ${partsText(item, blank)}`);
        }
        for (const parts of node.paragraphs ?? []) {
          const text = partsText(parts, blank).trim();
          if (text) lines.push(text, "");
        }
        lines.push("");
        continue;
      }
      if (node.type === "table") {
        lines.push(`| ${node.headers.join(" | ")} |`);
        lines.push(`| ${node.headers.map(() => "---").join(" | ")} |`);
        for (const row of node.rows) {
          lines.push(`| ${row.map((cell) => partsText(cell, blank)).join(" | ")} |`);
        }
        lines.push("");
      }
    }
  }

  const notes = document.sections.filter((section) => section.part === "notes");
  const letter = document.sections.filter((section) => section.part === "letter");

  lines.push("### Notes for you", "");
  for (const section of notes) {
    lines.push(`#### ${section.title}`, "");
    emitNodes(section.nodes);
  }

  lines.push("### The letter", "");
  lines.push(`#### ${document.title}`, "");
  if (document.handNote) lines.push(document.handNote, "");
  for (const section of letter) {
    lines.push(`#### ${section.title}`, "");
    emitNodes(section.nodes);
  }

  for (const block of parseLetter(document.checklist)) {
    if (block.type === "h1") {
      lines.push("", `#### ${block.text}`, "");
      continue;
    }
    if (block.type === "h2") {
      lines.push("", `##### ${block.text}`, "");
      continue;
    }
    if (block.type === "p") {
      const text = block.text.trim();
      if (text) lines.push(text, "");
      continue;
    }
    if (block.type === "ul") {
      for (const item of block.items) lines.push(`- ${item}`);
      lines.push("");
    }
  }
  return lines.join("\n").replace(/\n{3,}/g, "\n\n");
}
