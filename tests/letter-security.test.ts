import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildLetter, paragraphText } from "@/lib/letterTemplate";
import { DEFAULT_CHOICES } from "@/lib/letterChoices";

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
    expect(body).toContain("wallet will open but show");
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
