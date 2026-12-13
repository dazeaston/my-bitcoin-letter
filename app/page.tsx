import Image from "next/image";
import Link from "next/link";
import HeroLetterCard from "@/components/HeroLetterCard";
import HomeDetails from "@/components/HomeDetails";
import HomeSections from "@/components/HomeSections";
import { ClipboardList, FileText, Shield, Users } from "@/components/Icons";
import SampleLetter from "@/components/SampleLetter";
import StickyCta from "@/components/StickyCta";
import TrackedLink from "@/components/TrackedLink";
import { HERO_VISUAL } from "@/lib/site";
import { primaryLinkClass } from "@/lib/ui";

const trust = [
  { icon: ClipboardList, text: "About 5 minutes" },
  { icon: Users, text: "No sign-up" },
  { icon: Shield, text: "No personal data" },
  { icon: FileText, text: "Free" },
];

const heroButtonClass =
  "inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#f7931a] px-8 text-lg font-semibold text-zinc-950 hover:bg-[#ffb04a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f7931a] md:w-auto";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-[#0c0c0c] pb-[calc(5.5rem+env(safe-area-inset-bottom))] text-zinc-100 lg:pb-0">
      <main>
        <section id="hero" className="relative lg:min-h-[640px]">
          <div className="hero-rise relative z-10 mx-auto flex min-h-0 max-w-5xl flex-col justify-center px-6 py-10 sm:px-10 lg:min-h-[640px] lg:max-w-none lg:py-16 lg:pl-[max(2.5rem,calc((100vw-64rem)/2+2.5rem))] lg:pr-0">
            <div className="max-w-[560px]">
              <p className="text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-[#f7931a]">
                For people who hold their own Bitcoin
              </p>
              <h1 className="mt-4 max-w-[560px] text-[clamp(2.25rem,4.5vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.02em]">
                Leave clear instructions so your family can recover <span className="text-[#f7931a]">your Bitcoin</span>.
              </h1>
              <p className="mt-5 max-w-[520px] text-[1.125rem] leading-[1.55] text-zinc-400 sm:text-[1.25rem]">
                A plain letter your spouse, adult child, or trusted person can follow, without already needing to understand Bitcoin.
              </p>
              <div className="mt-7 flex flex-col items-stretch gap-4 md:flex-row md:items-center">
                <TrackedLink location="hero" className={heroButtonClass}>
                  Create your letter
                </TrackedLink>
                <Link
                  href="/approaches"
                  className="inline-flex min-h-11 items-center self-start text-base text-zinc-200 hover:text-[#f7931a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f7931a]"
                >
                  How it works <span aria-hidden="true" className="ml-1">→</span>
                </Link>
              </div>
              <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-sm text-zinc-400">
                {trust.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.text} className="inline-flex items-center gap-1.5">
                      <Icon className="size-4 text-[#f7931a]" />
                      {item.text}
                    </li>
                  );
                })}
              </ul>
              <p className="mt-5 text-[0.8rem] text-zinc-400">
                Educational guidance only, not legal, financial or tax advice.
              </p>
            </div>
          </div>

          {HERO_VISUAL === "photo" ? (
            <div className="relative mb-16 aspect-[4/3] max-lg:w-full md:mb-20 md:aspect-[16/10] lg:absolute lg:inset-y-0 lg:right-0 lg:left-[calc(max(2.5rem,(100vw-64rem)/2+2.5rem)+35rem)] lg:mb-0 lg:aspect-auto">
              <div className="absolute inset-0 overflow-hidden">
                <Image
                  src="/hero-image.jpg"
                  alt="An older man and a younger man looking at an envelope, with a metal backup plate and a Bitcoin coin on the table"
                  width={1024}
                  height={689}
                  loading="eager"
                  fetchPriority="high"
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="absolute inset-0 h-full w-full object-cover object-[68%_30%]"
                />
                <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#0c0c0c] to-transparent lg:hidden" />
                <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[35%] bg-gradient-to-r from-[#0c0c0c] to-transparent lg:block" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0c0c0c] to-transparent lg:h-1/4" />
              </div>
              <HeroLetterCard className="absolute -bottom-6 left-1/2 w-[200px] -translate-x-1/2 -rotate-3 md:left-10 md:w-[220px] md:translate-x-0 lg:bottom-10 lg:left-4 lg:w-[260px]" />
            </div>
          ) : (
            <div className="mx-auto w-full max-w-3xl px-6 pb-10 sm:px-10">
              <SampleLetter />
            </div>
          )}
        </section>

        <div className="mx-auto w-full max-w-5xl px-6 py-10 sm:px-10 lg:py-14">

        {HERO_VISUAL === "photo" ? (
          <section className="mt-14">
            <h2 className="text-2xl font-semibold">See what you&apos;ll get</h2>
            <p className="mt-2 max-w-xl text-zinc-300">A sample letter. Yours stays on this device.</p>
            <div className="mt-6">
              <SampleLetter />
            </div>
          </section>
        ) : null}

        <HomeSections />

        <HomeDetails />

        <TrackedLink id="final-cta" location="footer" className={`mt-10 ${primaryLinkClass}`}>
          Create your letter
        </TrackedLink>
        </div>
      </main>
      <StickyCta />
    </div>
  );
}
