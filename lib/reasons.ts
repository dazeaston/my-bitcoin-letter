import type { Answers } from "@/lib/pathLogic";
import { usesHardwareWallet } from "@/lib/wallets";

export function getRecommendationReasons(answers: Answers): string[] {
  const reasons: string[] = [];

  if (answers.othersInvolved === "No, just one person") {
    reasons.push("You've chosen one trusted person.");
  } else if (answers.othersInvolved === "Yes, a second person") {
    reasons.push("You want a second person involved.");
  } else if (answers.othersInvolved?.startsWith("Yes, include")) {
    reasons.push("You want your solicitor or lawyer involved.");
  }

  if (answers.comfort === "Not technical at all") {
    reasons.push("They're not very technical, so the steps are kept simple.");
  } else if (answers.comfort === "Can follow clear written instructions") {
    reasons.push("They can follow clear written instructions.");
  }

  if (answers.metalBackup === "Yes, already have one") {
    reasons.push("You already use a metal backup.");
  } else if (answers.metalBackup === "Willing to get one") {
    reasons.push("You're willing to use a metal backup.");
  }

  if (answers.setupPreference === "Keep it as simple as possible") {
    reasons.push("You asked to keep the setup as simple as possible.");
  }

  if (
    answers.setupPreference === "Open to a basic threshold setup (Shamir or Liana-style)" &&
    usesHardwareWallet(answers.hardwareWallet)
  ) {
    reasons.push("You're open to a threshold setup and already use a hardware wallet.");
  }

  if (answers.holdings === "Under 0.1 BTC" || answers.holdings === "0.1 – 1 BTC") {
    reasons.push("The amount is under 1 BTC.");
  } else if (answers.holdings === "1 – 5 BTC" || answers.holdings === "More than 5 BTC") {
    reasons.push("The amount is 1 BTC or more, so a stronger setup is worth considering.");
  }

  return reasons.slice(0, 4);
}
