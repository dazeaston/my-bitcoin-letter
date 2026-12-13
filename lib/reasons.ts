import {
  OPEN_TO_SHAMIR,
  SIMPLEST,
  recommendPath,
  type Answers,
  type PathId,
} from "@/lib/pathLogic";

export function getRecommendationReasons(answers: Answers): string[] {
  const reasons: string[] = [];
  const path = recommendPath(answers);

  if (answers.othersInvolved === "No, just one person") {
    reasons.push("You've chosen one trusted person.");
  } else if (answers.othersInvolved === "Yes, a second person") {
    reasons.push("You want a second person involved.");
  } else if (answers.othersInvolved?.startsWith("Yes, include")) {
    reasons.push("You want your solicitor or lawyer involved.");
  }

  if (answers.comfort === "Not technical at all") {
    if (path !== "path3") {
      reasons.push("They're not very technical, so the steps are kept simple.");
    } else {
      reasons.push("They're not very technical.");
    }
  } else if (answers.comfort === "Can follow clear written instructions") {
    reasons.push("They can follow clear written instructions.");
  } else if (answers.comfort === "Comfortable with apps and computers") {
    reasons.push("They're comfortable with apps and computers.");
  }

  if (answers.metalBackup === "Yes, already have one") {
    reasons.push("You already use a metal backup.");
  } else if (answers.metalBackup === "Willing to get one") {
    reasons.push("You're willing to use a metal backup.");
  }

  if (answers.setupPreference === SIMPLEST) {
    reasons.push("You asked to keep the setup as simple as possible.");
  }

  if (answers.setupPreference === OPEN_TO_SHAMIR || answers.setupPreference?.includes("Shamir")) {
    if (path === "path3") {
      reasons.push("You're open to a Shamir backup and already use a Trezor.");
    } else if (answers.hardwareWallet === "Trezor") {
      reasons.push("You asked about Shamir; a simpler path fits better for this heir.");
    } else {
      reasons.push("You asked about Shamir; that feature is Trezor-only.");
    }
  }

  if (answers.setupPreference === "Open to a slightly stronger setup (adds a passphrase)") {
    reasons.push("You're open to a slightly stronger setup with a passphrase.");
  }

  if (answers.holdings === "Under 0.1 BTC" || answers.holdings === "0.1 – 1 BTC") {
    reasons.push("The amount is under 1 BTC.");
  } else if (answers.holdings === "1 – 5 BTC" || answers.holdings === "More than 5 BTC") {
    if (path !== "path1") {
      reasons.push("The amount is 1 BTC or more, so a stronger setup is worth considering.");
    } else {
      reasons.push("The amount is 1 BTC or more.");
    }
  }

  return reasons.filter(Boolean).slice(0, 4);
}

export function reasonsMatchPath(answers: Answers, path: PathId = recommendPath(answers)): boolean {
  const reasons = getRecommendationReasons(answers);
  if (path === "path3") {
    return !reasons.some((reason) => reason.includes("steps are kept simple"));
  }
  return true;
}
