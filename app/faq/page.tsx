import type { Metadata } from "next";
import Link from "next/link";
import FaqList from "@/components/FaqList";
import { neverDoItems } from "@/lib/letterContent";
import { SOURCE_CODE_URL } from "@/lib/site";
import { primaryLinkClass } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Common questions",
  description: "Short answers about the Bitcoin inheritance letter, wills, and self-custody.",
  alternates: { canonical: "/faq" },
};

const questions = [
  {
    question: "What is this tool for?",
    answer:
      "It helps ordinary Bitcoin holders write simple, practical instructions for a non-technical family member, such as a spouse, an adult child, or another trusted person. The letter explains how to find the backup and restore the coins. You stay in control of the keys. More advanced setups, such as full multisig, timelocked wallets like Liana, or collaborative custody, are usually harder for heirs to use correctly and are outside the scope of this tool.",
  },
  {
    question: "Does this replace a will?",
    answer:
      "No. In both the UK and the US, Bitcoin generally forms part of your estate and can be left to someone in your will. A will alone is often not enough. If your family cannot find the Bitcoin or recover it, it may be lost permanently. This letter is a practical recovery aid. It does not replace a will, and it is not advice from a solicitor or lawyer.",
  },
  {
    question: "Should I put my seed phrase or private keys in the letter or in my will?",
    answer:
      "No. Do not write seed phrases, private keys, or PINs in the letter or in your will. In England & Wales a will can be read after probate. In Scotland, the sheriff court keeps a copy of the will when confirmation is issued, and a copy can be ordered. In Northern Ireland, the original will becomes a public document when the Probate Office issues the grant. In the US it is usually filed with the probate court and can become a public record. Keep a separate sealed letter apart from the seed. The letter should contain clear instructions only.",
  },
  {
    question: "What if I already have a hardware wallet?",
    answer:
      "You can still use this tool. The letter explains how your family should restore the Bitcoin from the backup you already have. It does not ask you to move your coins to a different wallet while you are alive.",
  },
  {
    question: "What is the difference between the three approaches?",
    answer:
      "A simple metal seed is one metal copy of the recovery words, with a sealed letter that says where it is. A seed plus a separate passphrase needs both pieces before the coins can be moved. A Shamir backup on a Trezor splits the backup into shares, and more than one share is required. None of these is right for everyone.",
    link: { href: "/approaches", label: "Read a simple explanation of the options." },
  },
  {
    question: "Is this legal, financial, or tax advice?",
    answer:
      "No. This is educational guidance only. No professional or advisory relationship is created by using this tool. Laws and rules differ by country and can change. You are responsible for your own decisions. Consult a qualified solicitor or lawyer, and a tax adviser if needed, in your jurisdiction before relying on the letter. We count anonymous page visits, which planner step people reach, and which type of letter was suggested. We never record your answers or anything you'd write by hand.",
  },
  {
    question: "My Bitcoin is on an exchange. Can this tool help?",
    answer:
      "Yes. The recovery letter is for Bitcoin you hold yourself. If your Bitcoin is on an exchange, your family still needs to know the account exists. There is a short page for that, with a list you print and fill in by hand.",
    link: { href: "/exchange?from=faq", label: "If your Bitcoin is on an exchange" },
  },
  {
    question: "Can I use this if I also hold crypto on an exchange?",
    answer:
      "Yes, for the coins you hold yourself. This letter is about self-custody. Coins left on an exchange are held by that company, and your family would follow that company’s own process for the account. The letter does not cover those exchange balances.",
  },
  {
    question: "What should my family never do?",
    answer:
      "The letter includes a highlighted box with these warnings for whoever opens it:",
    bullets: neverDoItems("words"),
  },
  {
    question: "How do I know I'm on the real site?",
    answer:
      "The only official address is mybitcoinletter.com. Check the address bar before you start. This site never asks you to type seed words, PINs or passphrases, and nobody connected to it will ever message you first. If a copy of this site asks for any of those, close it and report it on GitHub.",
  },
  {
    question: "How can I check this tool doesn't send my data?",
    answer:
      "The page can build the letter after it has loaded, even if you turn wifi off. Names, backup places and other private details are blank lines you write by hand. They are not typed into the site. We count anonymous page visits, which planner step people reach, and which type of letter was suggested. We never record your answers or anything you'd write by hand.",
  },
  {
    question: "Can I check how this tool works?",
    answer:
      "Yes. The full source code is public on GitHub, so anyone can review how the planner builds the letter and what leaves the browser.",
    link: { href: SOURCE_CODE_URL, label: "View the source code on GitHub" },
  },
  {
    question: "What do I get when I create a letter?",
    answer:
      "An editable Word letter tailored to your answers, with plain-English restore steps and warnings. Your download also includes a self-review checklist, and guidance on keeping the seed and the letter separate. It takes about five minutes.",
  },
];

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.bullets?.length
          ? [item.answer, ...item.bullets.map((bullet, index) => `${index + 1}. ${bullet}`)].filter(Boolean).join(" ")
          : item.answer,
      },
    })),
  };

  return (
    <div className="flex flex-1 flex-col bg-[#0c0c0c] text-zinc-100">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main className="mx-auto w-full max-w-3xl px-6 py-16 sm:px-10">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          <span className="mb-4 block h-1 w-12 rounded-full bg-[#f7931a]" />
          Common questions
        </h1>
        <p className="mt-4 text-lg leading-8 text-zinc-300">
          Short answers about what this tool does, and what it leaves to you.
        </p>
        <FaqList questions={questions} />

        <Link href="/planner" className={`mt-14 ${primaryLinkClass}`}>
          Create your letter
        </Link>
      </main>
    </div>
  );
}
