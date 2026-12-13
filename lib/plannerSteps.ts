import { JURISDICTIONS, jurisdictionById, type Jurisdiction } from "@/lib/jurisdictions";
import {
  OPEN_TO_SHAMIR,
  OPEN_TO_STRONGER,
  setupPreferenceOptions,
  type Answers,
} from "@/lib/pathLogic";
import { ASSET_NAME } from "@/lib/site";
import { WALLET_OPTIONS } from "@/lib/wallets";

export type PlannerStep = {
  id: string;
  prompt: string;
  options: { value: string; label: string }[];
  help?: string;
};

const HOLDINGS_HELP =
  "This only helps us suggest how simple or robust your setup should be. Nothing is stored or sent.";

export function buildSteps(jurisdiction: Jurisdiction | null, answers: Answers = {}): PlannerStep[] {
  const place = jurisdiction ? jurisdictionById(jurisdiction) : jurisdictionById("england-wales");
  return [
    {
      id: "selfCustody",
      prompt: `Do you currently hold ${ASSET_NAME} in self-custody (for example a hardware wallet, or a seed phrase you control)?`,
      options: yesNo,
    },
    {
      id: "someoneToRecover",
      prompt: `Is there a specific person, or people, you would want to be able to recover the ${ASSET_NAME} if something happened to you?`,
      options: yesNo,
    },
    {
      id: "writtenInstructions",
      prompt: "Would you be comfortable leaving clear written instructions for that person?",
      options: yesNo,
    },
    {
      id: "country",
      prompt: "Where are you based?",
      options: JURISDICTIONS.map((item) => ({ value: item.id, label: item.label })),
    },
    {
      id: "holdings",
      prompt: `Roughly how much ${ASSET_NAME} do you currently hold?`,
      help: HOLDINGS_HELP,
      options: [
        "Under 0.1 BTC",
        "0.1 – 1 BTC",
        "1 – 5 BTC",
        "More than 5 BTC",
      ].map(option),
    },
    {
      id: "hardwareWallet",
      prompt: "Which hardware wallet do you use?",
      help:
        "Coldcard devices had a firmware issue that weakened seed generation for some units. If you already use a Coldcard, check Coinkite’s official guidance on whether you need to create a new seed and move your funds. For new purchases, many people currently prefer other options such as Trezor Safe models or BitBox02.",
      options: WALLET_OPTIONS.map((item) => option(item.label)),
    },
    {
      id: "backupWords",
      prompt: "How many words is your backup?",
      help: "This only decides which device your family can restore on. Nothing is stored or sent.",
      options: [
        "12 or 24 words",
        "20 words (one card)",
        "Several 20-word cards (shares)",
        "Not sure",
      ].map(option),
    },
    {
      id: "heir",
      prompt: `Who is the main person you want to be able to recover the ${ASSET_NAME}?`,
      options: [
        "Spouse / partner",
        "Adult child",
        "Other trusted family member",
        `${place.professionalTitle} / professional executor`,
      ].map(option),
    },
    {
      id: "comfort",
      prompt: "How comfortable is that person with technology?",
      options: [
        "Not technical at all",
        "Can follow clear written instructions",
        "Comfortable with apps and computers",
      ].map(option),
    },
    {
      id: "will",
      prompt: `Do you already have a will in ${place.place}?`,
      options: ["Yes", "No", "In progress"].map(option),
    },
    {
      id: "locationWhileAlive",
      prompt:
        "Are you happy for one trusted person to know the general location of your backup while you are alive?",
      options: ["Yes", "Prefer to keep everything sealed until death"].map(option),
    },
    {
      id: "setupPreference",
      prompt:
        "Would you prefer the absolute simplest setup, or are you open to a slightly stronger method if the instructions stay clear?",
      options: setupPreferenceOptions(answers.hardwareWallet).map(option),
    },
    {
      id: "metalBackup",
      prompt: "Do you already use (or are willing to use) a metal seed backup?",
      options: ["Yes, already have one", "Willing to get one", "Prefer paper for now"].map(option),
    },
    {
      id: "othersInvolved",
      prompt: `Is there anyone else (second heir or ${place.professional}) you would like involved?`,
      options: [
        "No, just one person",
        "Yes, a second person",
        `Yes, include my ${place.professional}`,
      ].map(option),
    },
  ];
}

const yesNo = ["Yes", "No"].map(option);

function option(value: string) {
  return { value, label: value };
}

export const PLANNER_STEP_COUNT = buildSteps(null).length;

export function minutesLeft(stepIndex: number): string {
  const remaining = Math.max(PLANNER_STEP_COUNT - stepIndex, 0);
  if (remaining <= 2) return "Less than a minute left";
  const minutes = Math.max(1, Math.round((remaining * 23) / 60));
  return `About ${minutes} minute${minutes === 1 ? "" : "s"} left`;
}

export function allowedAnswers(): Record<string, Set<string>> {
  const sets: Record<string, Set<string>> = {};
  for (const jurisdiction of ["england-wales", "scotland", "northern-ireland", "us"] as Jurisdiction[]) {
    for (const wallet of ["Trezor", "Ledger", undefined] as const) {
      for (const step of buildSteps(jurisdiction, wallet ? { hardwareWallet: wallet } : {})) {
        sets[step.id] ??= new Set();
        for (const item of step.options) sets[step.id].add(item.value);
      }
    }
  }
  sets.setupPreference?.add(OPEN_TO_SHAMIR);
  sets.setupPreference?.add(OPEN_TO_STRONGER);
  return sets;
}
