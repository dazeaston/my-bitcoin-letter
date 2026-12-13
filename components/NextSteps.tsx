"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { SITE_URL } from "@/lib/site";
import { buildReviewReminderIcs } from "@/lib/ics";
import {
  getChecklistSnapshot,
  getServerChecklistSnapshot,
  saveChecklistTicks,
  subscribeChecklist,
} from "@/lib/plannerStorage";
import { track } from "@/lib/track";
import { primaryButtonClass, secondaryButtonClass, textLinkClass } from "@/lib/ui";

const ITEMS = [
  "Blank lines completed by hand",
  "Letter printed, signed and sealed in an envelope marked \"Open after my death\"",
  "Metal backup stored separately from the letter",
  "Trusted person or executor told the letter exists and where it's kept (not the seed)",
  "Test restore done with a small amount",
  "Will mentions that Bitcoin forms part of the estate",
];

export default function NextSteps() {
  const ticks = useSyncExternalStore(
    subscribeChecklist,
    () => getChecklistSnapshot(ITEMS.length),
    () => getServerChecklistSnapshot(ITEMS.length),
  );
  const [copied, setCopied] = useState(false);
  const done = ticks.filter(Boolean).length;

  function toggle(index: number) {
    const next = ticks.map((tick, itemIndex) => (itemIndex === index ? !tick : tick));
    saveChecklistTicks(next);
    if (next.every(Boolean)) track("checklist_completed");
  }

  function downloadReminder() {
    const blob = new Blob([buildReviewReminderIcs(new Date())], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "bitcoin-letter-review.ics";
    document.body.appendChild(link);
    link.click();
    track("reminder_downloaded");
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function share() {
    const payload = {
      title: "My Bitcoin Letter",
      text: "A plain Bitcoin inheritance letter so a family member can recover self-custodied Bitcoin.",
      url: SITE_URL,
    };
    track("share_clicked");
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share(payload);
        return;
      } catch {
        return;
      }
    }
    await navigator.clipboard.writeText(SITE_URL);
    setCopied(true);
  }

  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (done / ITEMS.length) * circumference;

  return (
    <section id="next-steps" className="no-print mt-10 rounded-2xl border border-zinc-700 bg-zinc-900 p-5">
      <div className="flex items-center gap-4">
        <svg viewBox="0 0 72 72" className="size-16 shrink-0" aria-hidden="true">
          <circle cx="36" cy="36" r={radius} fill="none" stroke="#3f3f46" strokeWidth="6" />
          <circle
            cx="36"
            cy="36"
            r={radius}
            fill="none"
            stroke="#f7931a"
            strokeWidth="6"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            transform="rotate(-90 36 36)"
          />
        </svg>
        <div>
          <h2 className="text-xl font-semibold text-zinc-50">Your next steps</h2>
          <p className="text-sm text-zinc-300">
            {done} of {ITEMS.length} done
          </p>
        </div>
      </div>
      {done === ITEMS.length ? (
        <p className="motion-safe:animate-pulse mt-4 font-medium text-[#f7931a]">All six steps are done.</p>
      ) : null}
      <ul className="mt-4 flex flex-col gap-3">
        {ITEMS.map((item, index) => (
          <li key={item}>
            <label className="flex items-start gap-3 text-sm leading-6 text-zinc-100">
              <input
                type="checkbox"
                className="mt-1 size-4 accent-[#f7931a]"
                checked={ticks[index]}
                onChange={() => toggle(index)}
              />
              {item}
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <button type="button" onClick={downloadReminder} className={primaryButtonClass}>
          Add a yearly review reminder
        </button>
        <button type="button" onClick={share} className={secondaryButtonClass}>
          Know someone else who holds Bitcoin?
        </button>
      </div>
      <p className="mt-6 rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-4 text-sm leading-6 text-zinc-200">
        Do you also have Bitcoin on an exchange?{" "}
        <Link href="/exchange?from=results#download" className={textLinkClass}>
          Download the exchange accounts list.
        </Link>
      </p>
      {copied ? (
        <p className="mt-3 text-sm text-zinc-300" role="status">
          Link copied
        </p>
      ) : null}
    </section>
  );
}
