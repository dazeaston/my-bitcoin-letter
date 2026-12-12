import type { Metadata } from "next";
import { LETTER_DISCLAIMER } from "@/lib/letterContent";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: "Educational guidance only. This tool is not legal, financial, or tax advice.",
  alternates: { canonical: "/disclaimer" },
};

export default function DisclaimerPage() {
  return (
    <div className="flex flex-1 flex-col bg-[#0c0c0c] text-zinc-100">
      <main className="mx-auto w-full max-w-3xl px-6 py-16 sm:px-10">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          <span className="mb-4 block h-1 w-12 rounded-full bg-[#f7931a]" />
          Disclaimer
        </h1>
        <p className="mt-8 leading-7 text-zinc-300">{LETTER_DISCLAIMER}</p>
      </main>
    </div>
  );
}
