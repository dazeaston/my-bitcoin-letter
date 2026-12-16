import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildLetter,
  calloutCount,
  isShortBlank,
  letterTables,
  neverDoCalloutCount,
  paragraphText,
  partsText,
  splitParts,
} from "@/lib/letterTemplate";
import {
  DONT_RUSH_ITEM,
  NEVER_DO_HEADING,
  PASSPHRASE_IMPORTANT_BODY,
  PASSPHRASE_IMPORTANT_HEADING,
  WHO_TO_CALL_FIRST_CHECKLIST_ITEM,
  WHO_TO_CALL_FIRST_HEADING,
  neverDoItems,
  neverDoSecret,
  whoToCallFirstBody,
} from "@/lib/letterContent";
import { panelTopBelowHeader } from "@/lib/layout";
import { DEFAULT_CHOICES } from "@/lib/letterChoices";
import { recommendPath } from "@/lib/pathLogic";
import {
  initialLetterChoices,
  needsChildRecipientPick,
  recipientFromHeir,
} from "@/lib/initialLetterChoices";
import { reasonsMatchPath } from "@/lib/reasons";
import { buildLetterDocx } from "@/lib/buildLetterDoc";

function template(region: "uk" | "us", pathId: "path1" | "path2" | "path3") {
  return readFileSync(path.join(process.cwd(), "templates", region, `${pathId}.md`), "utf8");
}

function letterBody(region: "uk" | "us", pathId: "path1" | "path2" | "path3") {
  return paragraphText(
    buildLetter(template(region, pathId), { ...DEFAULT_CHOICES, wallet: "Trezor" }, {
      jurisdiction: region === "us" ? "us" : "england-wales",
      checklist: "- Check.",
    }),
  );
}

describe("passphrase path notes", () => {
  it("never puts a location in Note B", () => {
    for (const region of ["uk", "us"] as const) {
      const document = buildLetter(template(region, "path2"), { ...DEFAULT_CHOICES, wallet: "BitBox02" }, {
        jurisdiction: region === "us" ? "us" : "england-wales",
        checklist: "- Check.",
      });
      const body = paragraphText(document);
      expect(body).toContain("Note B (kept with the passphrase by the second person)");
      expect(body).toContain("It is useless on its own");
      expect(body).toContain("only in person");
      const noteB = body.slice(body.indexOf("Note B (kept with the passphrase by the second person)"));
      expect(noteB).not.toMatch(/stored (at|here)|seed plate|metal seed|sealed letter|where share|Location of/i);
      expect(noteB).not.toContain("where the metal backup is kept");
      expect(noteB).not.toContain("where this letter is kept");
      expect(noteB).not.toContain("where the passphrase note is kept");
    }
  });

  it("tells Note A who holds the passphrase without saying where they keep it", () => {
    const body = letterBody("uk", "path2");
    expect(body).toContain("Do not ask them where they keep it");
    expect(body).toContain(
      "Write two notes. The sealed letter (Note A) never contains the passphrase. The passphrase note (Note B) never says where the seed or this letter is kept.",
    );
    expect(body).toContain("it will open but look empty");
    expect(body).toContain("empty wallet appears without it");
  });

  it("never shows a copyable example passphrase on /approaches", () => {
    const source = readFileSync(
      path.join(process.cwd(), "components/ApproachOptions.tsx"),
      "utf8",
    );
    expect(source).not.toMatch(/correct horse battery staple/i);
    expect(source).toContain(
      "Use several random words, all lower case, separated by single spaces",
    );
    expect(source).toContain(
      "We don't recommend keeping it only in a password manager",
    );
  });
});

describe("Shamir path", () => {
  it("never mentions Liana and never gives share-holders a copy of the letter", () => {
    for (const region of ["uk", "us"] as const) {
      const body = letterBody(region, "path3");
      expect(body).not.toMatch(/Liana/i);
      expect(body).not.toContain("plus a copy of this letter");
      expect(body).toContain("Do not give a copy to any share-holder");
      expect(body).toContain("Buy a new Trezor directly from trezor.io");
      expect(body).toContain("Never type the shares into any website, app, email or message");
      expect(body).toContain("It is useless on its own");
      expect(body).toContain("Give each share-holder only their own short note");
      expect(body).toContain("This is share");
      expect(body).toContain("Cross out any rows you don't use");
    }
  });

  it("never puts a location in a share-holder note", () => {
    const body = letterBody("uk", "path3");
    const notesStart = body.indexOf("Share-holder notes");
    expect(notesStart).toBeGreaterThan(-1);
    const notes = body.slice(notesStart);
    expect(notes).not.toMatch(/stored (at|here)|sealed letter is|where share|Location of/i);
    expect(notes).not.toContain("where this letter is kept");
    expect(notes).toContain("give it only to");
    expect(notes).toContain("This is share");
  });

  it("adds If a share goes missing after Test your backup and tightens share wording", () => {
    for (const region of ["uk", "us"] as const) {
      const document = buildLetter(template(region, "path3"), { ...DEFAULT_CHOICES, wallet: "Trezor" }, {
        jurisdiction: region === "us" ? "us" : "england-wales",
        checklist: "- Check.",
        answers: { hardwareWallet: "Trezor", backupWords: "Several 20-word cards (shares)" },
      });
      const sectionTitles = document.sections.map((section) => section.title);
      const testIndex = sectionTitles.findIndex((title) => title.toLowerCase().includes("test your backup"));
      const missingIndex = sectionTitles.findIndex((title) => title.toLowerCase() === "if a share goes missing");
      const practiceIndex = sectionTitles.findIndex((title) =>
        title.toLowerCase().includes("practice run with your heir"),
      );
      expect(testIndex).toBeGreaterThanOrEqual(0);
      expect(missingIndex).toBe(testIndex + 1);
      expect(practiceIndex).toBe(missingIndex + 1);
      expect(sectionTitles.filter((title) => title.toLowerCase() === "if a share goes missing")).toHaveLength(1);
      expect(document.sections.find((section) => section.title.toLowerCase() === "if a share goes missing")?.part).toBe(
        "notes",
      );

      const body = paragraphText(document);
      expect(body).toContain("Creating new shares in Trezor Suite does not cancel the old ones");
      expect(body).toContain(
        "Check your backup without wiping anything. Either use Check backup in Trezor Suite, which asks for every share and confirms each one is correct, or restore using only the required number of shares on a second, spare Trezor and check the same balance appears. Never wipe your only device to test. Repeat the check whenever you create a new set of shares.",
      );
      expect(body).not.toContain("replace a share");
      expect(body).not.toContain("Move a small amount of Bitcoin into this setup");
      expect(body).toContain(
        "set up a new wallet with brand-new shares on a second Trezor bought from trezor.io",
      );
      expect(body).toContain("write a new letter with the new share-holders and destroy the old one");
      expect(body).not.toContain("new share holders");
      expect(body).toContain(
        "Choose how many shares to create and how many are needed to recover, and fill in the 'You need __ of __ shares' line in the letter.",
      );
      expect(body).toContain(
        "Tell your heir that Trezor's official recovery guide is on trezor.io, so they are not inventing a process.",
      );
      expect(body).not.toContain("Leave a pointer to the official recovery steps");
      expect(body).not.toContain("how many shares are required");
      expect(body).not.toContain("the recovery method");
      expect(body).toContain("Nobody can recreate a missing share, so ignore anyone who offers to");
      expect(body.split("If you lose it, or think someone else has seen it, tell me straight away").length - 1).toBe(3);

      const blankLabels = document.sections
        .flatMap((section) => section.nodes)
        .flatMap((node) => {
          if (node.type === "p") return node.parts;
          if (node.type === "ul") return node.items.flat();
          if (node.type === "callout") return [...(node.items ?? []).flat(), ...(node.paragraphs ?? []).flat()];
          if (node.type === "table") return node.rows.flat().flat();
          return [];
        })
        .filter((part) => part.type === "blank")
        .map((part) => (part.type === "blank" ? part.label : undefined));
      expect(blankLabels).not.toContain("how many shares are required");
      expect(blankLabels).not.toContain("the recovery method");
      expect(document.sections.flatMap((section) => section.nodes).every((node) => node.type !== "handwrite")).toBe(
        true,
      );
    }
  });

  it("requires Trezor restore wording for 20-word backups", () => {
    const document = buildLetter(template("uk", "path1"), { ...DEFAULT_CHOICES, wallet: "Trezor" }, {
      jurisdiction: "england-wales",
      checklist: "- Check.",
      answers: {
        hardwareWallet: "Trezor",
        backupWords: "20 words (one card)",
      },
    });
    const body = paragraphText(document);
    expect(body).toContain("restore it on a Trezor");
    expect(body).toContain("Other brands may not accept this backup");
    expect(body).toContain("My backup has 20 words");
    expect(body).toContain("I use a passphrase:");
    expect(body).not.toContain("**");
  });

  it("tells people without a wallet yet to match the make they set up", () => {
    const document = buildLetter(template("uk", "path1"), { ...DEFAULT_CHOICES, wallet: "I don't use one yet" }, {
      jurisdiction: "england-wales",
      checklist: "- Check.",
      answers: {
        hardwareWallet: "I don't use one yet",
        backupWords: "Not sure",
      },
    });
    const body = paragraphText(document);
    expect(body).toContain("same make");
    expect(body).toContain(
      "Come back and make your letter after you've set up your wallet, so it matches your backup.",
    );
    expect(body).toContain(
      "Check how many words your backup has before you rely on this letter. It decides which device your family can use.",
    );
  });

  it("never recommends Shamir for Ledger or a non-technical heir", () => {
    expect(
      recommendPath({
        holdings: "More than 5 BTC",
        setupPreference: "Open to a Shamir backup (Trezor)",
        hardwareWallet: "Ledger",
        comfort: "Can follow clear written instructions",
        othersInvolved: "Yes, include my solicitor",
      }),
    ).not.toBe("path3");
    expect(
      recommendPath({
        holdings: "More than 5 BTC",
        setupPreference: "Open to a Shamir backup (Trezor)",
        hardwareWallet: "Trezor",
        comfort: "Not technical at all",
        othersInvolved: "Yes, a second person",
      }),
    ).not.toBe("path3");
  });
});

describe("planner answers that shape the letter", () => {
  it("maps heir answers onto the right recipient defaults", () => {
    expect(recipientFromHeir("Spouse / partner")).toBe("partner");
    expect(recipientFromHeir("Adult child")).toBeNull();
    expect(recipientFromHeir("Other trusted family member")).toBe("another");
    expect(recipientFromHeir("Lawyer / Solicitor / professional executor")).toBe("executor");
    expect(recipientFromHeir("Solicitor / professional executor")).toBe("executor");
    const adult = initialLetterChoices({ heir: "Adult child" }, "Trezor");
    expect(needsChildRecipientPick({ heir: "Adult child" }, adult.recipient)).toBe(true);
    expect(needsChildRecipientPick({ heir: "Adult child" }, "son")).toBe(false);
  });

  it("uses paper wording when they prefer paper for now", () => {
    const document = buildLetter(template("uk", "path1"), { ...DEFAULT_CHOICES, wallet: "Trezor" }, {
      jurisdiction: "england-wales",
      checklist: "- Check.",
      answers: {
        metalBackup: "Prefer paper for now",
        hardwareWallet: "Trezor",
        backupWords: "12 or 24 words",
      },
    });
    const body = paragraphText(document);
    expect(body).toContain("written on paper");
    expect(body).toContain("one paper copy of your recovery words");
    expect(body).toContain("Write the words on good-quality paper or card, in pen, not pencil");
    expect(body).not.toContain("stamped on a metal plate");
    expect(body).not.toContain("Buy or use a paper backup made for seed words");
    expect(body).toContain("Paper can burn or fade");
  });

  it("reflects include my solicitor in the letter and who-knows default", () => {
    const choices = initialLetterChoices(
      { heir: "Spouse / partner", othersInvolved: "Yes, include my solicitor" },
      "Ledger",
    );
    expect(choices.whoKnows).toBe("solicitor");
    const document = buildLetter(template("uk", "path1"), choices, {
      jurisdiction: "england-wales",
      checklist: "- Check.",
      answers: { othersInvolved: "Yes, include my solicitor", hardwareWallet: "Ledger", backupWords: "12 or 24 words" },
    });
    expect(paragraphText(document)).toContain("My solicitor,");
    expect(paragraphText(document)).toContain("knows this letter exists");
  });

  it("keeps Why this fits bullets honest for Shamir", () => {
    const answers = {
      holdings: "1 – 5 BTC",
      setupPreference: "Open to a Shamir backup (Trezor)",
      hardwareWallet: "Trezor",
      comfort: "Not technical at all",
      othersInvolved: "Yes, a second person",
    };
    expect(recommendPath(answers)).not.toBe("path3");
    expect(reasonsMatchPath({ ...answers, comfort: "Comfortable with apps and computers" })).toBe(true);
  });
});

describe("heir instructions and backup tests", () => {
  it("includes default restore guidance for a non-technical heir", () => {
    const body = letterBody("uk", "path1");
    expect(body).toContain("Install the manufacturer's official app");
    expect(body).toContain("If the balance shows zero");
    expect(body).toContain("Speak to my executor before moving the Bitcoin");
    expect(body).toContain("Write down the new seed and keep it safe");
    expect(body).toContain("reset the old device to factory settings");
    expect(body.indexOf("move the Bitcoin to a second new hardware wallet")).toBeLessThan(
      body.indexOf("reset the old device to factory settings"),
    );
    expect(body).not.toContain("drilling through");
    expect(body).toContain("Your family will not need your PIN");
    expect(body).not.toContain("**");
    expect(body).not.toContain("Confirm you can send a small amount back");
  });

  it("never leaves markdown bold markers in letter output", () => {
    for (const region of ["uk", "us"] as const) {
      for (const pathId of ["path1", "path2", "path3"] as const) {
        const body = letterBody(region, pathId);
        expect(body).not.toContain("**");
        expect(body).toMatch(/Check backup|second, spare device|zero|Trezor|same make|factory settings/);
      }
    }
  });

  it("uses executor-specific wording when the letter is for the executor", () => {
    const document = buildLetter(template("uk", "path1"), { ...DEFAULT_CHOICES, recipient: "executor", wallet: "Trezor" }, {
      jurisdiction: "england-wales",
      checklist: "- Check.",
      answers: { hardwareWallet: "Trezor", backupWords: "12 or 24 words" },
    });
    const body = paragraphText(document);
    expect(body).toContain("Make sure the Bitcoin is dealt with as part of my estate");
    expect(body).not.toContain("Speak to my executor before moving the Bitcoin");
    expect(body).toContain("Stop and ask someone I trusted, or a solicitor");
    expect(body).not.toContain("solicitor/lawyer");
    expect(body).not.toContain("lawyer/lawyer");
    expect(body).toContain("My backup has ☐ 12 ☐ 24 words");
    expect(body).toMatch(/After my death, buy /);
  });

  it("uses lawyer wording for US letters and notes", () => {
    const document = buildLetter(
      template("us", "path1"),
      { ...DEFAULT_CHOICES, wallet: "Trezor", whoKnows: "solicitor", recipient: "executor" },
      {
        jurisdiction: "us",
        checklist: "- Check.",
        answers: {
          hardwareWallet: "Trezor",
          backupWords: "12 or 24 words",
          othersInvolved: "Yes, include my lawyer",
        },
      },
    );
    const body = paragraphText(document);
    expect(body).toContain("lawyer");
    expect(body).toContain("Stop and ask someone I trusted, or a lawyer");
    expect(body.toLowerCase()).not.toContain("solicitor");
    expect(body).not.toContain("lawyer/lawyer");
    expect(body).not.toContain("solicitor/lawyer");
  });

  it("never contains doubled professional titles", () => {
    for (const region of ["uk", "us"] as const) {
      for (const pathId of ["path1", "path2", "path3"] as const) {
        const document = buildLetter(
          template(region, pathId),
          { ...DEFAULT_CHOICES, recipient: "executor", wallet: "Trezor" },
          {
            jurisdiction: region === "us" ? "us" : "england-wales",
            checklist: "- Check.",
            answers: { hardwareWallet: "Trezor", backupWords: "12 or 24 words" },
          },
        );
        const body = `${paragraphText(document)}\n${document.checklist}`;
        expect(body).not.toContain("lawyer/lawyer");
        expect(body).not.toContain("solicitor/lawyer");
      }
    }
  });

  it("never tells the owner to wipe their only device", () => {
    const body = letterBody("uk", "path1");
    expect(body).toContain("Check your backup without wiping anything");
    expect(body).toContain("Never wipe your only device");
    expect(body).not.toContain("wipe or set aside a test device");
  });

  it("ends the heir letter with the official-site anti-scam line", () => {
    for (const region of ["uk", "us"] as const) {
      for (const pathId of ["path1", "path2", "path3"] as const) {
        const body = letterBody(region, pathId);
        expect(body).toContain(
          "This letter was made with mybitcoinletter.com. That site never asks for seed words, PINs or passphrases, and nobody from it will ever contact you.",
        );
      }
    }
  });

  it("includes the Never do these things box exactly once in each path", () => {
    for (const region of ["uk", "us"] as const) {
      for (const pathId of ["path1", "path2", "path3"] as const) {
        const document = buildLetter(template(region, pathId), { ...DEFAULT_CHOICES, wallet: "Trezor" }, {
          jurisdiction: region === "us" ? "us" : "england-wales",
          checklist: "- Check.",
          answers: { hardwareWallet: "Trezor", backupWords: "12 or 24 words" },
        });
        expect(neverDoCalloutCount(document)).toBe(1);
        const body = paragraphText(document);
        expect(body).toContain("Never do these things");
        expect(body).not.toContain("Do not photograph the plate, and do not type the words into a website or an email");
        expect(body).not.toContain("Do not photograph the paper, and do not type the words into a website or an email");
        if (pathId === "path1") {
          expect(body).toContain("Never type the recovery words into any website");
        } else if (pathId === "path2") {
          expect(body).toContain("Never type the recovery words or passphrase into any website");
        } else {
          expect(body).toContain("Never type the shares into any website");
        }
      }
    }
  });

  it("puts Who to call first once before Never, with Don't rush first and no text inputs", () => {
    expect(neverDoItems("words")[0]).toBe(DONT_RUSH_ITEM);
    expect(neverDoItems("passphrase")[0]).toBe(DONT_RUSH_ITEM);
    expect(neverDoItems("shares")[0]).toBe(DONT_RUSH_ITEM);

    for (const region of ["uk", "us"] as const) {
      for (const pathId of ["path1", "path2", "path3"] as const) {
        const kind = pathId === "path2" ? "passphrase" : pathId === "path3" ? "shares" : "words";
        const document = buildLetter(template(region, pathId), { ...DEFAULT_CHOICES, wallet: "Trezor" }, {
          jurisdiction: region === "us" ? "us" : "england-wales",
          checklist: "- Check.",
          answers: { hardwareWallet: "Trezor", backupWords: "12 or 24 words" },
        });
        expect(calloutCount(document, WHO_TO_CALL_FIRST_HEADING)).toBe(1);
        expect(neverDoCalloutCount(document)).toBe(1);

        const nodes = document.sections.flatMap((section) => section.nodes);
        const whoIndex = nodes.findIndex(
          (node) => node.type === "callout" && node.title === WHO_TO_CALL_FIRST_HEADING,
        );
        const neverIndex = nodes.findIndex(
          (node) => node.type === "callout" && node.title === NEVER_DO_HEADING,
        );
        expect(whoIndex).toBeGreaterThanOrEqual(0);
        expect(neverIndex).toBeGreaterThan(whoIndex);

        const who = nodes[whoIndex];
        if (who.type !== "callout") throw new Error("expected Who to call first callout");
        const whoParts = who.paragraphs?.[0] ?? [];
        expect(whoParts.some((part) => part.type === "blank" && part.label === "name of person to call first")).toBe(
          true,
        );
        expect(whoParts.some((part) => part.type === "blank" && part.label === "their phone number")).toBe(true);
        expect(whoParts.every((part) => part.type === "text" || part.type === "blank" || part.type === "bold")).toBe(
          true,
        );
        expect(partsText(whoParts)).toContain(`never ask to see the ${neverDoSecret(kind)}`);
        expect(partsText(whoParts)).toBe(
          whoToCallFirstBody(kind).replaceAll(/\[\[blank:[^\]]+\]\]/g, "______"),
        );

        const never = nodes[neverIndex];
        if (never.type !== "callout" || !never.items) throw new Error("expected Never callout with items");
        expect(partsText(never.items[0])).toBe(DONT_RUSH_ITEM);
        expect(partsText(never.items[0])).toContain("Waiting a few weeks loses nothing");
        expect(partsText(never.items[0])).not.toContain("Nothing needs to happen quickly");

        const body = paragraphText(document);
        expect(body).toContain(WHO_TO_CALL_FIRST_CHECKLIST_ITEM);
        expect(nodes.filter((node) => node.type === "callout" && node.title === WHO_TO_CALL_FIRST_HEADING)).toHaveLength(
          1,
        );
        expect(nodes.every((node) => node.type !== "handwrite")).toBe(true);
      }
    }
  });

  it("includes Who to call first in the Word export", async () => {
    const { writeFileSync, mkdtempSync, readFileSync } = await import("node:fs");
    const { tmpdir } = await import("node:os");
    const { join } = await import("node:path");
    const { execFileSync } = await import("node:child_process");
    const document = buildLetter(template("uk", "path1"), { ...DEFAULT_CHOICES, wallet: "Trezor" }, {
      jurisdiction: "england-wales",
      checklist: "- Check.",
    });
    const blob = await buildLetterDocx(document);
    expect(blob.size).toBeGreaterThan(1000);
    const dir = mkdtempSync(join(tmpdir(), "letter-docx-"));
    const docxPath = join(dir, "letter.docx");
    writeFileSync(docxPath, Buffer.from(await blob.arrayBuffer()));
    const xml = execFileSync("unzip", ["-p", docxPath, "word/document.xml"], { encoding: "utf8" });
    expect(xml).toContain(WHO_TO_CALL_FIRST_HEADING);
    expect(xml).toContain("name of person to call first");
    expect(xml).toContain("Waiting a few weeks loses nothing");
    // Preview, PDF and print all render the same LetterDocument via LetterView.
    expect(calloutCount(document, WHO_TO_CALL_FIRST_HEADING)).toBe(1);
    expect(readFileSync(docxPath).length).toBeGreaterThan(1000);
  });

  it("adds date lines once and a practice run after Test your backup", async () => {
    for (const region of ["uk", "us"] as const) {
      for (const pathId of ["path1", "path2", "path3"] as const) {
        const document = buildLetter(template(region, pathId), { ...DEFAULT_CHOICES, wallet: "Trezor" }, {
          jurisdiction: region === "us" ? "us" : "england-wales",
          checklist: "- Check.",
          answers: { hardwareWallet: "Trezor", backupWords: "12 or 24 words" },
        });
        const body = paragraphText(document);
        expect(body.split("This letter was written on").length - 1).toBe(1);
        expect(body).toContain(
          "Each year, check the whole letter is still correct and write the date under 'Checked and still correct on'",
        );

        const dateNodes = document.sections
          .flatMap((section) => section.nodes)
          .filter(
            (node) =>
              node.type === "p" && partsText(node.parts).includes("This letter was written on"),
          );
        expect(dateNodes).toHaveLength(1);
        const dateNode = dateNodes[0];
        if (dateNode?.type !== "p") throw new Error("expected date paragraph");
        expect(partsText(dateNode.parts)).toContain("Checked and still correct on");
        const blanks = dateNode.parts.filter((part) => part.type === "blank");
        expect(blanks).toHaveLength(4);
        expect(blanks[0]).toMatchObject({ type: "blank", label: "date", suffix: "." });
        expect(blanks.slice(1).every((part) => part.type === "blank" && !part.label)).toBe(true);
        expect(blanks.every((part) => part.type === "blank" && isShortBlank(part))).toBe(true);
        expect(dateNode.parts.filter((part) => part.type === "blank" && part.label === "date")).toHaveLength(1);

        const sectionTitles = document.sections.map((section) => section.title);
        const testIndex = sectionTitles.findIndex((title) => title.toLowerCase().includes("test your backup"));
        const practiceIndex = sectionTitles.findIndex((title) =>
          title.toLowerCase().includes("practice run with your heir"),
        );
        expect(testIndex).toBeGreaterThanOrEqual(0);
        expect(practiceIndex).toBeGreaterThan(testIndex);
        if (pathId === "path3") {
          expect(sectionTitles[testIndex + 1]?.toLowerCase()).toBe("if a share goes missing");
          expect(practiceIndex).toBe(testIndex + 2);
        } else {
          expect(practiceIndex).toBe(testIndex + 1);
        }
        expect(sectionTitles.filter((title) => title.toLowerCase().includes("practice run with your heir"))).toHaveLength(
          1,
        );
        expect(body).toContain("never your real one");
        expect(document.sections.every((section) => section.part !== "letter" || !section.title.toLowerCase().includes("practice"))).toBe(
          true,
        );
        expect(document.sections.find((section) => section.title.toLowerCase().includes("practice"))?.part).toBe(
          "notes",
        );
        expect(document.sections.flatMap((section) => section.nodes).every((node) => node.type !== "handwrite")).toBe(
          true,
        );

        if (pathId === "path2") {
          expect(body).toContain(
            "Give the practice wallet its own practice passphrase, written on a separate card marked PRACTICE, so your heir sees the wallet look empty without it",
          );
        }
        if (pathId === "path3") {
          expect(body).toContain(
            "Set up a spare Trezor with brand-new practice shares, so your heir practises combining them. Never use your main device or your real shares for this.",
          );
        }
      }
    }

    const document = buildLetter(template("uk", "path1"), { ...DEFAULT_CHOICES, wallet: "Trezor" }, {
      jurisdiction: "england-wales",
      checklist: "- Check.",
    });
    const { writeFileSync, mkdtempSync } = await import("node:fs");
    const { tmpdir } = await import("node:os");
    const { join } = await import("node:path");
    const { execFileSync } = await import("node:child_process");
    const blob = await buildLetterDocx(document);
    const dir = mkdtempSync(join(tmpdir(), "letter-docx-practice-"));
    const docxPath = join(dir, "letter.docx");
    writeFileSync(docxPath, Buffer.from(await blob.arrayBuffer()));
    const xml = execFileSync("unzip", ["-p", docxPath, "word/document.xml"], { encoding: "utf8" });
    expect(xml).toContain("This letter was written on");
    expect(xml).toContain("Checked and still correct on");
    expect(xml).toContain("Practice run with your heir (optional)");
    expect(xml).toContain("never your real one");
    expect(xml).toContain("(write date)");
    expect(xml.split("(write date)").length - 1).toBe(1);
  });

  it("keeps trailing punctuation on blanks and supports unlabeled blanks", () => {
    const parts = splitParts("written on [[blank:date]]. Checked on: [[blank]] [[blank]]");
    expect(parts).toEqual([
      { type: "text", text: "written on " },
      { type: "blank", label: "date", suffix: "." },
      { type: "text", text: " Checked on: " },
      { type: "blank", label: undefined },
      { type: "text", text: " " },
      { type: "blank", label: undefined },
    ]);
    expect(partsText(parts)).toBe("written on ______. Checked on: ______ ______");
    expect(isShortBlank({ type: "blank", label: "date" })).toBe(true);
    expect(isShortBlank({ type: "blank" })).toBe(true);
    expect(isShortBlank({ type: "blank", label: "your full name" })).toBe(false);
  });

  it("adds the passphrase Important box exactly once and drops the duplicate warning", () => {
    for (const region of ["uk", "us"] as const) {
      const document = buildLetter(template(region, "path2"), { ...DEFAULT_CHOICES, wallet: "BitBox02" }, {
        jurisdiction: region === "us" ? "us" : "england-wales",
        checklist: "- Check.",
        answers: { hardwareWallet: "BitBox02", backupWords: "12 or 24 words" },
      });
      expect(calloutCount(document, PASSPHRASE_IMPORTANT_HEADING)).toBe(1);
      const body = paragraphText(document);
      expect(body).toContain(PASSPHRASE_IMPORTANT_BODY);
      expect(body).not.toContain("If you get it even slightly wrong");
      expect(body.split(PASSPHRASE_IMPORTANT_BODY).length - 1).toBe(1);
    }
  });

  it("mentions the Yes-ticked passphrase note on the simple path", () => {
    const body = letterBody("uk", "path1");
    expect(body).toContain("If 'Yes' is ticked, you will also need the passphrase");
    expect(body).toContain("Without it, the wallet will look empty, but the Bitcoin is not lost");
  });

  it("uses a five-row Shamir share table with no location column", () => {
    const document = buildLetter(template("uk", "path3"), { ...DEFAULT_CHOICES, wallet: "Trezor" }, {
      jurisdiction: "england-wales",
      checklist: "- Check.",
      answers: { hardwareWallet: "Trezor", backupWords: "Several 20-word cards (shares)" },
    });
    const tables = letterTables(document);
    expect(tables).toHaveLength(1);
    const table = tables[0];
    if (table.type !== "table") throw new Error("expected table");
    expect(table.headers).toEqual(["Share", "Held by"]);
    expect(table.headers.join(" ").toLowerCase()).not.toContain("location");
    expect(table.rows).toHaveLength(5);
    const body = paragraphText(document);
    expect(body).toContain("You need");
    expect(body).toContain("of these");
    expect(body).toContain("Cross out any rows you don't use");
    expect(body).toContain("This is share");
    expect(body).not.toMatch(/where share \d is kept/i);
    expect(body).not.toContain("The number of shares required is written here");
  });

  it("places the download panel below the header by measured height", () => {
    expect(panelTopBelowHeader(64, 16)).toBe(80);
    expect(panelTopBelowHeader(72, 16)).toBe(88);
  });

  it("renders the self-review checklist once with subheadings in Word", async () => {
    const { readFileSync } = await import("node:fs");
    const checklist = readFileSync(path.join(process.cwd(), "templates", "checklist.md"), "utf8");
    expect(checklist).toContain(
      "You have checked your backup using the steps in 'Test your backup', without wiping your only device.",
    );
    expect(checklist).not.toContain("You have tested restoring a small amount");
    expect(checklist.split("# Self-review checklist").length - 1).toBe(1);

    const document = buildLetter(template("uk", "path1"), { ...DEFAULT_CHOICES, wallet: "Trezor" }, {
      jurisdiction: "england-wales",
      checklist,
    });
    const { writeFileSync, mkdtempSync } = await import("node:fs");
    const { tmpdir } = await import("node:os");
    const { join } = await import("node:path");
    const { execFileSync } = await import("node:child_process");
    const blob = await buildLetterDocx(document);
    const dir = mkdtempSync(join(tmpdir(), "letter-docx-checklist-"));
    const docxPath = join(dir, "letter.docx");
    writeFileSync(docxPath, Buffer.from(await blob.arrayBuffer()));
    const xml = execFileSync("unzip", ["-p", docxPath, "word/document.xml"], { encoding: "utf8" });
    expect(xml.split("Self-review checklist").length - 1).toBe(1);
    const heading3Texts = [...xml.matchAll(/w:val="Heading3"[\s\S]*?<w:t[^>]*>([^<]*)<\/w:t>/g)].map(
      (match) => match[1],
    );
    expect(heading3Texts).toEqual(["Storage", "People", "The wallet", "After recovery"]);
    expect(xml).toContain("without wiping your only device");
  });
});

describe("security statement", () => {
  it("never claims the PIN is required with the seed", () => {
    for (const region of ["uk", "us"] as const) {
      for (const pathId of ["path1", "path2", "path3"] as const) {
        const body = letterBody(region, pathId);
        expect(body).not.toContain("seed words and PIN they fully control");
        expect(body).not.toMatch(/seed words and PIN/i);
      }
    }
  });

  it("uses the path-specific seed control warning", () => {
    for (const region of ["uk", "us"] as const) {
      expect(letterBody(region, "path1")).toContain(
        "Anyone who has the seed words can take the Bitcoin. They do not need the device or the PIN.",
      );
      expect(letterBody(region, "path2")).toContain(
        "Anyone who has both the seed words and the passphrase can take the Bitcoin. They do not need the device or the PIN.",
      );
      expect(letterBody(region, "path3")).toContain(
        "Anyone who collects enough shares can take the Bitcoin. They do not need the device or the PIN.",
      );
    }
  });
});
