import type { Metadata } from "next";
import Link from "next/link";
import { SITE_NAME, SOURCE_CODE_URL } from "@/lib/site";
import { textLinkClass } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What My Bitcoin Letter collects, and what it never collects.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="flex flex-1 flex-col bg-[#0c0c0c] text-zinc-100">
      <main className="mx-auto w-full max-w-3xl px-6 py-16 sm:px-10">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          <span className="mb-4 block h-1 w-12 rounded-full bg-[#f7931a]" />
          Privacy
        </h1>

        <h2 className="mt-10 text-lg font-semibold text-zinc-50">Who runs this site</h2>
        <p className="mt-3 leading-7 text-zinc-300">
          {SITE_NAME} is run by Darren Easton. See the{" "}
          <Link href="/#who-built-this" className={textLinkClass}>
            Who built this
          </Link>{" "}
          section on the home page.
        </p>

        <h2 className="mt-10 text-lg font-semibold text-zinc-50">What is collected</h2>
        <p className="mt-3 leading-7 text-zinc-300">
          We count anonymous page visits, which planner step people reach, and which type of letter was
          suggested. Those counts come from Vercel Web Analytics. They do not use cookies for that
          purpose.
        </p>

        <h2 className="mt-10 text-lg font-semibold text-zinc-50">What is never collected</h2>
        <p className="mt-3 leading-7 text-zinc-300">
          We never record your planner answers, names, locations, seed words, PINs, passphrases, or
          anything you would write by hand on the letter. There are no free-text fields for personal
          details. The letter is built on this device.
        </p>

        <h2 className="mt-10 text-lg font-semibold text-zinc-50">How to get in touch</h2>
        <p className="mt-3 leading-7 text-zinc-300">
          Questions about privacy or this site: email{" "}
          <a href="mailto:hello@eastonoperations.co.uk" className={textLinkClass}>
            hello@eastonoperations.co.uk
          </a>
          . To report a bug or wording problem,{" "}
          <a href={`${SOURCE_CODE_URL}/issues`} target="_blank" rel="noopener noreferrer" className={textLinkClass}>
            open an issue on GitHub
          </a>
          . Never include seed words, PINs, passphrases or wallet details in an email or issue.
        </p>
      </main>
    </div>
  );
}
