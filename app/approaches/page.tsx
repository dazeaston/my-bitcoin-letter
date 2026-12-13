import type { Metadata } from "next";
import Link from "next/link";
import ApproachOptions from "@/components/ApproachOptions";
import { primaryLinkClass } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Three ways to leave instructions",
  description: "A simple comparison of a metal seed, a passphrase, and a Shamir backup on Trezor.",
  alternates: { canonical: "/approaches" },
};

export default function ApproachesPage() {
  return (
    <div className="flex flex-1 flex-col bg-[#0c0c0c] text-zinc-100">
      <main className="mx-auto w-full max-w-3xl px-6 py-16 sm:px-10">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          <span className="mb-4 block h-1 w-12 rounded-full bg-[#f7931a]" />
          Three ways to leave Bitcoin instructions
        </h1>
        <p className="mt-4 text-lg leading-8 text-zinc-300">
          These are three common setups. None of them is right for everyone. Read them, then use the questionnaire if you want a letter for one of them.
        </p>
        <p className="mt-4 leading-7 text-zinc-300">
          In England & Wales, Bitcoin can be left in a will. In Scotland it can be left in a will too. Confirmation from the sheriff court is the usual authority to deal with the estate, and a copy of the will can be ordered. In Northern Ireland, Bitcoin can be left in a will too. A grant of probate, or letters of administration if there is no will, is the usual authority, and the will becomes a public document when the grant is issued. In the US, Bitcoin is generally part of the estate too, though state rules differ. The usual risk is access: if nobody can recover the coins, a will does not bring them back. Keep seed phrases and private keys out of the will, because a will can become public. A sealed letter, stored apart from the backup, is a practical place for the instructions.
        </p>
        <ApproachOptions />
        <p className="mt-14 leading-7 text-zinc-300">
          When you are ready, the questionnaire uses your answers to suggest one of these letters. Reading this page does not start or change that questionnaire.
        </p>
        <p className="mt-6 leading-7 text-zinc-300">
          This tool is deliberately aimed at ordinary Bitcoin holders who want simple, practical instructions for a non-technical family member. More advanced setups exist (such as full multisig, timelocked wallets like Liana, or collaborative custody), but they are usually harder for heirs to use correctly and are outside the scope of this tool.
        </p>
        <Link href="/planner" className={`mt-6 ${primaryLinkClass}`}>
          Create your letter
        </Link>
      </main>
    </div>
  );
}
