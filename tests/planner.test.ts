import { readFileSync } from "node:fs";
import path from "node:path";
import { inflateRawSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { buildLetterDocx } from "@/lib/buildLetterDoc";
import { applyJurisdiction } from "@/lib/jurisdictions";
import { DEFAULT_CHOICES, RECIPIENTS } from "@/lib/letterChoices";
import { buildLetter, paragraphText, partsText } from "@/lib/letterTemplate";
import { recommendPath, setupPreferenceOptions } from "@/lib/pathLogic";
import { buildReviewReminderIcs } from "@/lib/ics";
import { answerCurrentStep, type PlannerSession } from "@/lib/plannerSession";
import { buildSteps } from "@/lib/plannerSteps";
import { getRecommendationReasons } from "@/lib/reasons";
import { substituteWallet, WALLET_OPTIONS } from "@/lib/wallets";

const letter = readFileSync(path.join(process.cwd(), "templates/uk/path1.md"), "utf8");

describe("recommendPath", () => {
  it("keeps a small, simple, non-technical case on the simple path", () => {
    expect(
      recommendPath({
        holdings: "Under 0.1 BTC",
        comfort: "Not technical at all",
        setupPreference: "Keep it as simple as possible",
        hardwareWallet: "I don't use one yet",
      }),
    ).toBe("path1");
  });

  it("uses the simple path for a small holding, one person, and the simplest setup", () => {
    expect(
      recommendPath({
        holdings: "0.1 – 1 BTC",
        setupPreference: "Keep it as simple as possible",
        othersInvolved: "No, just one person",
        hardwareWallet: "Trezor",
        comfort: "Comfortable with apps and computers",
      }),
    ).toBe("path1");
  });

  it("never overrides keep it as simple as possible", () => {
    expect(
      recommendPath({
        holdings: "More than 5 BTC",
        setupPreference: "Keep it as simple as possible",
        othersInvolved: "Yes, a second person",
        hardwareWallet: "BitBox02",
        comfort: "Comfortable with apps and computers",
      }),
    ).toBe("path1");
  });

  it("uses the passphrase path when they want a stronger setup and a second person", () => {
    expect(
      recommendPath({
        holdings: "0.1 – 1 BTC",
        setupPreference: "Open to a slightly stronger setup (adds a passphrase)",
        othersInvolved: "Yes, a second person",
        hardwareWallet: "I don't use one yet",
      }),
    ).toBe("path2");
  });

  it("only offers Shamir when the wallet is Trezor", () => {
    expect(setupPreferenceOptions("Trezor")).toContain("Open to a Shamir backup (Trezor)");
    expect(setupPreferenceOptions("Ledger")).toContain("Open to a slightly stronger setup (adds a passphrase)");
    expect(setupPreferenceOptions("Ledger")).not.toContain("Open to a Shamir backup (Trezor)");
  });

  it("suggests Shamir only for Trezor with a capable heir", () => {
    const shared = {
      holdings: "1 – 5 BTC",
      setupPreference: "Open to a Shamir backup (Trezor)",
      comfort: "Comfortable with apps and computers",
    };
    expect(recommendPath({ ...shared, hardwareWallet: "Trezor" })).toBe("path3");
    expect(recommendPath({ ...shared, hardwareWallet: "Ledger" })).not.toBe("path3");
    expect(recommendPath({ ...shared, hardwareWallet: "BitBox02" })).not.toBe("path3");
    expect(recommendPath({ ...shared, hardwareWallet: "I don't use one yet" })).not.toBe("path3");
    expect(
      recommendPath({
        ...shared,
        hardwareWallet: "Trezor",
        comfort: "Not technical at all",
        othersInvolved: "Yes, a second person",
      }),
    ).toBe("path2");
    expect(
      recommendPath({
        ...shared,
        hardwareWallet: "Ledger",
        othersInvolved: "No, just one person",
      }),
    ).toBe("path1");
  });
});

describe("letter wording", () => {
  it("inserts the chosen wallet without treating brands as interchangeable", () => {
    expect(substituteWallet("Use a Trezor (Safe 3 or Safe 5) or a BitBox02.", "Ledger")).toContain("Ledger");
    expect(substituteWallet("Use a Trezor (Safe 3 or Safe 5) or a BitBox02.", "Ledger")).not.toContain("http");
    expect(substituteWallet(letter, "I don't use one yet")).not.toContain("examples, not requirements");
    expect(substituteWallet(letter, "Trezor")).not.toContain("examples, not requirements");
    expect(substituteWallet("Use a Trezor (Safe 3 or Safe 5) or a BitBox02.", "Other")).toContain("same make");
  });

  it("keeps England & Wales will wording and marks the other UK jurisdictions", () => {
    expect(applyJurisdiction(letter, "england-wales")).toContain("In England and Wales");
    expect(applyJurisdiction(letter, "scotland")).toContain("confirmation from the sheriff court");
    expect(applyJurisdiction(letter, "scotland")).not.toContain("[TODO: jurisdiction-specific will wording to be supplied]");
    expect(applyJurisdiction(letter, "scotland")).toContain("Will and estate rules differ in Scotland");
    expect(applyJurisdiction(letter, "northern-ireland")).toContain("grant of probate from the Probate Office");
    expect(applyJurisdiction(letter, "northern-ireland")).not.toContain("[TODO: jurisdiction-specific will wording to be supplied]");
    expect(applyJurisdiction(letter, "scotland")).not.toContain("probate registry");
  });

  it("builds the letter from choices and leaves sensitive details as handwrite lines", () => {
    const context = { jurisdiction: "england-wales" as const, checklist: "- Check the plate." };
    for (const recipient of RECIPIENTS) {
      const document = buildLetter(letter, { ...DEFAULT_CHOICES, recipient: recipient.id, wallet: "Coldcard" }, context);
      expect(paragraphText(document)).toContain(`This letter is for ${recipient.phrase}.`);
    }
    const coldcard = buildLetter(
      letter,
      { ...DEFAULT_CHOICES, wallet: "Coldcard" },
      { ...context, checklist: "- The hardware wallet was bought directly from the manufacturer." },
    );
    expect(coldcard.checklist).toContain("coldcard.com");
    expect(coldcard.checklist.match(/coldcard\.com/g)?.length).toBe(1);
    expect(paragraphText(coldcard)).toContain("Coldcard");
    expect(paragraphText(coldcard)).not.toContain("https://coldcard.com");
    const bank = buildLetter(letter, { ...DEFAULT_CHOICES, letterKeep: "bank" }, context);
    expect(paragraphText(bank)).toContain("You plan to keep the sealed letter in a bank safe deposit box.");
    const wife = buildLetter(letter, { ...DEFAULT_CHOICES, recipient: "wife", wallet: "Trezor" }, context);
    const letterText = wife.sections
      .filter((section) => section.part === "letter")
      .flatMap((section) => section.nodes)
      .filter((node) => node.type === "p" || node.type === "ul")
      .map((node) =>
        node.type === "p" ? partsText(node.parts) : node.type === "ul" ? node.items.map((item) => partsText(item)).join(" ") : "",
      )
      .join("\n");
    const notesText = wife.sections
      .filter((section) => section.part === "notes")
      .flatMap((section) => section.nodes)
      .filter((node) => node.type === "p" || node.type === "ul")
      .map((node) =>
        node.type === "p" ? partsText(node.parts) : node.type === "ul" ? node.items.map((item) => partsText(item)).join(" ") : "",
      )
      .join("\n");
    expect(letterText).toContain("my wife");
    expect(letterText).not.toContain("your executor");
    expect(notesText).not.toMatch(/my (wife|husband|partner|son|daughter)/);
    expect(notesText).toContain("your wife");
    const detailed = buildLetter(letter, { ...DEFAULT_CHOICES, tone: "detailed" }, context);
    const plain = buildLetter(letter, { ...DEFAULT_CHOICES, tone: "plain" }, context);
    expect(paragraphText(detailed)).toContain("second new hardware wallet");
    expect(paragraphText(plain)).toContain("second new hardware wallet");
    expect(paragraphText(plain)).toContain("Write down the new seed and keep it safe");
    expect(coldcard.sections.some((section) => section.id === "handwrite")).toBe(false);
    expect(paragraphText(coldcard)).toContain("The metal plate is stored here:");
    expect(paragraphText(coldcard)).not.toContain("[Your full name]");
    const body = paragraphText(coldcard);
    expect(body).not.toContain("written by hand");
    expect(body).not.toContain("named by hand");
    expect(body).not.toContain("described in this letter");
    expect(body).toContain("The wallet is a Coldcard.");
    const name = coldcard.sections
      .flatMap((section) => section.nodes)
      .filter((node) => node.type === "p")
      .flatMap((node) => (node.type === "p" ? node.parts : []))
      .find((part) => part.type === "blank" && part.label === "your full name");
    expect(name).toBeTruthy();
    expect(paragraphText(coldcard)).not.toContain("Alex Morgan");
    const blank = buildLetter(letter, { ...DEFAULT_CHOICES, recipient: "wife", wallet: "Ledger", letterKeep: "bank" }, { ...context, blank: true });
    expect(paragraphText(blank)).toContain("the person I trust");
    expect(paragraphText(blank)).not.toContain("my wife");
    expect(paragraphText(blank)).toContain("The wallet is a Ledger.");
    expect(paragraphText(blank)).not.toContain("https://");
    expect(paragraphText(blank)).not.toContain("The sealed letter is kept in a bank safe deposit box.");
    expect(paragraphText(coldcard)).toContain("The place is written here:");
    expect(paragraphText(coldcard)).not.toContain("Store the plate at");
  });

  it("puts passphrase blanks at the end of the sentence", () => {
    const path2 = readFileSync(path.join(process.cwd(), "templates/uk/path2.md"), "utf8");
    const document = buildLetter(path2, { ...DEFAULT_CHOICES, wallet: "BitBox02" }, {
      jurisdiction: "england-wales",
      checklist: "- The hardware wallet was bought directly from the manufacturer.",
    });
    const text = paragraphText(document);
    expect(text).toContain("The metal seed plate is stored here:");
    expect(text).toContain("The wallet is a BitBox02.");
    expect(text).toContain("Their name is written here:");
    expect(text).toContain("Ask the second person for the passphrase");
    expect(text).not.toContain("The seed plate is at");
    expect(text).not.toContain("stored at");
    expect(document.checklist).toContain("bitbox.swiss");
  });
});

function wordText(xml: string): string {
  return xml
    .replace(/<[^>]+>/g, "")
    .replaceAll("&apos;", "'")
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"');
}

function wordXml(buffer: Buffer): string {
  let offset = 0;
  while (offset + 30 < buffer.length && buffer.readUInt32LE(offset) === 0x04034b50) {
    const method = buffer.readUInt16LE(offset + 8);
    const compressed = buffer.readUInt32LE(offset + 18);
    const nameLength = buffer.readUInt16LE(offset + 26);
    const extraLength = buffer.readUInt16LE(offset + 28);
    const name = buffer.toString("utf8", offset + 30, offset + 30 + nameLength);
    const start = offset + 30 + nameLength + extraLength;
    const data = buffer.subarray(start, start + compressed);
    if (name === "word/document.xml") {
      return method === 0 ? data.toString("utf8") : inflateRawSync(data).toString("utf8");
    }
    offset = start + compressed;
  }
  return "";
}

describe("Word export", () => {
  it("draws blank lines and keeps the letter voice for both paths", async () => {
    const simple = buildLetter(letter, { ...DEFAULT_CHOICES, wallet: "Trezor", recipient: "wife" }, {
      jurisdiction: "england-wales",
      checklist: "- The hardware wallet was bought directly from the manufacturer.",
    });
    const simpleXml = wordXml(Buffer.from(await (await buildLetterDocx(simple)).arrayBuffer()));
    const simpleText = wordText(simpleXml);
    expect(simpleXml).toContain('w:val="dotted"');
    expect(simpleText).toContain("(write your full name)");
    expect(simpleText).toContain("The wallet is a Trezor.");
    expect(simpleText).toContain("Notes for you");
    expect(simpleText).toContain("The letter");
    expect(simpleText.toLowerCase()).not.toContain("written by hand");
    expect(simpleText.toLowerCase()).not.toContain("named by hand");
    expect(simpleText).not.toContain("described in this letter");
    expect(simpleText.toLowerCase()).not.toContain("second person");
    expect(simpleText).not.toContain("square brackets");

    const path2 = readFileSync(path.join(process.cwd(), "templates/uk/path2.md"), "utf8");
    const passphrase = buildLetter(path2, { ...DEFAULT_CHOICES, wallet: "Ledger" }, {
      jurisdiction: "england-wales",
      checklist: "- The hardware wallet was bought directly from the manufacturer.",
    });
    const passphraseXml = wordXml(Buffer.from(await (await buildLetterDocx(passphrase)).arrayBuffer()));
    const passphraseText = wordText(passphraseXml);
    expect(passphraseXml).toContain('w:val="dotted"');
    expect(passphraseText).toContain("The wallet is a Ledger.");
    expect(passphraseText).toContain("(write the second person's name)");
    expect(passphraseText).toContain("Their name is written here:");
    expect(passphraseText.toLowerCase()).not.toContain("written by hand");
    expect(passphraseText).not.toContain("https://");
  });
});

describe("recommendation reasons and reminder", () => {
  it("explains the recommendation from the answers", () => {
    const reasons = getRecommendationReasons({
      othersInvolved: "No, just one person",
      comfort: "Not technical at all",
      metalBackup: "Yes, already have one",
      holdings: "Under 0.1 BTC",
    });
    expect(reasons).toContain("You've chosen one trusted person.");
    expect(reasons).toContain("You already use a metal backup.");
    expect(reasons.length).toBeGreaterThanOrEqual(2);
    expect(reasons.length).toBeLessThanOrEqual(4);
    expect(reasons).not.toContain("The letter follows the choices you made in the planner.");
  });

  it("does not invent a reason when the answers are missing", () => {
    expect(getRecommendationReasons({})).toEqual([]);
  });

  it("names each chosen wallet without treating brands as interchangeable", () => {
    const sample = "Use a Trezor (Safe 3 or Safe 5) or a BitBox02. Support (Trezor or BitBox).";
    for (const wallet of WALLET_OPTIONS) {
      const text = substituteWallet(sample, wallet.label);
      expect(text).not.toContain("examples, not requirements");
      if (wallet.label === "Other") {
        expect(text).toContain("same make");
        expect(text).not.toContain("http");
      } else if (wallet.label !== "I don't use one yet") {
        expect(text).toContain(wallet.label);
        expect(text).not.toContain("http");
      }
    }
  });

  it("keeps a one-person plan off the second-person letter", () => {
    const answers = {
      holdings: "0.1 – 1 BTC",
      setupPreference: "Keep it as simple as possible",
      othersInvolved: "No, just one person",
      hardwareWallet: "Trezor",
    };
    expect(recommendPath(answers)).toBe("path1");
    const document = buildLetter(letter, { ...DEFAULT_CHOICES, wallet: "Trezor", recipient: "partner" }, {
      jurisdiction: "england-wales",
      checklist: "- Tell the one person where the letter is.",
    });
    const text = `${paragraphText(document)}\n${document.checklist}`;
    expect(text.toLowerCase()).not.toContain("second person");
  });

  it("answers all planner steps and keeps those answers for the result", () => {
    const values = [
      "Yes",
      "Yes",
      "Yes",
      "england-wales",
      "0.1 – 1 BTC",
      "Trezor",
      "12 or 24 words",
      "Spouse / partner",
      "Can follow clear written instructions",
      "Yes",
      "Prefer to keep everything sealed until death",
      "Keep it as simple as possible",
      "Yes, already have one",
      "No, just one person",
    ];
    let session: PlannerSession = { step: 0, answers: {}, finished: false };
    for (const value of values) {
      const step = buildSteps((session.answers.country as "england-wales" | undefined) ?? null)[session.step];
      expect(step?.id).toBeTruthy();
      const result = answerCurrentStep(session, value);
      expect(result.blocked).toBeNull();
      session = result.session;
    }
    expect(values).toHaveLength(14);
    expect(session.finished).toBe(true);
    expect(session.step).toBe(13);
    expect(session.answers.hardwareWallet).toBe("Trezor");
    expect(session.answers.othersInvolved).toBe("No, just one person");
    expect(session.answers.holdings).toBe("0.1 – 1 BTC");
    expect(recommendPath(session.answers)).toBe("path1");
    const reasons = getRecommendationReasons(session.answers);
    expect(reasons.length).toBeGreaterThanOrEqual(2);
    expect(reasons).toContain("You've chosen one trusted person.");
    expect(reasons).toContain("You asked to keep the setup as simple as possible.");
    expect(reasons).not.toContain("The letter follows the choices you made in the planner.");
    const template = readFileSync(path.join(process.cwd(), "templates/uk/path1.md"), "utf8");
    expect(template.startsWith("# Simple Metal Seed")).toBe(true);
  });

  it("builds a yearly calendar file with CRLF lines", () => {
    const ics = buildReviewReminderIcs(new Date("2026-11-21T12:00:00Z"));
    expect(ics).toContain("\r\n");
    expect(ics).toContain("UID:");
    expect(ics).toContain("DTSTAMP:");
    expect(ics).toContain("RRULE:FREQ=YEARLY");
    expect(ics).not.toContain("Alex");
  });
});
