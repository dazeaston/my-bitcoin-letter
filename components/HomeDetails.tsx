import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import AuthorPortrait from "@/components/AuthorPortrait";
import { AlertCircle, ExternalLink, Scale, ScrollText, Shield, Users } from "@/components/Icons";
import { AUTHOR, AUTHOR_PORTFOLIO_URL, SHOW_AUTHOR_SECTION } from "@/lib/site";
import { textLinkClass } from "@/lib/ui";

const sections: { title: string; icon: typeof Users; body: ReactNode }[] = [
  {
    title: "Who this is for",
    icon: Users,
    body: (
      <ul className="list-disc space-y-2 pl-5">
        <li>Designed for ordinary holders who self-custody.</li>
        <li>Built for Bitcoin held in self-custody. Other coins may need different recovery steps.</li>
        <li>A plain letter for a spouse, adult child, or trusted person.</li>
        <li>You hold the keys yourself, on a hardware wallet or with a seed phrase you control. No company holds them.</li>
        <li>
          Bitcoin on an exchange?{" "}
          <Link href="/exchange?from=landing" className={textLinkClass}>
            Here&apos;s what to do instead.
          </Link>
        </li>
      </ul>
    ),
  },
  {
    title: "Privacy and security",
    icon: Shield,
    body: (
      <ul className="list-disc space-y-2 pl-5">
        <li>The only official site is mybitcoinletter.com. It will never ask you to type your seed words, PIN or passphrase. If any site, message or person does, it is a scam.</li>
        <li>No sign-up and no personal data collected.</li>
        <li>You never type names, locations, seed words or PINs into this site. Those are written by hand on paper.</li>
        <li>We count anonymous page visits and button clicks to improve the tool.</li>
      </ul>
    ),
  },
  {
    title: "Your will and access",
    icon: Scale,
    body: (
      <ul className="list-disc space-y-2 pl-5">
        <li>In both the UK and the US, Bitcoin generally forms part of your estate and can be left in a will. A will alone is often not enough.</li>
        <li>The biggest risk is access. If your family cannot recover the Bitcoin, it may be lost permanently — even if your will names who should receive it.</li>
        <li>Do not write seed phrases or private keys in your will. In England & Wales a will can be read after probate. In the US it is usually filed with the probate court and can become a public record.</li>
        <li>A separate sealed letter, kept apart from the seed, is a practical way to help your family recover the Bitcoin. This tool helps you create that letter.</li>
        <li>This is educational guidance only. It does not replace a will and is not advice from a solicitor or lawyer.</li>
      </ul>
    ),
  },
  {
    title: "If nothing is prepared",
    icon: AlertCircle,
    body: (
      <>
        <p>
          <span className="font-medium text-[#f7931a]">Your keys, your responsibility.</span> The coins are yours while you control the keys. If your family cannot find those keys, or does not know what to do with them, the Bitcoin can be lost.
        </p>
        <p className="mt-3 rounded-xl border border-[#f7931a] bg-[#2a2116] px-4 py-3 text-sm leading-6">
          In 2017, research by the blockchain analysis firm Chainalysis,{" "}
          <a
            href="https://fortune.com/2017/11/25/lost-bitcoins/"
            target="_blank"
            rel="noopener noreferrer"
            className={textLinkClass}
          >
            reported by Fortune
          </a>
          , estimated that between 2.78 and 3.79 million bitcoin had already been lost, about 17 to 23 percent of the bitcoin mined by then. That estimate includes around 1 million coins thought to belong to Bitcoin&apos;s creator. Lost coins can&apos;t be counted exactly, because a coin that hasn&apos;t moved may still have an owner.
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Your family may find a hardware wallet or a metal plate and not know what it is for.</li>
          <li>The seed phrase may be missing, or locked away where no one can reach it.</li>
          <li>Without those words, and clear steps, the Bitcoin can be lost for good.</li>
        </ul>
      </>
    ),
  },
  {
    title: "What the letter helps with",
    icon: ScrollText,
    body: (
      <ul className="list-disc space-y-2 pl-5">
        <li>Plain steps your family can follow without already knowing about Bitcoin.</li>
        <li>Where the metal seed is stored, and how to restore it without handing the words to a stranger.</li>
        <li>Fewer chances of a mistake, such as typing the seed into a website or throwing the plate away.</li>
        <li>You stay in control. No company or adviser holds your keys.</li>
        <li>Plain instructions for a non-technical family member.</li>
        <li>More advanced setups, such as full multisig, timelocked wallets like Liana, or collaborative custody, are usually harder for heirs to use correctly and are outside the scope of this tool.</li>
      </ul>
    ),
  },
];

export default function HomeDetails() {
  return (
    <div className="mt-10 flex flex-col gap-4">
      {sections.map((section) => {
        const Icon = section.icon;
        return (
          <article key={section.title} className="rounded-2xl border border-zinc-700 bg-zinc-900 px-5 py-5">
            <h2 className="flex items-center gap-3 text-lg font-semibold text-zinc-100">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-zinc-950 text-[#f7931a]">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              {section.title}
            </h2>
            <div className="mt-4 leading-7 text-zinc-300 sm:pl-12">{section.body}</div>
          </article>
        );
      })}
      <details className="rounded-2xl border border-zinc-700 bg-zinc-900 px-5 py-5">
        <summary className="cursor-pointer text-lg font-semibold text-zinc-100">What this does not do</summary>
        <ul className="mt-4 list-disc space-y-2 pl-5 leading-7 text-zinc-300">
          <li>This is educational guidance only, not legal, financial, or tax advice. Using it does not create a professional relationship.</li>
          <li>It only works if the metal seed is stored securely, and kept separate from the letter.</li>
          <li>It does not replace a will. A will can become public, so it must not contain your seed phrase or private keys.</li>
        </ul>
      </details>
      {SHOW_AUTHOR_SECTION ? (
        <section id="who-built-this" className="rounded-2xl border border-zinc-700 bg-zinc-900 px-5 py-5">
          <h2 className="text-lg font-semibold">Who built this</h2>
          <div className="mt-4 flex items-center gap-3 max-[240px]:flex-col max-[240px]:items-start">
            <AuthorPortrait />
            <div className="min-w-0">
              <p className="text-xl font-semibold leading-[1.2] text-white">
                <span style={{ whiteSpace: "nowrap" }}>Darren Easton</span><span className="inline-block text-sm font-normal text-[#9ca3af]">, Chartered MCSI</span>
              </p>
              <p className="mt-1 text-sm font-medium text-[#f7931a]">Chartered Wealth Manager</p>
            </div>
          </div>
          <p className="mt-4 leading-7 text-zinc-300">
            I&apos;ve spent my career in investment management, custody operations and fintech, including co-creating Castellum, a custody platform, where moving assets safely from one person to another is the whole job. Bitcoin held in self-custody has no custodian to call when someone dies, so I built this to help families find it and recover it safely.
          </p>
          <p className="mt-3 leading-7 text-zinc-300">
            I&apos;m the founder of{" "}
            <a
              href="https://eastonoperations.co.uk"
              target="_blank"
              rel="noopener noreferrer"
              className={textLinkClass}
            >
              Easton Operations
            </a>
            , an operations and AI consultancy for wealth and investment firms.
          </p>
          <p className="mt-3 text-sm leading-6 text-[#9ca3af]">
            This tool is free to use. It isn&apos;t financial, legal or tax advice, it doesn&apos;t recommend buying, selling or holding Bitcoin or any other cryptoasset, and using it doesn&apos;t create a client relationship with me or Easton Operations.
          </p>
          <ul className="mt-4 flex flex-wrap gap-3">
            {AUTHOR.links.map((link) => (
              <li key={link.id}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer me"
                  aria-label={link.ariaLabel}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-zinc-700 px-3 py-1.5 text-sm text-[#9ca3af] hover:border-[#f7931a] hover:text-[#f7931a] focus-visible:border-[#f7931a] focus-visible:text-[#f7931a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931a]"
                >
                  <Image
                    src={link.logo.src}
                    alt=""
                    aria-hidden
                    width={link.logo.width}
                    height={link.logo.height}
                    sizes={`${Math.round((link.logo.width / link.logo.height) * 22)}px`}
                    style={{ height: 22, width: "auto" }}
                    loading="eager"
                  />
                  {link.label}
                  <ExternalLink className="size-3.5" />
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-[#9ca3af]">
            I will never message you first, and I will never ask for your seed words, PIN or wallet details.
          </p>
          {AUTHOR_PORTFOLIO_URL ? (
            <a
              href={AUTHOR_PORTFOLIO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-4 inline-flex items-center gap-2 ${textLinkClass}`}
            >
              See my other projects
              <span aria-hidden="true">→</span>
            </a>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
