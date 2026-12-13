"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { EXCHANGES } from "@/config/exchanges";
import { EXCHANGE_FAQ, EXCHANGE_PAGE } from "@/content/exchange";
import { buildExchangeList, EXCHANGE_KEEP_OPTIONS, type ExchangeKeepId, type ExchangeListDocument } from "@/lib/exchangeList";
import { track } from "@/lib/track";
import { primaryButtonClass, primaryLinkClass, secondaryButtonClass, textLinkClass } from "@/lib/ui";

const SOURCES = ["eligibility", "results", "landing", "faq", "direct"] as const;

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

export default function ExchangeAccounts() {
  const params = useSearchParams();
  const [keep, setKeep] = useState<ExchangeKeepId>("later");
  const [open, setOpen] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "working" | "print">("idle");
  const seenKeep = useRef(false);
  const list = buildExchangeList(keep);

  useEffect(() => {
    const from = params.get("from");
    const source = SOURCES.includes(from as (typeof SOURCES)[number]) ? from : "direct";
    track("exchange_page_viewed", { source: source ?? "direct" });
    if (from) {
      const url = new URL(window.location.href);
      url.searchParams.delete("from");
      const next = `${url.pathname}${url.hash}`;
      window.history.replaceState(null, "", next);
    }
  }, [params]);

  function chooseKeep(value: ExchangeKeepId) {
    setKeep(value);
    if (!seenKeep.current) {
      seenKeep.current = true;
      track("exchange_keep_choice_changed");
    }
  }

  async function downloadWord() {
    setStatus("working");
    try {
      const { buildExchangeListDocx } = await import("@/lib/buildLetterDoc");
      saveFile(await buildExchangeListDocx(list), "exchange-accounts-list.docx");
      track("exchange_list_downloaded", { format: "docx" });
    } finally {
      setStatus("idle");
    }
  }

  function printList(format: "pdf" | "print") {
    track("exchange_list_downloaded", { format });
    setStatus("print");
    window.print();
  }

  return (
    <>
    <div className="no-print pb-8">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        <span className="mb-4 block h-1 w-12 rounded-full bg-[#f7931a]" />
        {EXCHANGE_PAGE.title}
      </h1>
      <div className="mt-4 flex flex-col gap-3 text-lg leading-8 text-zinc-300">
        {EXCHANGE_PAGE.intro.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <p className="mt-4 text-sm leading-6 text-zinc-400">{EXCHANGE_PAGE.disclaimer}</p>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">{EXCHANGE_PAGE.usuallyTitle}</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 leading-7 text-zinc-300">
          {EXCHANGE_PAGE.usually.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
        <p className="mt-4 text-sm leading-6 text-zinc-400">{EXCHANGE_PAGE.usuallyNote}</p>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">{EXCHANGE_PAGE.nowTitle}</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 leading-7 text-zinc-300">
          {EXCHANGE_PAGE.now.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section id="download" className="no-print mt-10 rounded-2xl border border-zinc-700 bg-zinc-900 p-5">
        <h2 className="text-xl font-semibold">{EXCHANGE_PAGE.downloadTitle}</h2>
        <p className="mt-2 leading-7 text-zinc-300">{EXCHANGE_PAGE.downloadBody}</p>
        <div className="mt-4 max-h-64 overflow-hidden rounded-xl bg-stone-100 p-4 text-stone-900 shadow-inner">
          <ListDocument list={list} compact />
        </div>
        <fieldset className="mt-5">
          <legend className="text-sm font-medium text-zinc-100">Where will you keep this list?</legend>
          <div className="mt-2 flex flex-col gap-2">
            {EXCHANGE_KEEP_OPTIONS.map((option) => (
              <label key={option.id} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border px-3 text-sm focus-within:outline focus-within:outline-2 focus-within:outline-[#f7931a] ${keep === option.id ? "border-[#f7931a] bg-[#2a2116]" : "border-zinc-700"}`}>
                <input type="radio" name="exchange-keep" value={option.id} checked={keep === option.id} onChange={() => chooseKeep(option.id)} className="size-4 accent-[#f7931a]" />
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <button type="button" className={primaryButtonClass} onClick={downloadWord} disabled={status === "working"}>
            {status === "working" ? "Preparing Word document..." : "Download Word"}
          </button>
          <button type="button" className={secondaryButtonClass} onClick={() => printList("pdf")}>Download PDF</button>
          <button type="button" className={secondaryButtonClass} onClick={() => printList("print")}>Print</button>
        </div>
        {status === "print" ? (
          <p className="mt-3 text-sm text-zinc-400">In the print dialog, choose Save as PDF if you want a PDF file.</p>
        ) : null}
      </section>

      <section className="no-print mt-10">
        <h2 className="text-xl font-semibold">Official exchange guidance</h2>
        <p className="mt-2 leading-7 text-zinc-300">{EXCHANGE_PAGE.linksIntro}</p>
        <ul className="mt-4 flex flex-col gap-3">
          {EXCHANGES.map((exchange) => (
            <li key={exchange.id} className="rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-3">
              <p className="font-medium">{exchange.name}</p>
              {exchange.bereavementUrl ? (
                <a
                  href={exchange.bereavementUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`mt-1 inline-flex items-center gap-2 text-sm ${textLinkClass}`}
                  onClick={() => track("exchange_link_clicked", { exchange: exchange.id })}
                >
                  Official guidance
                  <span aria-hidden="true">↗</span>
                </a>
              ) : (
                <p className="mt-1 text-sm leading-6 text-zinc-400">
                  {exchange.fallbackNote ?? EXCHANGE_PAGE.linksFallback}
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="no-print mt-10 rounded-2xl border border-[#f7931a] bg-[#2a2116] p-5">
        <h2 className="text-xl font-semibold">{EXCHANGE_PAGE.alsoTitle}</h2>
        <p className="mt-2 leading-7 text-zinc-200">{EXCHANGE_PAGE.alsoBody}</p>
        <Link href="/planner" className={`mt-5 ${primaryLinkClass}`} onClick={() => track("exchange_to_planner_clicked")}>
          {EXCHANGE_PAGE.alsoCta}
        </Link>
      </section>

      <section className="no-print mt-10">
        <h2 className="text-xl font-semibold">Common questions</h2>
        <div className="mt-4 flex flex-col gap-3">
          {EXCHANGE_FAQ.map((item) => {
            const expanded = open === item.question;
            return (
              <article key={item.question} className={`rounded-2xl border ${expanded ? "border-[#f7931a] bg-[#2a2116]" : "border-zinc-700 bg-zinc-900"}`}>
                <h3>
                  <button type="button" className="flex min-h-12 w-full items-center justify-between px-4 py-3 text-left font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f7931a]" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : item.question)}>
                    {item.question}
                    <span className="text-sm text-[#f7931a]">{expanded ? "Hide" : "Show"}</span>
                  </button>
                </h3>
                {expanded ? <p className="px-4 pb-4 leading-7 text-zinc-300">{item.answer}</p> : null}
              </article>
            );
          })}
        </div>
      </section>

    </div>
    <div className="print-sheet hidden bg-white text-black">
      <ListDocument list={list} />
    </div>
    </>
  );
}

export function ListDocument({ list, compact = false }: { list: ExchangeListDocument; compact?: boolean }) {
  return (
    <article className={`font-serif text-stone-900 ${compact ? "text-xs leading-5" : "text-[15px] leading-6"}`}>
      <h2 className={compact ? "text-base font-semibold" : "text-2xl font-semibold"}>{list.title}</h2>
      <p className="mt-2">{list.intro}</p>
      <p className="mt-3 rounded-md border border-amber-600 bg-amber-50 px-3 py-2 font-semibold">{list.warning}</p>
      <p className="mt-3 italic">{list.guidance}</p>
      <table className="mt-4 w-full break-inside-avoid border-collapse text-left">
        <thead>
          <tr>
            {list.columns.map((column) => (
              <th key={column} className="border border-stone-400 px-2 py-2 align-top font-semibold">{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: list.rowCount }, (_, index) => (
            <tr key={index} className="break-inside-avoid">
              {list.columns.map((column) => (
                <td key={column} className={`border border-stone-400 ${compact ? "h-6" : "h-10"}`} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!compact ? (
        <>
          <p className="mt-6">{list.keptAtLabel}: ____________________</p>
          <p className="mt-3">{list.executorLabel}: ____________________</p>
          <p className="mt-3">{list.checkedLabel}: ____________ &nbsp; {list.signatureLabel}: ____________________</p>
          <h3 className="mt-6 text-xl font-semibold">{list.executorTitle}</h3>
          {list.executorNotes.map((note) => (
            <p key={note} className="mt-2">{note}</p>
          ))}
          <p className="mt-6 text-sm">{list.disclaimer}</p>
        </>
      ) : null}
    </article>
  );
}
