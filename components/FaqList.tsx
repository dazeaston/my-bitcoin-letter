"use client";

import { useState } from "react";
import Link from "next/link";
import { textLinkClass } from "@/lib/ui";

type Question = {
  question: string;
  answer: string;
  bullets?: string[];
  link?: { href: string; label: string };
};

export default function FaqList({ questions }: { questions: Question[] }) {
  const [open, setOpen] = useState<string[]>([]);

  function toggle(question: string) {
    setOpen((current) =>
      current.includes(question)
        ? current.filter((item) => item !== question)
        : [...current, question],
    );
  }

  return (
    <div className="mt-10 flex flex-col gap-3">
      {questions.map((item) => {
        const expanded = open.includes(item.question);
        const panelId = `faq-${item.question.replace(/\W+/g, "-").toLowerCase()}`;
        return (
          <article
            key={item.question}
            className={`rounded-2xl border ${
              expanded ? "border-[#f7931a] bg-[#2a2116]" : "border-zinc-700 bg-zinc-900"
            }`}
          >
            <h2>
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => toggle(item.question)}
                className="flex w-full items-start justify-between gap-4 px-4 py-4 text-left sm:px-5"
              >
                <span className="text-lg font-semibold leading-7 text-zinc-100">{item.question}</span>
                <span className="shrink-0 pt-1 text-sm font-medium text-[#f7931a]">
                  {expanded ? "Hide" : "Show"}
                </span>
              </button>
            </h2>
            {expanded ? (
              <div id={panelId} className="px-4 pb-5 sm:px-5">
                {item.answer ? <p className="leading-7 text-zinc-300">{item.answer}</p> : null}
                {item.bullets?.length ? (
                  <ol className={`list-decimal space-y-2 pl-5 leading-7 text-zinc-300 ${item.answer ? "mt-3" : ""}`}>
                    {item.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ol>
                ) : null}
                {item.link ? (
                  <p className="mt-3">
                    {item.link.href.startsWith("http://") || item.link.href.startsWith("https://") ? (
                      <a
                        href={item.link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={textLinkClass}
                      >
                        {item.link.label}
                      </a>
                    ) : (
                      <Link href={item.link.href} className={textLinkClass}>
                        {item.link.label}
                      </Link>
                    )}
                  </p>
                ) : null}
              </div>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}
