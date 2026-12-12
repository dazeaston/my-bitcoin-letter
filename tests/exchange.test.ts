import { describe, expect, it } from "vitest";
import { findStaleExchangeLinks, type ExchangeLink } from "@/config/exchanges";
import { buildExchangeList, EXCHANGE_COLUMNS, EXCHANGE_KEEP_OPTIONS, EXCHANGE_ROW_COUNT } from "@/lib/exchangeList";

describe("buildExchangeList", () => {
  it("always includes the warning and the no-passwords line", () => {
    const list = buildExchangeList();
    expect(list.warning.toLowerCase()).toContain("do not write passwords");
    expect(list.intro.toLowerCase()).toContain("no passwords");
  });

  it("has eight blank rows and four columns", () => {
    const list = buildExchangeList();
    expect(list.rowCount).toBe(EXCHANGE_ROW_COUNT);
    expect(list.rowCount).toBe(8);
    expect(list.columns).toEqual([...EXCHANGE_COLUMNS]);
    expect(list.columns).toHaveLength(4);
    expect(list.keptAtLabel.endsWith(":") || list.keptAtLabel.includes("kept at")).toBe(true);
    expect(JSON.stringify(list)).not.toMatch(/[A-Z][a-z]+ [A-Z][a-z]+@/);
  });

  it("changes only the guidance line when the keep choice changes", () => {
    const baseline = buildExchangeList("later");
    for (const option of EXCHANGE_KEEP_OPTIONS) {
      const next = buildExchangeList(option.id);
      expect(next.guidance).toBe(option.guidance);
      expect(next.title).toBe(baseline.title);
      expect(next.warning).toBe(baseline.warning);
      expect(next.columns).toEqual(baseline.columns);
      expect(next.rowCount).toBe(baseline.rowCount);
      expect(next.executorNotes).toEqual(baseline.executorNotes);
    }
  });
});

describe("findStaleExchangeLinks", () => {
  it("flags a link last checked more than 12 months ago", () => {
    const links: ExchangeLink[] = [
      { id: "old", name: "Old", bereavementUrl: "https://example.com", verifiedOn: "2024-01-01" },
      { id: "fresh", name: "Fresh", bereavementUrl: "https://example.com", verifiedOn: "2026-10-01" },
      { id: "empty", name: "Empty", bereavementUrl: null, verifiedOn: null },
    ];
    expect(findStaleExchangeLinks(links, new Date("2026-11-21"))).toEqual(["old"]);
  });
});
