import type { Metadata } from "next";
import { Suspense } from "react";
import ExchangeAccounts from "@/components/ExchangeAccounts";
import { EXCHANGE_FAQ, EXCHANGE_PAGE } from "@/content/exchange";

export const metadata: Metadata = {
  title: EXCHANGE_PAGE.title,
  description: EXCHANGE_PAGE.description,
  alternates: { canonical: "/exchange" },
  openGraph: {
    title: EXCHANGE_PAGE.title,
    description: EXCHANGE_PAGE.description,
    url: "/exchange",
  },
};

export default function ExchangePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: EXCHANGE_FAQ.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <div className="flex flex-1 flex-col bg-[#0c0c0c] text-zinc-100 print:bg-white print:text-black">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main className="mx-auto w-full max-w-3xl px-6 py-10 sm:px-10 sm:py-16">
        <Suspense fallback={<p className="text-zinc-400">Loading…</p>}>
          <ExchangeAccounts />
        </Suspense>
      </main>
    </div>
  );
}
