export const LETTER_DISCLAIMER =
  "This is educational guidance only, not legal, financial, or tax advice. No professional or advisory relationship is created by using this tool. Laws and rules differ by country and can change. You are fully responsible for your own decisions and setup. Consult a qualified solicitor or lawyer (and a tax adviser if needed) in your jurisdiction before relying on this letter. Never put your seed phrase or private keys in a will or any document that could become public.";

export const SHORT_DISCLAIMER =
  "Educational guidance only — not legal, financial, or tax advice. You are responsible for your own decisions. Never put seed phrases in a will or any document that could become public.";

export const NEVER_DO_HEADING = "Never do these things";

export const WHO_TO_CALL_FIRST_HEADING = "Who to call first";

export const DONT_RUSH_ITEM =
  "Don't rush. Waiting a few weeks loses nothing. Anyone pushing you to hurry is a warning sign.";

export const WHO_TO_CALL_FIRST_CHECKLIST_ITEM =
  "Tell the person under 'Who to call first' that they're named in this letter, and check the phone number is still right each year.";

export const PASSPHRASE_IMPORTANT_HEADING = "Important";

export const PASSPHRASE_IMPORTANT_BODY =
  "If you restore the wallet with the seed words alone, it will open but look empty. That is expected. The Bitcoin is not lost. It only appears once you also enter the passphrase, exactly as written. A passphrase with even one wrong letter, space or capital also shows an empty wallet, with no error message. If you see zero, don't send anything. Stop and check the passphrase.";

export type NeverDoKind = "words" | "passphrase" | "shares";

/** Same secret wording as the Never box opening line, for the Who to call first section. */
export function neverDoSecret(kind: NeverDoKind = "words"): string {
  return kind === "passphrase" ? "recovery words or passphrase" : kind === "shares" ? "shares" : "recovery words";
}

export function whoToCallFirstBody(kind: NeverDoKind = "words"): string {
  return `Before you do anything with the wallet, call [[blank:name of person to call first]] on [[blank:their phone number]]. I have told them this letter exists. They can help you through it, but they should never ask to see the ${neverDoSecret(kind)}.`;
}

export function whoToCallFirstMarkdown(kind: NeverDoKind): string {
  return [`### ${WHO_TO_CALL_FIRST_HEADING}`, "", whoToCallFirstBody(kind)].join("\n");
}

/** Heir warnings shared by the letter callout and the FAQ. */
export function neverDoItems(kind: NeverDoKind = "words"): string[] {
  const secret = neverDoSecret(kind);
  const askFor =
    kind === "passphrase"
      ? "recovery words or a passphrase"
      : kind === "shares"
        ? "shares"
        : "recovery words";
  return [
    DONT_RUSH_ITEM,
    `Never type the ${secret} into any website, app, email or message. The only place they should ever be entered is the new hardware wallet itself.`,
    `Never photograph or scan them, or store them on a phone, computer or cloud service.`,
    `Never trust anyone who contacts you offering help, including people claiming to be from the wallet maker, an exchange, the police or a "recovery" service. Genuine companies never ask for ${askFor}.`,
    `Services that promise to "recover" Bitcoin for a fee are a common scam.`,
    `Never download a wallet app from a link someone sends you, an advert or a search result. Type the manufacturer's website address yourself.`,
    `Never use a hardware wallet that arrives already set up, comes with words already printed on a card, or was bought second-hand.`,
  ];
}

export function neverDoMarkdown(kind: NeverDoKind): string {
  return [`### ${NEVER_DO_HEADING}`, "", ...neverDoItems(kind).map((item) => `- ${item}`)].join("\n");
}

export type { Jurisdiction as Country } from "@/lib/jurisdictions";

export type LetterBlock =
  | { type: "h1"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "table"; headers: string[]; rows: string[][] };

function parseTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return trimmed.split("|").map((cell) => cell.trim());
}

function isTableSeparator(cells: string[]): boolean {
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

export function parseLetter(markdown: string): LetterBlock[] {
  const blocks: LetterBlock[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];
  let tableLines: string[] = [];

  function flushParagraph() {
    if (paragraph.length === 0) return;
    blocks.push({ type: "p", text: paragraph.join(" ") });
    paragraph = [];
  }

  function flushList() {
    if (list.length === 0) return;
    blocks.push({ type: "ul", items: list });
    list = [];
  }

  function flushTable() {
    if (tableLines.length === 0) return;
    const rows = tableLines.map(parseTableRow);
    tableLines = [];
    if (rows.length < 2) return;
    const headers = rows[0];
    const bodyStart = isTableSeparator(rows[1]) ? 2 : 1;
    const body = rows.slice(bodyStart).filter((row) => row.some((cell) => cell.length > 0));
    if (headers.length === 0) return;
    blocks.push({ type: "table", headers, rows: body });
  }

  for (const rawLine of markdown.replace(/\r\n/g, "\n").split("\n")) {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      flushList();
      flushTable();
      continue;
    }
    if (line.startsWith("|")) {
      flushParagraph();
      flushList();
      tableLines.push(line);
      continue;
    }
    flushTable();
    if (line.startsWith("# ")) {
      flushParagraph();
      flushList();
      blocks.push({ type: "h1", text: line.slice(2) });
      continue;
    }
    if (line.startsWith("## ")) {
      flushParagraph();
      flushList();
      blocks.push({ type: "h2", text: line.slice(3) });
      continue;
    }
    if (line.startsWith("### ")) {
      flushParagraph();
      flushList();
      blocks.push({ type: "h3", text: line.slice(4) });
      continue;
    }
    if (line.startsWith("- ")) {
      flushParagraph();
      list.push(line.slice(2));
      continue;
    }
    flushList();
    paragraph.push(line);
  }

  flushParagraph();
  flushList();
  flushTable();
  return blocks;
}

export function letterTitle(blocks: LetterBlock[]): string {
  return blocks.find((block) => block.type === "h1")?.text ?? "Bitcoin inheritance letter";
}
