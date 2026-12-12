import { usesHardwareWallet } from "@/lib/wallets";

export type PathId = "path1" | "path2" | "path3";

export type Answers = Record<string, string>;

const UNDER_ONE_BTC = new Set(["Under 0.1 BTC", "0.1 – 1 BTC"]);
const ONE_PLUS_BTC = new Set(["1 – 5 BTC", "More than 5 BTC"]);

const SIMPLEST = "Keep it as simple as possible";
const OPEN_TO_THRESHOLD =
  "Open to a basic threshold setup (Shamir or Liana-style)";

/**
 * Pick a recovery path from questionnaire answers.
 *
 * path3: open to a threshold setup AND already using a hardware wallet.
 * path2: a second person or a solicitor/lawyer, 1 BTC or more, or a threshold setup
 *        without a hardware wallet. Path3 is checked first, so a hardware wallet
 *        plus a threshold setup does not fall through to path2.
 * path1: they asked to keep it as simple as possible, or they hold under 1 BTC,
 *        and neither path3 nor path2 applied.
 * Otherwise path2.
 *
 * simple + one person + under 1 BTC → path1, whatever the heir's technical comfort.
 * open to a stronger setup + a second person, without a hardware wallet → path2.
 */
export function recommendPath(answers: Answers): PathId {
  const holdings = answers.holdings ?? "";
  const underOneBtc = UNDER_ONE_BTC.has(holdings);
  const onePlusBtc = ONE_PLUS_BTC.has(holdings);
  const nonTechnical = answers.comfort === "Not technical at all";
  const wantsSimplest = answers.setupPreference === SIMPLEST;
  const openToThreshold = answers.setupPreference === OPEN_TO_THRESHOLD;
  const hasHardwareWallet = usesHardwareWallet(answers.hardwareWallet);
  const wantsAnotherPerson =
    answers.othersInvolved === "Yes, a second person" ||
    answers.othersInvolved === "Yes, include my solicitor" ||
    answers.othersInvolved === "Yes, include my lawyer";

  if (openToThreshold && hasHardwareWallet) {
    return "path3";
  }

  if (underOneBtc && nonTechnical && wantsSimplest) {
    return "path1";
  }

  if (openToThreshold || onePlusBtc || wantsAnotherPerson) {
    return "path2";
  }

  if (wantsSimplest || underOneBtc) {
    return "path1";
  }

  return "path2";
}
