import type { RecipientId } from "@/lib/letterChoices";
import type { Answers } from "@/lib/pathLogic";
import type { Jurisdiction } from "@/lib/jurisdictions";
import { NO_HARDWARE_WALLET } from "@/lib/wallets";

export const BACKUP_12_24 = "12 or 24 words";
export const BACKUP_20 = "20 words (one card)";
export const BACKUP_SHARES = "Several 20-word cards (shares)";
export const BACKUP_UNSURE = "Not sure";

export function isSlip39Backup(backupWords: string | undefined): boolean {
  return backupWords === BACKUP_20 || backupWords === BACKUP_SHARES;
}

/** Extra notes for the owner, shown above the letter. */
export function ownerNotesFromAnswers(answers: Answers | undefined): string[] {
  if (!answers) return [];
  const notes: string[] = [];

  if (answers.hardwareWallet === NO_HARDWARE_WALLET) {
    notes.push(
      "Come back and make your letter after you've set up your wallet, so it matches your backup.",
    );
  }

  if (answers.backupWords === BACKUP_UNSURE) {
    notes.push(
      "Check how many words your backup has before you rely on this letter. It decides which device your family can use.",
    );
  }

  if (
    answers.setupPreference === "Keep it as simple as possible" &&
    (answers.holdings === "1 – 5 BTC" || answers.holdings === "More than 5 BTC")
  ) {
    notes.push("With a larger amount, you might consider adding a passphrase. See the options.");
  }

  if (answers.metalBackup === "Prefer paper for now") {
    notes.push("Paper can burn or fade. Consider a metal backup made for seed words.");
  }

  return notes;
}

export type LetterRuleContext = {
  recipient?: RecipientId | null;
  jurisdiction?: Jurisdiction;
};

/**
 * Apply planner-driven wording that must stay inside buildLetter so preview,
 * Word, PDF and print stay identical.
 */
export function applyPlannerLetterRules(
  markdown: string,
  answers: Answers | undefined,
  context: LetterRuleContext = {},
): string {
  let next = markdown;
  const backup = answers?.backupWords ?? "";
  const professional = context.jurisdiction === "us" ? "lawyer" : "solicitor";
  const Professional = context.jurisdiction === "us" ? "Lawyer" : "Solicitor";

  if (answers) {
    if (backup === BACKUP_12_24) {
      next = next.replaceAll(
        "My backup has [[blank:how many backup words]].",
        "My backup has ☐ 12 ☐ 24 words.",
      );
    } else if (backup === BACKUP_20) {
      next = next.replaceAll("My backup has [[blank:how many backup words]].", "My backup has 20 words.");
    } else if (backup === BACKUP_SHARES) {
      next = next.replaceAll(
        "My backup has [[blank:how many backup words]].",
        "My backup has several 20-word shares.",
      );
    }
  }

  if (isSlip39Backup(backup)) {
    next = next.replaceAll(
      "[[restore-device-instruction]]",
      "restore it on a **Trezor**. Other brands may not accept this backup",
    );
  } else if (answers?.hardwareWallet === NO_HARDWARE_WALLET) {
    next = next.replaceAll(
      "[[restore-device-instruction]]",
      "buy a new device of the **same make** as the one I set up, written here: [[blank:the make of hardware wallet I set up]]",
    );
  } else if (answers?.hardwareWallet && answers.hardwareWallet !== "Other") {
    next = next.replaceAll(
      "[[restore-device-instruction]]",
      `buy a new ${answers.hardwareWallet} only from the manufacturer's own website, not from a shop or an online marketplace`,
    );
  } else {
    next = next.replaceAll(
      "[[restore-device-instruction]]",
      "buy a new device of the same make, only from the manufacturer's own website, not from a shop or an online marketplace",
    );
  }

  if (!answers && !context.recipient && !context.jurisdiction) return next;

  if (answers?.metalBackup === "Prefer paper for now") {
    next = next
      .replaceAll("one metal copy of your recovery seed", "one paper copy of your recovery words")
      .replaceAll("stamped on a metal plate", "written on paper")
      .replaceAll("metal plate", "paper backup")
      .replaceAll("metal seed", "paper seed")
      .replaceAll("metal backup", "paper backup")
      .replaceAll("Metal plate", "Paper backup")
      .replaceAll("the plate", "the paper")
      .replaceAll("Stamp or engrave every seed word", "Write every seed word clearly")
      .replaceAll(
        "Buy or use a metal backup made for seed words, not ordinary paper.",
        "Write the words on good-quality paper or card, in pen, not pencil.",
      )
      .replaceAll(
        "Buy or use a paper backup made for seed words, not ordinary paper.",
        "Write the words on good-quality paper or card, in pen, not pencil.",
      );
  }

  if (
    answers?.othersInvolved === "Yes, include my solicitor" ||
    answers?.othersInvolved === "Yes, include my lawyer"
  ) {
    const solicitorLine = `My ${professional}, [[blank:${professional} name and firm]], knows this letter exists.`;
    if (!next.includes(`My ${professional}, [[blank:${professional} name and firm]]`)) {
      next = next.replace(
        "The PIN is not written in this document.",
        `The PIN is not written in this document. ${solicitorLine}`,
      );
      if (!next.includes(`My ${professional}, [[blank:${professional} name and firm]]`)) {
        next = next.replace(
          "This letter is stored here: [[blank:where this letter is kept]].",
          `This letter is stored here: [[blank:where this letter is kept]]. ${solicitorLine}`,
        );
      }
    }
  }

  if (context.recipient === "executor") {
    next = next
      .replaceAll(
        "**Speak to my executor before moving the Bitcoin.** It is part of my estate.",
        "**Make sure the Bitcoin is dealt with as part of my estate.**",
      )
      .replaceAll(
        "Stop and ask my executor or someone I trusted.",
        `Stop and ask someone I trusted, or a ${professional}.`,
      );
  }

  if (context.jurisdiction === "us") {
    next = next
      .replaceAll("solicitor", "lawyer")
      .replaceAll("Solicitor", "Lawyer")
      .replaceAll("solicitors", "lawyers");
  }

  // Guard against a doubled professional title if replacements ever stack.
  next = next
    .replaceAll("lawyer/lawyer", "lawyer")
    .replaceAll("solicitor/lawyer", professional)
    .replaceAll("lawyer/solicitor", professional);

  void Professional;
  return next;
}
