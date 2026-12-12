export const LETTER_DISCLAIMER =
  "This is educational guidance only, not legal, financial, or tax advice. No professional or advisory relationship is created by using this tool. Laws and rules differ by country and can change. You are fully responsible for your own decisions and setup. Consult a qualified solicitor or lawyer (and a tax adviser if needed) in your jurisdiction before relying on this letter. Never put your seed phrase or private keys in a will or any document that could become public.";

export const SHORT_DISCLAIMER =
  "Educational guidance only — not legal, financial, or tax advice. You are responsible for your own decisions. Never put seed phrases in a will or any document that could become public.";

export type { Jurisdiction as Country } from "@/lib/jurisdictions";

export type LetterBlock =
  | { type: "h1"; text: string }
  | { type: "h2"; text: string }
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] };

export function parseLetter(markdown: string): LetterBlock[] {
  const blocks: LetterBlock[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];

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

  for (const rawLine of markdown.replace(/\r\n/g, "\n").split("\n")) {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }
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
  return blocks;
}

export function letterTitle(blocks: LetterBlock[]): string {
  return blocks.find((block) => block.type === "h1")?.text ?? "Bitcoin inheritance letter";
}
