export type Jurisdiction = "england-wales" | "scotland" | "northern-ireland" | "us";

export const JURISDICTIONS: readonly {
  id: Jurisdiction;
  label: string;
  place: string;
  professional: string;
  professionalTitle: string;
}[] = [
  {
    id: "england-wales",
    label: "England & Wales",
    place: "England & Wales",
    professional: "solicitor",
    professionalTitle: "Solicitor",
  },
  {
    id: "scotland",
    label: "Scotland",
    place: "Scotland",
    professional: "solicitor",
    professionalTitle: "Solicitor",
  },
  {
    id: "northern-ireland",
    label: "Northern Ireland",
    place: "Northern Ireland",
    professional: "solicitor",
    professionalTitle: "Solicitor",
  },
  {
    id: "us",
    label: "United States",
    place: "the United States",
    professional: "lawyer",
    professionalTitle: "Lawyer",
  },
];

export function jurisdictionById(id: Jurisdiction) {
  const match = JURISDICTIONS.find((item) => item.id === id);
  if (!match) throw new Error(`Unknown jurisdiction: ${id}`);
  return match;
}

export function isUkJurisdiction(id: Jurisdiction): boolean {
  return id !== "us";
}

const SCOTLAND_WILLS = `## Wills

In Scotland, an executor usually needs confirmation from the sheriff court before a bank or similar holder will release property. Confirmation is the Scottish equivalent of probate. When confirmation is issued, the court keeps a copy of the will, and a copy can be ordered from the sheriff court for a fee. A will is sometimes registered in the Books of Council and Session, held by the Registers of Scotland. Other people may be able to read it, so it is a poor place for secrets.

Say in the will that Bitcoin, and any other crypto assets held in self-custody, form part of your estate, and that your executors may locate, access, and transfer them. Do not write seed words, PINs, passwords, or the precise hiding place in the will. The sealed letter stays outside the will.

Will and estate rules differ in Scotland. Check with a local solicitor.
`;

const NORTHERN_IRELAND_WILLS = `## Wills

In Northern Ireland, an executor usually needs a grant of probate from the Probate Office before a bank or similar holder will release property. If there is no will, the grant is usually letters of administration. By law, the original will becomes a public document when the grant is issued. The Probate Office keeps it, and a copy can be ordered. Other people may be able to read it, so it is a poor place for secrets.

Say in the will that Bitcoin, and any other crypto assets held in self-custody, form part of your estate, and that your executors may locate, access, and transfer them. Do not write seed words, PINs, passwords, or the precise hiding place in the will. The sealed letter stays outside the will.

Will and estate rules differ in Northern Ireland. Check with a local solicitor.
`;

export function applyJurisdiction(markdown: string, id: Jurisdiction): string {
  const normalized = markdown.replace(/\r\n/g, "\n");
  if (id === "scotland") {
    return normalized.replace(/## UK wills\n\n[\s\S]*?(?=\n## )/, `${SCOTLAND_WILLS}\n`);
  }
  if (id === "northern-ireland") {
    return normalized.replace(/## UK wills\n\n[\s\S]*?(?=\n## )/, `${NORTHERN_IRELAND_WILLS}\n`);
  }
  if (id === "england-wales") {
    return normalized.replace("## UK wills", "## Wills in England & Wales");
  }
  if (id === "us") {
    return normalized
      .replaceAll("solicitor", "lawyer")
      .replaceAll("Solicitor", "Lawyer")
      .replaceAll("solicitors", "lawyers");
  }
  return normalized;
}

export function jurisdictionNote(id: Jurisdiction): string | null {
  if (id === "scotland") {
    return "Will and estate rules differ in Scotland. Check with a local solicitor.";
  }
  if (id === "northern-ireland") {
    return "Will and estate rules differ in Northern Ireland. Check with a local solicitor.";
  }
  return null;
}
