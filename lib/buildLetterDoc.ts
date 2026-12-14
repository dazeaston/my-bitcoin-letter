import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  HeightRule,
  LevelFormat,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  UnderlineType,
  WidthType,
} from "docx";
import { parseLetter, SHORT_DISCLAIMER } from "@/lib/letterContent";
import type { ExchangeListDocument } from "@/lib/exchangeList";
import {
  isShortBlank,
  splitParts,
  type InlinePart,
  type LetterDocument,
  type LetterNode,
} from "@/lib/letterTemplate";

const FONT = "Calibri";
const BODY = 22;
const PLACEHOLDER = /(\[[^\]]+\])/g;

function partRuns(parts: InlinePart[], size = BODY) {
  return parts.flatMap((part) => {
    if (part.type === "text") return textRuns(part.text, size);
    if (part.type === "bold") {
      return [new TextRun({ text: part.text, font: FONT, size, bold: true })];
    }
    const runs: TextRun[] = [
      new TextRun({
        text: isShortBlank(part) ? "          " : "                    ",
        font: FONT,
        size,
        underline: { type: UnderlineType.DOTTED },
      }),
    ];
    if (part.label) {
      runs.push(
        new TextRun({
          text: ` (write ${part.label})`,
          font: FONT,
          size: 16,
          italics: true,
          color: "57534E",
        }),
      );
    }
    if (part.suffix) {
      runs.push(new TextRun({ text: part.suffix, font: FONT, size }));
    }
    return runs;
  });
}

function textRuns(text: string, size = BODY) {
  return text
    .split(PLACEHOLDER)
    .filter((part) => part.length > 0)
    .map(
      (part) =>
        new TextRun({
          text: part,
          font: FONT,
          size,
          bold: part.startsWith("["),
        }),
    );
}

type DocChild = Paragraph | Table;

const thin = { style: BorderStyle.SINGLE, size: 4, color: "A8A29E" };
const cellBorders = { top: thin, bottom: thin, left: thin, right: thin };

export async function buildLetterDocx(letter: LetterDocument): Promise<Blob> {
  const title = letter.title;
  const children: DocChild[] = [
    new Paragraph({
      spacing: { after: 200 },
      children: [new TextRun({ text: letter.handNote, bold: true, font: FONT, size: 22 })],
    }),
    new Paragraph({
      shading: { type: ShadingType.CLEAR, fill: "F5F5F4" },
      border: {
        top: { style: BorderStyle.SINGLE, size: 4, color: "D6D3D1", space: 6 },
        bottom: { style: BorderStyle.SINGLE, size: 4, color: "D6D3D1", space: 6 },
        left: { style: BorderStyle.SINGLE, size: 4, color: "D6D3D1", space: 8 },
        right: { style: BorderStyle.SINGLE, size: 4, color: "D6D3D1", space: 8 },
      },
      spacing: { after: 280 },
      children: [
        new TextRun({
          text: SHORT_DISCLAIMER,
          italics: true,
          font: FONT,
          size: 20,
          color: "44403C",
        }),
      ],
    }),
  ];

  children.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      spacing: { after: 200 },
      children: textRuns(title, 32),
    }),
  );
  let previousPart = "";
  for (const section of letter.sections) {
    if (section.part !== previousPart) {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 360, after: 120 },
          children: textRuns(section.part === "notes" ? "Notes for you" : "The letter", 28),
        }),
      );
      previousPart = section.part;
    }
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 280, after: 120 },
        children: textRuns(section.title, 26),
      }),
    );
    for (const node of section.nodes) children.push(...nodeChildren(node));
  }
  for (const block of parseLetter(letter.checklist)) {
    if (block.type === "h1") {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 280, after: 120 },
          children: textRuns(block.text, 26),
        }),
      );
      continue;
    }
    if (block.type === "h2") {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_3,
          spacing: { before: 200, after: 80 },
          children: textRuns(block.text, 24),
        }),
      );
      continue;
    }
    children.push(...nodeChildren(toLetterNode(block)));
  }
  children.push(
    new Paragraph({
      spacing: { before: 300 },
      children: [
        new TextRun({
          text: "Do not store this letter with your seed backup.",
          italics: true,
          font: FONT,
          size: 20,
        }),
      ],
    }),
  );

  const document = new Document({
    creator: "My Bitcoin Letter",
    title,
    styles: {
      default: {
        document: {
          run: { font: FONT, size: BODY },
        },
      },
      paragraphStyles: [
        {
          id: "Heading1",
          name: "Heading 1",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: { font: FONT, size: 32, bold: true, color: "1C1917" },
          paragraph: { spacing: { after: 200 } },
        },
        {
          id: "Heading2",
          name: "Heading 2",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: { font: FONT, size: 26, bold: true, color: "1C1917" },
          paragraph: { spacing: { before: 280, after: 120 } },
        },
        {
          id: "Heading3",
          name: "Heading 3",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: { font: FONT, size: 24, bold: true, color: "1C1917" },
          paragraph: { spacing: { before: 200, after: 80 } },
        },
      ],
    },
    numbering: {
      config: [
        {
          reference: "letter-bullets",
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: "•",
              alignment: AlignmentType.LEFT,
              style: {
                paragraph: { indent: { left: 720, hanging: 360 } },
              },
            },
          ],
        },
      ],
    },
    sections: [{ properties: { page: { margin: { top: 720, bottom: 720, left: 900, right: 900 } } }, children }],
  });

  return Packer.toBlob(document);
}

function toLetterNode(node: { type: string; text?: string; items?: string[] }): LetterNode {
  if (node.type === "p") return { type: "p", parts: splitParts(node.text ?? "") };
  if (node.type === "ul") return { type: "ul", items: (node.items ?? []).map((item) => splitParts(item)) };
  if (node.type === "h1" || node.type === "h2") return { type: node.type, text: node.text ?? "" };
  return { type: "p", parts: splitParts(node.text ?? "") };
}

function nodeChildren(node: LetterNode): DocChild[] {
  if (node.type === "p") {
    return [new Paragraph({ spacing: { after: 160 }, children: partRuns(node.parts) })];
  }
  if (node.type === "ul") {
    return node.items.map(
      (item) =>
        new Paragraph({
          numbering: { reference: "letter-bullets", level: 0 },
          spacing: { after: 80 },
          children: partRuns(item),
        }),
    );
  }
  if (node.type === "callout") {
    const border = {
      top: { style: BorderStyle.SINGLE, size: 12, color: "1C1917", space: 8 },
      bottom: { style: BorderStyle.SINGLE, size: 12, color: "1C1917", space: 8 },
      left: { style: BorderStyle.SINGLE, size: 12, color: "1C1917", space: 10 },
      right: { style: BorderStyle.SINGLE, size: 12, color: "1C1917", space: 10 },
    };
    const shade = { type: ShadingType.CLEAR, fill: "F5F5F4" as const };
    const items = node.items ?? [];
    const paragraphs = node.paragraphs ?? [];
    const bodyCount = items.length + paragraphs.length;
    return [
      new Paragraph({
        shading: shade,
        border,
        spacing: { before: 200, after: 60 },
        children: [new TextRun({ text: node.title, bold: true, font: FONT, size: 24 })],
      }),
      ...items.map((item, index) => {
        const isLast = index === bodyCount - 1 && paragraphs.length === 0;
        return new Paragraph({
          shading: shade,
          border: {
            left: border.left,
            right: border.right,
            bottom: isLast ? border.bottom : { style: BorderStyle.NIL, size: 0, color: "FFFFFF", space: 0 },
            top: { style: BorderStyle.NIL, size: 0, color: "FFFFFF", space: 0 },
          },
          spacing: { after: isLast ? 200 : 40 },
          indent: { left: 288 },
          children: [
            new TextRun({ text: `${index + 1}. `, bold: true, font: FONT, size: BODY }),
            ...partRuns(item),
          ],
        });
      }),
      ...paragraphs.map((parts, index) => {
        const isLast = index === paragraphs.length - 1;
        return new Paragraph({
          shading: shade,
          border: {
            left: border.left,
            right: border.right,
            bottom: isLast ? border.bottom : { style: BorderStyle.NIL, size: 0, color: "FFFFFF", space: 0 },
            top: { style: BorderStyle.NIL, size: 0, color: "FFFFFF", space: 0 },
          },
          spacing: { after: isLast ? 200 : 80 },
          children: partRuns(parts),
        });
      }),
    ];
  }
  if (node.type === "table") {
    const colWidth = Math.floor(9000 / Math.max(node.headers.length, 1));
    return [
      new Table({
        width: { size: 9000, type: WidthType.DXA },
        rows: [
          new TableRow({
            tableHeader: true,
            children: node.headers.map(
              (header) =>
                new TableCell({
                  borders: cellBorders,
                  width: { size: colWidth, type: WidthType.DXA },
                  children: [
                    new Paragraph({
                      children: [new TextRun({ text: header, bold: true, font: FONT, size: BODY })],
                    }),
                  ],
                }),
            ),
          }),
          ...node.rows.map(
            (row) =>
              new TableRow({
                children: row.map(
                  (cell) =>
                    new TableCell({
                      borders: cellBorders,
                      width: { size: colWidth, type: WidthType.DXA },
                      children: [new Paragraph({ children: partRuns(cell) })],
                    }),
                ),
              }),
          ),
        ],
      }),
      new Paragraph({ spacing: { after: 160 }, children: [] }),
    ];
  }
  if (node.type === "h1" || node.type === "h2") {
    return [
      new Paragraph({
        heading: node.type === "h1" ? HeadingLevel.HEADING_1 : HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 120 },
        children: textRuns(node.text, node.type === "h1" ? 32 : 26),
      }),
    ];
  }
  if (node.type !== "handwrite") return [];
  const paragraphs: Paragraph[] = [
    new Paragraph({
      spacing: { before: 160, after: 40 },
      children: [new TextRun({ text: `${node.label}:`, bold: true, font: FONT, size: BODY })],
    }),
  ];
  if (node.hint) {
    paragraphs.push(
      new Paragraph({
        spacing: { after: 40 },
        children: [new TextRun({ text: node.hint, italics: true, font: FONT, size: 18, color: "57534E" })],
      }),
    );
  }
  for (let index = 0; index < node.lines; index += 1) {
    paragraphs.push(
      new Paragraph({
        spacing: { before: 80, after: 80 },
        border: { bottom: { style: BorderStyle.DOTTED, size: 6, color: "78716C", space: 1 } },
        children: [new TextRun({ text: " ", font: FONT, size: BODY })],
      }),
    );
  }
  return paragraphs;
}

export async function buildExchangeListDocx(list: ExchangeListDocument): Promise<Blob> {
  const header = new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: list.columns.map(
      (column) =>
        new TableCell({
          borders: cellBorders,
          width: { size: 25, type: WidthType.PERCENTAGE },
          children: [
            new Paragraph({
              children: [new TextRun({ text: column, bold: true, font: FONT, size: 16 })],
            }),
          ],
        }),
    ),
  });
  const blankRows = Array.from({ length: list.rowCount }, () =>
    new TableRow({
      cantSplit: true,
      height: { value: 500, rule: HeightRule.ATLEAST },
      children: list.columns.map(
        () =>
          new TableCell({
            borders: cellBorders,
            children: [new Paragraph({ children: [new TextRun({ text: " ", font: FONT, size: BODY })] })],
          }),
      ),
    }),
  );
  const children: Paragraph[] = [
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      spacing: { after: 160 },
      children: [new TextRun({ text: list.title, bold: true, font: FONT, size: 32 })],
    }),
    new Paragraph({
      spacing: { after: 160 },
      children: [new TextRun({ text: list.intro, font: FONT, size: BODY })],
    }),
    new Paragraph({
      shading: { type: ShadingType.CLEAR, fill: "FEF3C7" },
      border: {
        top: { style: BorderStyle.SINGLE, size: 8, color: "D97706", space: 6 },
        bottom: { style: BorderStyle.SINGLE, size: 8, color: "D97706", space: 6 },
        left: { style: BorderStyle.SINGLE, size: 8, color: "D97706", space: 8 },
        right: { style: BorderStyle.SINGLE, size: 8, color: "D97706", space: 8 },
      },
      spacing: { after: 200 },
      children: [new TextRun({ text: list.warning, bold: true, font: FONT, size: 20 })],
    }),
    new Paragraph({
      spacing: { after: 200 },
      children: [new TextRun({ text: list.guidance, italics: true, font: FONT, size: BODY })],
    }),
  ];

  const document = new Document({
    creator: "My Bitcoin Letter",
    title: list.title,
    styles: {
      default: { document: { run: { font: FONT, size: BODY } } },
      paragraphStyles: [
        {
          id: "Heading1",
          name: "Heading 1",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: { font: FONT, size: 32, bold: true, color: "1C1917" },
        },
        {
          id: "Heading2",
          name: "Heading 2",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: { font: FONT, size: 26, bold: true, color: "1C1917" },
        },
      ],
    },
    sections: [
      {
        properties: { page: { margin: { top: 720, bottom: 720, left: 720, right: 720 } } },
        children: [
          ...children,
          new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [header, ...blankRows] }),
          new Paragraph({ spacing: { before: 280 }, children: [new TextRun({ text: `${list.keptAtLabel}: ____________________`, font: FONT, size: BODY })] }),
          new Paragraph({ spacing: { before: 160 }, children: [new TextRun({ text: `${list.executorLabel}: ____________________`, font: FONT, size: BODY })] }),
          new Paragraph({ spacing: { before: 160 }, children: [new TextRun({ text: `${list.checkedLabel}: ____________    ${list.signatureLabel}: ____________________`, font: FONT, size: BODY })] }),
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 360, after: 120 },
            children: [new TextRun({ text: list.executorTitle, bold: true, font: FONT, size: 26 })],
          }),
          ...list.executorNotes.map(
            (note) =>
              new Paragraph({
                spacing: { after: 80 },
                children: [new TextRun({ text: note, font: FONT, size: BODY })],
              }),
          ),
          new Paragraph({
            spacing: { before: 280 },
            children: [new TextRun({ text: list.disclaimer, italics: true, font: FONT, size: 18, color: "44403C" })],
          }),
        ],
      },
    ],
  });

  return Packer.toBlob(document);
}
