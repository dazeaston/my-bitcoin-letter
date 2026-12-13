import { usesHardwareWallet } from "@/lib/wallets";

export type PathId = "path1" | "path2" | "path3";

export type Answers = Record<string, string>;

const UNDER_ONE_BTC = new Set(["Under 0.1 BTC", "0.1 – 1 BTC"]);
const ONE_PLUS_BTC = new Set(["1 – 5 BTC", "More than 5 BTC"]);

export const SIMPLEST = "Keep it as simple as possible";
export const OPEN_TO_SHAMIR = "Open to a Shamir backup (Trezor)";
export const OPEN_TO_STRONGER = "Open to a slightly stronger setup (adds a passphrase)";

/** Older planner wording; still recognised so saved sessions keep working. */
const LEGACY_OPEN_TO_THRESHOLD =
  "Open to a basic threshold setup (Shamir or Liana-style)";

function wantsShamir(answers: Answers): boolean {
  const preference = answers.setupPreference ?? "";
  return preference === OPEN_TO_SHAMIR || preference === LEGACY_OPEN_TO_THRESHOLD;
}

function wantsStrongerPassphrase(answers: Answers): boolean {
  return answers.setupPreference === OPEN_TO_STRONGER;
}

/**
 * Pick a recovery path from questionnaire answers.
 *
 * path1 wins whenever they asked to keep it as simple as possible.
 * path3: open to Shamir, already on Trezor, and the heir is at least able to follow instructions.
 * path2: a second person or solicitor/lawyer, 1 BTC or more, passphrase preference, or Shamir
 *        requested without a Trezor-ready setup.
 */
export function recommendPath(answers: Answers): PathId {
  const holdings = answers.holdings ?? "";
  const underOneBtc = UNDER_ONE_BTC.has(holdings);
  const onePlusBtc = ONE_PLUS_BTC.has(holdings);
  const nonTechnical = answers.comfort === "Not technical at all";
  const wantsSimplest = answers.setupPreference === SIMPLEST;
  const openToShamir = wantsShamir(answers);
  const openToStronger = wantsStrongerPassphrase(answers);
  const isTrezor = answers.hardwareWallet === "Trezor";
  const wantsAnotherPerson =
    answers.othersInvolved === "Yes, a second person" ||
    answers.othersInvolved === "Yes, include my solicitor" ||
    answers.othersInvolved === "Yes, include my lawyer";

  if (wantsSimplest) {
    return "path1";
  }

  if (openToShamir && isTrezor && !nonTechnical) {
    return "path3";
  }

  if (openToShamir) {
    return wantsAnotherPerson ? "path2" : "path1";
  }

  if (openToStronger) {
    return "path2";
  }

  if (onePlusBtc || wantsAnotherPerson) {
    return "path2";
  }

  if (underOneBtc) {
    return "path1";
  }

  return "path2";
}

/** Note shown when Shamir was requested but the letter is not the Shamir path. */
export function getShamirFallbackNote(answers: Answers, path: PathId): string | null {
  if (!wantsShamir(answers) || path === "path3") return null;
  const wallet = answers.hardwareWallet;
  if (wallet && wallet !== "Trezor" && usesHardwareWallet(wallet)) {
    return `Shamir backups are a Trezor feature. With a ${wallet}, a separate passphrase gives a similar split.`;
  }
  if (answers.comfort === "Not technical at all") {
    return "Shamir backups are a Trezor feature and need a comfortable heir. A simpler letter is a better fit.";
  }
  return "Shamir backups are a Trezor feature. A separate passphrase gives a similar split when a second person is involved.";
}

export function setupPreferenceOptions(hardwareWallet: string | undefined): string[] {
  if (hardwareWallet === "Trezor") {
    return [SIMPLEST, OPEN_TO_SHAMIR];
  }
  return [SIMPLEST, OPEN_TO_STRONGER];
}
