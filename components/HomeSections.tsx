import type { CSSProperties } from "react";
import TrackedLink from "@/components/TrackedLink";
import { ClipboardList, FileText, MapPin, Shield } from "@/components/Icons";
import { primaryLinkClass } from "@/lib/ui";

const steps = [
  {
    title: "Answer quick questions",
    line: "Tap your answers. No sign-up, nothing to type.",
    illustration: <PlannerCard />,
  },
  {
    title: "Tailor it with a few taps",
    line: "Watch your letter update as you choose.",
    illustration: <TailorCard />,
  },
  {
    title: "Print, write and seal",
    line: "Add the private details by hand, then seal it.",
    illustration: <SealCard />,
  },
];

const kit = [
  {
    icon: FileText,
    title: "A letter your family can follow",
    line: "Step-by-step recovery instructions in plain English, written for someone who has never used Bitcoin.",
  },
  {
    icon: Shield,
    title: "Private details stay on paper",
    line: "Names and locations go on blank lines you complete by hand, so they never touch a computer.",
  },
  {
    icon: ClipboardList,
    title: "A checklist so nothing is missed",
    line: "Backup stamped, letter sealed, executor told, test restore done. Tick each one off.",
  },
  {
    icon: MapPin,
    title: "Where to keep everything safely",
    line: "Clear guidance on storing the letter and the backup apart, so nobody can find both.",
  },
];

const checklist = ["Backup stamped", "Letter sealed", "Executor told", "Test restore done"];

export default function HomeSections() {
  return (
    <>
      <section className="mt-14" aria-labelledby="how-it-works">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-[#f7931a]">How it works</p>
            <h2 id="how-it-works" className="mt-3 text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
              Three steps. About five minutes.
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-6 text-zinc-400 md:text-right">
            You never type anything private. The sensitive parts are written by hand, after you print.
          </p>
        </div>

        <ol className="relative mt-12 space-y-10 md:grid md:grid-cols-3 md:gap-8 md:space-y-0">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-5 right-[16.67%] left-[16.67%] hidden border-t-2 border-dashed border-[#f7931a] md:block"
          />
          {steps.map((step, index) => (
            <li key={step.title} className="relative flex gap-4 md:flex-col md:items-center md:text-center">
              {index < steps.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="absolute top-5 left-5 h-[calc(100%+2.5rem)] border-l-2 border-dashed border-[#f7931a] md:hidden"
                />
              ) : null}
              <span className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full bg-[#f7931a] text-sm font-semibold text-zinc-950">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1 text-center md:w-full">
                <article className="h-[190px] overflow-hidden rounded-2xl border border-zinc-700 bg-zinc-900 p-4">
                  {step.illustration}
                </article>
                <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                <p className="mt-1 text-balance text-sm leading-6 text-zinc-400">{step.line}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-[140px] grid items-center gap-10 lg:grid-cols-2 lg:gap-14" aria-labelledby="inheritance-kit">
        <div
          aria-hidden="true"
          className="relative h-[400px] overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900 lg:h-[460px]"
        >
          <div
            className="absolute -rotate-6 rounded-md bg-stone-100 p-4 text-stone-800 shadow-xl"
            style={{ top: "2.25rem", left: "0.75rem", width: "68%" }}
          >
            <p className="font-serif text-sm font-semibold text-stone-900">Notes for you</p>
            <p className="mt-0.5 font-serif text-[11px] text-stone-500">Your setup checklist</p>
            <ul className="mt-3 space-y-2">
              {checklist.map((item, index) => (
                <li key={item} className="flex items-center gap-2 font-serif text-[11px]">
                  <span
                    className={`grid size-3.5 shrink-0 place-items-center rounded-sm border ${
                      index < 2 ? "border-[#f7931a] bg-[#f7931a] text-zinc-950" : "border-stone-400"
                    }`}
                  >
                    {index < 2 ? <span className="text-[9px] leading-none">✓</span> : null}
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div
            className="absolute z-10 rotate-2 rounded-md bg-[#faf7f2] p-4 text-stone-800 shadow-2xl"
            style={{ top: "3.5rem", left: "36%", width: "60%" }}
          >
            <p className="font-serif text-sm font-semibold text-stone-900">Letter of instruction</p>
            <p className="mt-2 font-serif text-[11px] leading-snug text-stone-700">
              This letter is for <span className="bg-[#f7931a]/35 px-0.5 font-semibold">my wife</span>. It explains how to
              recover the Bitcoin I hold.
            </p>
            <div className="mt-3 space-y-2.5">
              {["My full name", "Where the metal backup is kept", "Signature and date"].map((label) => (
                <div key={label}>
                  <div className="border-b border-dotted border-stone-400" />
                  <p className="mt-0.5 font-serif text-[9px] text-stone-500">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <WaxEnvelope className="absolute left-1/2 z-20 w-[62%] -translate-x-1/2" style={{ top: "15.25rem" }} />
        </div>

        <div>
          <p className="text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-[#f7931a]">What you get</p>
          <h2 id="inheritance-kit" className="mt-3 text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
            Your inheritance kit, ready to print
          </h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-zinc-400">
            Everything your family needs to recover your Bitcoin, on paper, without needing to understand Bitcoin.
          </p>
          <ul className="mt-8 space-y-6">
            {kit.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.title} className="flex gap-3">
                  <Icon className="mt-0.5 size-6 shrink-0 text-[#f7931a]" />
                  <div>
                    <p className="font-semibold text-zinc-100">{item.title}</p>
                    <p className="mt-1 text-sm leading-6 text-zinc-400">{item.line}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <TrackedLink location="footer" className={primaryLinkClass}>
              Create your letter
            </TrackedLink>
            <p className="text-sm text-zinc-400">Free · Word, PDF or print</p>
          </div>
        </div>
      </section>
    </>
  );
}

function PlannerCard() {
  return (
    <div className="flex h-full flex-col justify-center">
      <p className="text-[13px] font-medium leading-snug text-zinc-100">Who should be able to recover the Bitcoin?</p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-800">
        <div className="h-full w-1/3 rounded-full bg-[#f7931a]" />
      </div>
      <p className="mt-3 rounded-lg border border-[#f7931a] bg-[#2a2116] px-3 py-2 text-xs text-zinc-100">Spouse / partner</p>
      <p className="mt-2 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-400">Adult child</p>
    </div>
  );
}

function TailorCard() {
  const pills = ["My wife", "My husband", "My son", "My executor"];
  return (
    <div className="flex h-full flex-col justify-center">
      <p className="text-center text-[13px] font-medium text-zinc-100">Who is the letter for?</p>
      <div className="mt-2 flex flex-wrap justify-center gap-1.5">
        {pills.map((pill) => (
          <span
            key={pill}
            className={`rounded-full border px-2 py-1 text-[10px] ${
              pill === "My wife"
                ? "border-[#f7931a] bg-[#2a2116] text-zinc-100"
                : "border-zinc-700 bg-zinc-950 text-zinc-400"
            }`}
          >
            {pill}
          </span>
        ))}
      </div>
      <div className="mt-3 rounded-md bg-stone-100 px-2.5 py-2 font-serif text-[10px] leading-snug text-stone-800 shadow-md">
        This letter is for <span className="bg-[#f7931a]/40 font-semibold">my wife</span>. It explains how to recover the
        Bitcoin I hold.
      </div>
    </div>
  );
}

function SealCard() {
  return (
    <div className="relative h-full">
      <div className="absolute top-1 right-6 left-2 h-[78%] -rotate-6 rounded-sm bg-stone-100 p-3 shadow-lg">
        <div className="mt-5 space-y-2.5">
          <div className="border-b border-dotted border-stone-400" />
          <div className="border-b border-dotted border-stone-400" />
          <div className="border-b border-dotted border-stone-400" />
          <div className="border-b border-dotted border-stone-400" />
        </div>
      </div>
      <WaxEnvelope className="absolute right-1 bottom-1 left-5" />
    </div>
  );
}

function WaxEnvelope({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <div className={className} style={style}>
      <div className="relative h-16 overflow-hidden rounded-sm bg-[#c4a484] shadow-lg">
        <div className="absolute inset-x-0 top-0 h-9 bg-[#b08b64]" style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }} />
        <div className="absolute top-3.5 left-1/2 size-6 -translate-x-1/2 rounded-full bg-[#f7931a] shadow-[inset_0_-2px_0_rgba(60,30,0,0.25)]" />
        <p className="absolute inset-x-2 bottom-1.5 text-center text-[9px] font-semibold tracking-wide text-[#3f2a1a]">
          Open after my death
        </p>
      </div>
    </div>
  );
}
