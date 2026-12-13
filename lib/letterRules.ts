import type { Answers } from "@/lib/pathLogic";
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

/**
 * Apply planner-driven wording that must stay inside buildLetter so preview,
 * Word, PDF and print stay identical.
 */
export function applyPlannerLetterRules(markdown: string, answers: Answers | undefined): string {
  let next = markdown;
  const backup = answers?.backupWords ?? "";
  const backupBlank =
    backup === BACKUP_12_24
      ? "12 or 24"
      : backup === BACKUP_20
        ? "20"
        : backup === BACKUP_SHARES
          ? "several 20-word shares"
          : "____";

  if (answers) {
    next = next.replaceAll(
      "My backup has [[blank:how many backup words]].",
      backup === BACKUP_UNSURE || !backup
        ? "My backup has [[blank:how many backup words]]."
        : `My backup has ${backupBlank} words.`,
    );
  }

  if (isSlip39Backup(backup)) {
    next = next.replaceAll(
      "[[restore-device-instruction]]",
      "Restore it on a **Trezor**. Other brands may not accept this backup.",
    );
  } else if (answers?.hardwareWallet === NO_HARDWARE_WALLET) {
    next = next.replaceAll(
      "[[restore-device-instruction]]",
      "Buy a new device of the **same make** as the one I set up, written here: [[blank:the make of hardware wallet I set up]].",
    );
  } else if (answers?.hardwareWallet && answers.hardwareWallet !== "Other") {
    next = next.replaceAll(
      "[[restore-device-instruction]]",
      `Buy a new ${answers.hardwareWallet} only from the manufacturer's own website, not from a shop or an online marketplace.`,
    );
  } else {
    next = next.replaceAll(
      "[[restore-device-instruction]]",
      "Buy a new device of the same make, only from the manufacturer's own website, not from a shop or an online marketplace.",
    );
  }

  if (!answers) return next;

  if (answers.metalBackup === "Prefer paper for now") {
    next = next
      .replaceAll("stamped on a metal plate", "written on paper")
      .replaceAll("metal plate", "paper backup")
      .replaceAll("metal seed", "paper seed")
      .replaceAll("metal backup", "paper backup")
      .replaceAll("Metal plate", "Paper backup")
      .replaceAll("the plate", "the paper")
      .replaceAll("Stamp or engrave every seed word", "Write every seed word clearly")
      .replaceAll(
        "Buy or use a metal backup made for seed words, not ordinary paper.",
        "Write the words on paper for now. Keep them safe from fire and water.",
      );
  }

  if (
    answers.othersInvolved === "Yes, include my solicitor" ||
    answers.othersInvolved === "Yes, include my lawyer"
  ) {
    if (!next.includes("My solicitor, [[blank:solicitor name and firm]]")) {
      next = next.replace(
        "The PIN is not written in this document.",
        "The PIN is not written in this document. My solicitor, [[blank:solicitor name and firm]], knows this letter exists.",
      );
      if (!next.includes("My solicitor, [[blank:solicitor name and firm]]")) {
        next = next.replace(
          "This letter is stored here: [[blank:where this letter is kept]].",
          "This letter is stored here: [[blank:where this letter is kept]]. My solicitor, [[blank:solicitor name and firm]], knows this letter exists.",
        );
      }
    }
  }

  return next;
}
