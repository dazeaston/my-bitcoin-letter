import fs from "node:fs";
import path from "node:path";
import TrackedLink from "@/components/TrackedLink";
import { LetterView } from "@/components/LetterStudio";
import { DEFAULT_CHOICES } from "@/lib/letterChoices";
import { buildLetter } from "@/lib/letterTemplate";
import { primaryLinkClass } from "@/lib/ui";

export default function SampleLetter() {
  const template = fs.readFileSync(path.join(process.cwd(), "templates/uk/path1.md"), "utf8");
  const checklist = fs.readFileSync(path.join(process.cwd(), "templates/checklist.md"), "utf8");
  const letter = buildLetter(
    template,
    { ...DEFAULT_CHOICES, recipient: "wife", wallet: "Trezor", letterKeep: "solicitor", tone: "plain" },
    { jurisdiction: "england-wales", checklist },
  );

  return (
    <div className="relative overflow-hidden rounded-2xl bg-stone-100 text-stone-900 shadow-xl">
      <div className="max-h-80 overflow-hidden p-6 sm:max-h-96">
        <LetterView document={letter} />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-stone-100 to-transparent" />
      <div className="absolute inset-x-0 bottom-5 flex justify-center px-4">
        <TrackedLink location="preview" className={primaryLinkClass}>
          Create your own letter
        </TrackedLink>
      </div>
    </div>
  );
}
