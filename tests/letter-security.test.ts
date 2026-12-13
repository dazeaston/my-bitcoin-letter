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
