"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import NextSteps from "@/components/NextSteps";
import {
  LETTER_KEEPS,
  TONES,
  WALLET_CHOICES,
  WHO_KNOWS,
  type LetterChoices,
  type RecipientId,
} from "@/lib/letterChoices";
import {
  initialLetterChoices,
  needsChildRecipientPick,
  recipientOptionsForAnswers,
} from "@/lib/initialLetterChoices";
import {
  buildLetter,
  isShortBlank,
  type InlinePart,
  type LetterDocument,
  type LetterNode,
} from "@/lib/letterTemplate";
import { parseLetter, type LetterBlock } from "@/lib/letterContent";
import { jurisdictionNote, type Jurisdiction } from "@/lib/jurisdictions";
import { getRecommendationReasons } from "@/lib/reasons";
import { track } from "@/lib/track";
import { getShamirFallbackNote, recommendPath, type Answers } from "@/lib/pathLogic";
import { primaryButtonClass, secondaryButtonClass, textLinkClass } from "@/lib/ui";

const LETTER_FILENAME = "bitcoin-letter-of-instruction.docx";
const BLANK_FILENAME = "bitcoin-letter-of-instruction-blank.docx";

function saveFile(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function LetterStudio({
  template,
  checklist,
  jurisdiction,
  walletLabel,
  answers,
  title,
  onBack,
  onStartAgain,
}: {
  template: string;
  checklist: string;
  jurisdiction: Jurisdiction;
  walletLabel: string | undefined;
  answers: Answers;
  title: string;
  onBack: () => void;
  onStartAgain: () => void;
}) {
  const [choices, setChoices] = useState<LetterChoices>(() => initialLetterChoices(answers, walletLabel));
  const [acknowledged, setAcknowledged] = useState(false);
  const [status, setStatus] = useState<"idle" | "working" | "ready" | "error" | "print">("idle");
  const [pane, setPane] = useState<"choices" | "preview">("choices");
  const [showNext, setShowNext] = useState(false);
  const [flash, setFlash] = useState(false);
  const [footerInView, setFooterInView] = useState(false);
  const seen = useRef(new Set<string>());
  const reasons = getRecommendationReasons(answers);
  const note = jurisdictionNote(jurisdiction);
  const shamirNote = getShamirFallbackNote(answers, recommendPath(answers));
  const letter = buildLetter(template, choices, { jurisdiction, checklist, answers });
  const needChildPick = needsChildRecipientPick(answers, choices.recipient);

  useEffect(() => {
    const footer = document.getElementById("site-footer");
    if (!footer) return;
    const observer = new IntersectionObserver(([entry]) => setFooterInView(entry.isIntersecting), {
      threshold: 0,
    });
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);
  const recipientOptions = recipientOptionsForAnswers(answers);

  function choose<K extends keyof LetterChoices>(key: K, value: LetterChoices[K]) {
    setChoices((current) => ({ ...current, [key]: value }));
    setFlash(true);
    window.setTimeout(() => setFlash(false), 700);
    if (!seen.current.has(key)) {
      seen.current.add(key);
      track("letter_choice_changed", { choice: key });
    }
  }

  async function download(blank: boolean) {
    setStatus("working");
    try {
      const { buildLetterDocx } = await import("@/lib/buildLetterDoc");
      const document = blank
        ? buildLetter(template, choices, { jurisdiction, checklist, blank: true, answers })
        : letter;
      saveFile(await buildLetterDocx(document), blank ? BLANK_FILENAME : LETTER_FILENAME);
      track("export", { format: blank ? "docx_blank" : "docx" });
      setStatus("ready");
      revealNext();
    } catch {
      setStatus("error");
    }
  }

  function printLetter(format: "pdf" | "print") {
    track("export", { format });
    setStatus("print");
    revealNext();
    window.print();
  }

  function revealNext() {
    setShowNext(true);
    window.setTimeout(() => document.getElementById("next-steps")?.scrollIntoView({ behavior: "smooth" }), 50);
  }

  const disabled = !acknowledged || status === "working" || needChildPick;
  const hint = needChildPick
    ? "Choose My son or My daughter before you download or print."
    : acknowledged
      ? undefined
      : "Tick the acknowledgement before you download or print.";

  const floatingVisible = !footerInView;

  const downloadActions = (
    <>
      <div className="flex flex-col gap-2">
        <button type="button" className={primaryButtonClass} disabled={disabled} title={hint} onClick={() => download(false)}>
          {status === "working" ? "Preparing Word document..." : "Download Word"}
        </button>
        <button type="button" className={secondaryButtonClass} disabled={disabled} title={hint} onClick={() => printLetter("pdf")}>
          Download PDF
        </button>
        <button type="button" className={secondaryButtonClass} disabled={disabled} title={hint} onClick={() => printLetter("print")}>
          Print
        </button>
      </div>
      {!acknowledged ? <p className="mt-2 text-xs leading-5 text-zinc-400">{hint}</p> : null}
      {status === "print" ? (
        <p className="mt-2 text-xs leading-5 text-zinc-300">In the print dialog, choose Save as PDF if you want a PDF file.</p>
      ) : null}
    </>
  );

  return (
    <div className="pb-[calc(11rem+env(safe-area-inset-bottom))] lg:pb-0">
      <div
        id="download-panel"
        className={`no-print fixed inset-x-0 bottom-0 z-30 border-t border-zinc-800 bg-[#0c0c0c]/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-opacity duration-200 motion-reduce:transition-none lg:hidden ${
          floatingVisible ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {downloadActions}
      </div>

      <p className="text-sm text-zinc-400">Recommendation</p>
      <h2 className="mt-2 text-xl font-semibold text-[#f7931a]">Recommended path: {title}</h2>
      {reasons.length > 0 ? (
        <section className="mt-4 rounded-2xl border border-zinc-700 bg-zinc-900 p-5">
          <h3 className="font-semibold text-zinc-50">Why this fits you</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-zinc-200">
            {reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
          <Link href="/approaches" className={`mt-4 inline-block text-sm ${textLinkClass}`}>
            See other approaches
          </Link>
        </section>
      ) : null}
      {shamirNote ? <p className="mt-4 text-sm leading-6 text-zinc-300">{shamirNote}</p> : null}
      {note ? <p className="mt-4 text-sm leading-6 text-zinc-300">{note}</p> : null}
      <p className="mt-4 text-sm leading-6 text-zinc-200">
        We never ask you to type anything sensitive. The private details are written by hand, so they never touch a computer.
      </p>

      <nav className="no-print mt-6 flex flex-wrap gap-3 text-sm" aria-label="On this page">
        <a href="#section-letter" className={textLinkClass}>Letter</a>
        <a href="#section-store" className={textLinkClass}>Where to store it</a>
        <a href="#section-checklist" className={textLinkClass}>Checklist</a>
        <a href="#section-wills" className={textLinkClass}>Wills note</a>
        <a href="#section-test" className={textLinkClass}>Test your backup</a>
      </nav>

      <div className="no-print mt-4 flex gap-2 lg:hidden">
        <button type="button" className={pane === "choices" ? primaryButtonClass : secondaryButtonClass} onClick={() => setPane("choices")}>
          Choices
        </button>
        <button type="button" className={pane === "preview" ? primaryButtonClass : secondaryButtonClass} onClick={() => setPane("preview")}>
          Preview
        </button>
      </div>

      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        <div className={`no-print flex flex-col gap-5 ${pane === "preview" ? "hidden lg:flex" : ""}`}>
          <form className="flex flex-col gap-5 rounded-2xl border border-zinc-700 bg-zinc-900 p-5">
            <h3 className="text-lg font-semibold text-zinc-50">Tailor your letter</h3>
            <ChoiceGroup
              legend="Who is the letter for?"
              name="recipient"
              value={choices.recipient ?? ""}
              options={recipientOptions.map((item) => ({ value: item.id, label: item.label }))}
              onChange={(value) => choose("recipient", value as RecipientId)}
            />
            {needChildPick ? (
              <p className="text-sm leading-6 text-amber-200">Tap My son or My daughter so the letter names the right person.</p>
            ) : null}
            <ChoiceGroup legend="Hardware wallet" name="wallet" value={choices.wallet} options={WALLET_CHOICES.map((label) => ({ value: label, label }))} onChange={(value) => choose("wallet", value)} />
            <ChoiceGroup legend="Where the sealed letter will be kept" name="letterKeep" value={choices.letterKeep} options={LETTER_KEEPS.map((item) => ({ value: item.id, label: item.label }))} onChange={(value) => choose("letterKeep", value)} />
            <ChoiceGroup legend="Who else knows the letter exists" name="whoKnows" value={choices.whoKnows} options={WHO_KNOWS.map((item) => ({ value: item.id, label: item.label }))} onChange={(value) => choose("whoKnows", value)} />
            <ChoiceGroup legend="Tone" name="tone" value={choices.tone} options={TONES.map((item) => ({ value: item.id, label: item.label }))} onChange={(value) => choose("tone", value)} />
            <button type="button" className={secondaryButtonClass} disabled={disabled} title={hint} onClick={() => download(true)}>
              Prefer to do everything offline? Download the blank letter.
            </button>
            <details className="text-sm leading-6 text-zinc-300">
              <summary className="cursor-pointer font-medium text-zinc-100">Why we don&apos;t ask for names or locations</summary>
              <p className="mt-3">Anything typed into a website could in theory be read by a browser extension or kept by the browser.</p>
              <p className="mt-2">A name, the fact that someone holds Bitcoin, and a backup location are exactly what a thief would want together.</p>
              <p className="mt-2">This tool keeps those details on paper. You write them by hand after printing.</p>
              <p className="mt-2">
                <Link href="/faq" className={textLinkClass}>How can I check this tool doesn&apos;t send my data?</Link>
              </p>
            </details>
          </form>
          <div
            id="download-panel-desktop"
            className="hidden rounded-2xl border border-zinc-700 bg-[#0c0c0c]/95 p-3 lg:sticky lg:top-20 lg:block"
          >
            {downloadActions}
          </div>
        </div>

        <article id="section-letter" className={`rounded-2xl bg-stone-100 p-6 text-stone-900 shadow-xl motion-safe:transition-shadow ${pane === "choices" ? "hidden lg:block" : ""} ${flash ? "ring-2 ring-[#f7931a]" : ""}`}>
          <LetterView document={letter} />
        </article>
      </div>

      <div className="no-print mt-8 flex flex-col gap-3">
        <Section id="section-store" title="Where to store it">
          <p className="text-sm leading-6 text-zinc-300">Keep the letter and the metal backup in different places. The letter only records the general kind of place. The exact spot is written by hand.</p>
        </Section>
        <Section id="section-checklist" title="Checklist">
          <ChecklistView markdown={letter.checklist} tone="screen" />
        </Section>
        <Section id="section-wills" title="Wills note">
          <p className="text-sm leading-6 text-zinc-300">{note ?? "Do not put seed words, PINs, or the precise hiding place in a will. A will can become public."}</p>
        </Section>
        <Section id="section-test" title="Test your backup">
          <p className="text-sm leading-6 text-zinc-300">
            Check your backup without wiping anything. The full steps are in the &apos;Test your backup&apos; section of your
            letter.
          </p>
        </Section>
      </div>

      <label className="no-print mt-6 flex items-start gap-3 text-sm leading-6 text-zinc-100">
        <input type="checkbox" className="mt-1 size-4 accent-[#f7931a]" checked={acknowledged} onChange={(event) => setAcknowledged(event.target.checked)} />
        I understand this is educational guidance, not legal, financial or tax advice.
      </label>
      <div className="no-print mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={onBack} className={secondaryButtonClass}>
          Back
        </button>
        <button type="button" onClick={onStartAgain} className={textLinkClass}>
          Start again
        </button>
      </div>
      {status === "error" ? <p className="mt-3 text-sm text-red-300">The Word document could not be created. Please try again.</p> : null}
      {showNext ? <NextSteps /> : null}

      <div className="print-sheet hidden print:block">
        <LetterView document={letter} />
        <ChecklistView markdown={letter.checklist} tone="print" />
        <p className="print-footer">Do not store this letter with your seed backup.</p>
      </div>
    </div>
  );
}

function ChecklistView({ markdown, tone }: { markdown: string; tone: "screen" | "print" }) {
  const blocks = parseLetter(markdown);
  if (tone === "screen") {
    return (
      <div className="text-sm leading-6 text-zinc-300">
        {blocks.map((block, index) => (
          <ChecklistBlock key={index} block={block} tone="screen" />
        ))}
      </div>
    );
  }
  return (
    <div className="mt-8 font-serif text-[17px] leading-8 text-stone-900">
      {blocks.map((block, index) => (
        <ChecklistBlock key={index} block={block} tone="print" />
      ))}
    </div>
  );
}

function ChecklistBlock({ block, tone }: { block: LetterBlock; tone: "screen" | "print" }) {
  if (block.type === "h1") {
    return (
      <h3 className={tone === "screen" ? "text-base font-semibold text-zinc-50" : "text-2xl font-semibold"}>
        {block.text}
      </h3>
    );
  }
  if (block.type === "h2") {
    return (
      <h4
        className={
          tone === "screen" ? "mt-4 text-sm font-semibold text-zinc-100" : "mt-4 text-xl font-semibold"
        }
      >
        {block.text}
      </h4>
    );
  }
  if (block.type === "p") {
    return <p className="mt-3">{block.text}</p>;
  }
  if (block.type === "ul") {
    return (
      <ul className={tone === "screen" ? "mt-3 list-disc space-y-2 pl-5" : "mt-3 list-disc pl-5"}>
        {block.items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    );
  }
  return null;
}

export function LetterView({ document }: { document: LetterDocument }) {
  return (
    <div className="font-serif text-[17px] leading-8">
      <p className="text-sm font-semibold">{document.handNote}</p>
      <h3 className="mt-4 text-2xl font-semibold">{document.title}</h3>
      {document.sections.map((section, index) => (
        <section key={section.id} className="mt-6">
          {!document.sections[index - 1] || document.sections[index - 1].part !== section.part ? (
            <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-[#f7931a]">
              {section.part === "notes" ? "Notes for you" : "The letter"}
            </h3>
          ) : null}
          <h4 className="mt-2 text-xl font-semibold">{section.title}</h4>
          {section.nodes.map((node, index) => (
            <NodeView key={`${section.id}-${index}`} node={node} />
          ))}
        </section>
      ))}
    </div>
  );
}

function Parts({ parts }: { parts: InlinePart[] }) {
  return parts.map((part, index) => {
    if (part.type === "text") return <span key={index}>{part.text}</span>;
    if (part.type === "bold") return <strong key={index}>{part.text}</strong>;
    const short = isShortBlank(part);
    const label = part.label ? (
      <sub className="ml-1 text-[0.7rem] text-stone-500">(write {part.label})</sub>
    ) : null;
    return (
      <span
        key={index}
        className={`inline-flex max-w-full items-baseline whitespace-nowrap align-baseline ${short ? "px-0.5" : "px-1"}`}
      >
        <span className={`inline-block border-b border-dotted border-stone-600 ${short ? "min-w-14" : "min-w-36"}`}>
          &nbsp;&nbsp;&nbsp;&nbsp;{short ? null : <>&nbsp;&nbsp;&nbsp;&nbsp;</>}
        </span>
        <>{label}{part.suffix ?? null}</>
      </span>
    );
  });
}

function NodeView({ node }: { node: LetterNode }) {
  if (node.type === "p") {
    return (
      <p className="mt-3">
        <Parts parts={node.parts} />
      </p>
    );
  }
  if (node.type === "ul") {
    return (
      <ul className="mt-3 list-disc pl-5">
        {node.items.map((item, index) => (
          <li key={index}>
            <Parts parts={item} />
          </li>
        ))}
      </ul>
    );
  }
  if (node.type === "callout") {
    return (
      <aside className="letter-callout mt-4 rounded-md border-2 border-stone-800 bg-stone-100 px-4 py-3 text-stone-900">
        <p className="text-base font-bold tracking-tight">{node.title}</p>
        {node.items?.length ? (
          <ol className="mt-2 list-decimal space-y-2 pl-5 text-[0.95em] leading-7">
            {node.items.map((item, index) => (
              <li key={index}>
                <Parts parts={item} />
              </li>
            ))}
          </ol>
        ) : null}
        {node.paragraphs?.map((parts, index) => (
          <p key={index} className="mt-2 text-[0.95em] leading-7">
            <Parts parts={parts} />
          </p>
        ))}
      </aside>
    );
  }
  if (node.type === "table") {
    return (
      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-collapse text-left text-[0.95em]">
          <thead>
            <tr>
              {node.headers.map((header) => (
                <th key={header} className="border border-stone-500 bg-stone-100 px-3 py-2 font-semibold text-stone-900">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {node.rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} className="border border-stone-400 px-3 py-2 align-top">
                    <Parts parts={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  if (node.type === "h1" || node.type === "h2") return <h5 className="mt-4 text-lg font-semibold">{node.text}</h5>;
  if (node.type !== "handwrite") return null;
  return (
    <div className="mt-4">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <span aria-hidden="true">✎</span> Write by hand · {node.label}
      </p>
      {node.hint ? <p className="text-sm text-stone-600">{node.hint}</p> : null}
      {Array.from({ length: node.lines }, (_, index) => (
        <div key={index} className="mt-3 border-b border-dotted border-stone-500 pb-4" />
      ))}
    </div>
  );
}

function ChoiceGroup<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: string;
  name: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-medium text-zinc-100">{legend}</legend>
      <div className="mt-2 flex flex-col gap-2">
        {options.map((option) => (
          <label key={option.value} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border px-3 text-sm focus-within:outline focus-within:outline-2 focus-within:outline-[#f7931a] ${value === option.value ? "border-[#f7931a] bg-[#2a2116]" : "border-zinc-700"}`}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="size-4 accent-[#f7931a]"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <details id={id} className="rounded-2xl border border-zinc-700 bg-zinc-900 px-5 py-4">
      <summary className="cursor-pointer text-lg font-semibold text-zinc-50">{title}</summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}
