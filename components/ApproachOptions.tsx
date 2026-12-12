"use client";

import { useState, type ComponentType, type SVGProps } from "react";
import { KeyRound, Share2, Stamp } from "@/components/Icons";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

type Approach = {
  id: string;
  title: string;
  icon: Icon;
  summary: string;
  description: string;
  pros: string[];
  cons: string[];
  suitable: string;
  plate?: string;
  note?: {
    intro: string;
    examples: string[];
    closing: string;
    storage: {
      lead: string;
      options: string[];
      closing: string;
    };
  };
  setup?: {
    intro: string;
    steps: string[];
    closing: string;
  };
};

const approaches: Approach[] = [
  {
    id: "simple",
    title: "Simple metal seed + sealed letter",
    icon: Stamp,
    summary:
      "You keep one metal copy of your recovery words, and a sealed letter that says where that copy is. The letter does not contain the words.",
    description:
      "You keep one metal copy of your recovery words, and a sealed letter that says where that copy is and what to do with it. The letter does not contain the words. While you are alive, only you should be able to reach the metal plate. After your death, the person you trust uses the letter to find the plate and restore the Bitcoin onto a new wallet.",
    pros: [
      "There are few pieces to store and few steps to explain.",
      "A non-technical person can follow one set of instructions.",
      "The letter can sit with a will or with the trusted person, as long as it stays sealed and apart from the plate.",
    ],
    cons: [
      "Anyone who finds the metal plate can restore the Bitcoin. The plate is the whole backup.",
      "If the plate is lost, or damaged, the Bitcoin cannot be recovered from this setup.",
      "The letter and the plate must stay in different places. Together, they are an easy target.",
    ],
    suitable:
      "People who want the fewest steps, hold a smaller amount, and have one trusted person who can follow a short letter.",
    plate:
      "A metal seed plate is recommended because it stands up better to fire, water, and everyday wear than paper. Paper can burn, get wet, fade, or be easily damaged or thrown away. A metal plate is harder to destroy by accident, and less likely to be discarded by someone who does not understand what it is.",
  },
  {
    id: "passphrase",
    title: "Seed + separate passphrase",
    icon: KeyRound,
    summary:
      "The recovery words stay on a metal plate, and an extra passphrase is kept somewhere else. Both pieces are needed before the Bitcoin can be moved.",
    description:
      "The recovery words stay on a metal plate, and an extra passphrase is kept somewhere else. Both pieces are needed before the Bitcoin can be moved. The letter explains how to bring the two pieces together. It should not contain both secrets, and it should not contain the passphrase itself.",
    pros: [
      "Finding only the metal plate, or only the passphrase, is not enough to move the Bitcoin.",
      "A second person can know where one piece is kept, without holding both.",
      "The instructions can still stay short if each piece has a clear home.",
    ],
    cons: [
      "If either piece is lost, the Bitcoin cannot be recovered.",
      "The person restoring the wallet has to enter the seed first and the passphrase second. Skipping the passphrase opens a different, empty wallet.",
      "The passphrase needs the same care as the seed, and it must not be stored with the plate.",
    ],
    suitable:
      "People who want a stronger split than a single plate, have a larger holding, or want a second person involved, while keeping the explanation plain.",
    note: {
      intro:
        "A strong passphrase adds an extra layer of protection. If someone finds your metal seed plate but does not know the passphrase, they cannot access the Bitcoin. A long, random passphrase is extremely difficult for a computer to guess, even with powerful hardware.",
      examples: [
        "Bad passphrase: “password”, “bitcoin”, “123456”, or a single common word.",
        "Better passphrase: several random words, for example “correct horse battery staple”.",
        "Longer mixed example: “Blue7River!Mountain42Tree”.",
      ],
      closing:
        "Store the passphrase securely, and separately from the metal plate. Never write it in the letter.",
      storage: {
        lead: "The passphrase must be kept separately from the metal seed plate.",
        options: [
          "Preferred option: write or stamp the passphrase on paper or a second metal plate and store it in a different secure location, for example a safe deposit box, or with a trusted person. Keep at least two copies in different places.",
          "Alternative: store the passphrase in a password manager. This is acceptable because the seed itself stays offline. If you choose this, the letter must also explain how the heir can access the password manager.",
        ],
        closing:
          "The letter should say that a passphrase exists and where its backup is stored. It should never contain the actual passphrase.",
      },
    },
  },
  {
    id: "threshold",
    title: "Basic threshold setup (Shamir or Liana-style)",
    icon: Share2,
    summary:
      "The backup is split into shares. You need a set number of them, for example 2 of 3, before the Bitcoin can be recovered.",
    description:
      "The backup is split into shares. One share is not enough. A set number must be brought together, for example 2 of 3, before the Bitcoin can be recovered. Shamir backup is a feature on some Trezor models. Liana is a separate setup where spending needs more than one key. The letter names the method you actually used and where the shares are kept. It does not contain the shares.",
    pros: [
      "No single share can move the Bitcoin on its own.",
      "Shares can be kept with different people, or in different places.",
      "You can choose how many shares are required, so one lost share need not end access.",
    ],
    cons: [
      "There are more pieces to store, label, and explain.",
      "If too many shares are lost, the Bitcoin are gone.",
      "Shamir and Liana are not the same. The person recovering the Bitcoin needs the restore steps for the method you chose, and the setup is easier to get wrong.",
    ],
    suitable:
      "People who already use a hardware wallet and are willing to follow a slightly longer method, including a practice restore before it matters.",
    setup: {
      intro:
        "In a basic threshold setup, for example 2 of 3 Shamir shares or a simple Liana-style arrangement, the wallet creates multiple shares. You need a minimum number of those shares, for example any 2 of 3, to recover the Bitcoin. No single share is enough on its own.",
      steps: [
        "Use a reputable hardware wallet that supports Shamir shares or a simple threshold setup.",
        "Generate the shares on the device. The device creates them. You do not invent the words yourself.",
        "Write or stamp each share onto its own metal plate.",
        "Store the plates in different secure locations so that no single person or place holds enough shares to recover the Bitcoin.",
        "Test the recovery process with a small amount before moving larger holdings.",
        "The letter should explain that multiple shares are required, where each share is stored, and that the shares must never be kept together.",
      ],
      closing:
        "This approach adds protection against a single lost or stolen backup, but it is more complex to set up and recover than a simple metal seed.",
    },
  },
];

const headingClass = "mt-6 text-sm font-semibold uppercase tracking-wide text-[#f7931a]";
const listClass = "mt-3 list-disc space-y-2 pl-5 leading-7 text-zinc-300";

export default function ApproachOptions() {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="mt-10 flex flex-col gap-4">
      {approaches.map((approach) => {
        const Icon = approach.icon;
        const open = selected === approach.id;
        const panelId = `${approach.id}-details`;
        return (
          <article
            key={approach.id}
            className={`rounded-2xl border ${
              open ? "border-[#f7931a] bg-[#2a2116]" : "border-zinc-700 bg-zinc-900"
            }`}
          >
            <h2>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setSelected(open ? null : approach.id)}
                className="flex w-full items-start gap-3 px-4 py-4 text-left sm:px-5"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-zinc-950 text-[#f7931a]">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-semibold text-zinc-100">{approach.title}</span>
                  <span className="mt-2 block text-sm leading-6 text-zinc-300">{approach.summary}</span>
                  <span className="mt-3 block text-sm font-medium text-[#f7931a]">
                    {open ? "Hide details" : "Show details"}
                  </span>
                </span>
              </button>
            </h2>
            {open ? (
              <div id={panelId} className="px-4 pb-5 sm:px-5 sm:pl-[4.25rem]">
                <p className="leading-7 text-zinc-300">{approach.description}</p>
                <h3 className={headingClass}>Pros</h3>
                <ul className={listClass}>
                  {approach.pros.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <h3 className={headingClass}>Cons</h3>
                <ul className={listClass}>
                  {approach.cons.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <h3 className={headingClass}>Who it suits</h3>
                <p className="mt-3 leading-7 text-zinc-300">{approach.suitable}</p>
                {approach.plate ? (
                  <>
                    <h3 className={headingClass}>Why a metal plate</h3>
                    <p className="mt-3 leading-7 text-zinc-300">{approach.plate}</p>
                  </>
                ) : null}
                {approach.note ? (
                  <>
                    <h3 className={headingClass}>Why a strong passphrase helps</h3>
                    <p className="mt-3 leading-7 text-zinc-300">{approach.note.intro}</p>
                    <ul className={listClass}>
                      {approach.note.examples.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <p className="mt-3 leading-7 text-zinc-300">{approach.note.closing}</p>
                    <h3 className={headingClass}>Where to store the passphrase</h3>
                    <p className="mt-3 leading-7 text-zinc-300">{approach.note.storage.lead}</p>
                    <ul className={listClass}>
                      {approach.note.storage.options.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <p className="mt-3 leading-7 text-zinc-300">{approach.note.storage.closing}</p>
                  </>
                ) : null}
                {approach.setup ? (
                  <>
                    <h3 className={headingClass}>How a basic threshold setup works</h3>
                    <p className="mt-3 leading-7 text-zinc-300">{approach.setup.intro}</p>
                    <p className="mt-4 leading-7 text-zinc-300">Typical secure steps:</p>
                    <ol className="mt-3 list-decimal space-y-2 pl-5 leading-7 text-zinc-300">
                      {approach.setup.steps.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ol>
                    <p className="mt-3 leading-7 text-zinc-300">{approach.setup.closing}</p>
                  </>
                ) : null}
              </div>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}
