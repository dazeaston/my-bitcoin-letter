import type { Metadata } from "next";
import fs from "node:fs";
import path from "node:path";
import PlannerFlow from "@/components/PlannerFlow";
import { applyJurisdiction, type Jurisdiction } from "@/lib/jurisdictions";
import type { PathId } from "@/lib/pathLogic";
export const metadata: Metadata = {
  title: "Create your letter",
  description: "Answer a few questions and personalise a Bitcoin letter of instruction on this device.",
  alternates: { canonical: "/planner" },
};

const jurisdictions: Jurisdiction[] = ["england-wales", "scotland", "northern-ireland", "us"];
const paths: PathId[] = ["path1", "path2", "path3"];

function readChecklist(): string {
  return fs.readFileSync(path.join(process.cwd(), "templates", "checklist.md"), "utf8");
}

function readTemplates(): Record<Jurisdiction, Record<PathId, string>> {
  return Object.fromEntries(
    jurisdictions.map((jurisdiction) => {
      const folder = jurisdiction === "us" ? "us" : "uk";
      return [
        jurisdiction,
        Object.fromEntries(
          paths.map((pathId) => [
            pathId,
            applyJurisdiction(
              fs.readFileSync(
                path.join(process.cwd(), "templates", folder, `${pathId}.md`),
                "utf8",
              ),
              jurisdiction,
            ),
          ]),
        ),
      ];
    }),
  ) as Record<Jurisdiction, Record<PathId, string>>;
}

export default function PlannerPage() {
  const templates = readTemplates();

  return (
    <div className="min-h-full flex-1 bg-[#0c0c0c] p-8 text-zinc-100">
      <h1 className="text-2xl font-bold">
        <span className="mb-3 block h-1 w-12 rounded-full bg-[#f7931a]" />
        Bitcoin Inheritance Planner
      </h1>
      <p className="mt-2 text-zinc-300">
        A few short checks come first. If this letter fits, you choose where you are based and the planner follows.
      </p>
      <div className="mt-8">
        <PlannerFlow templates={templates} checklist={readChecklist()} />
      </div>
    </div>
  );
}
