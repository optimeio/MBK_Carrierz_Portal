import fs from "fs";
import path from "path";
import PDFDocument from "pdfkit";
import { finished } from "stream/promises";

const sourcePath = path.join(process.cwd(), "docs", "PDF_WORKFLOW_AUDIT.md");
const outputPath = path.join(process.cwd(), "docs", "PDF_WORKFLOW_AUDIT.pdf");

const markdown = fs.readFileSync(sourcePath, "utf8").replace(/\r\n/g, "\n");

const fontCandidates = {
  regular: [
    "C:\\Windows\\Fonts\\arial.ttf",
    "C:\\Windows\\Fonts\\calibri.ttf",
  ],
  bold: [
    "C:\\Windows\\Fonts\\arialbd.ttf",
    "C:\\Windows\\Fonts\\calibrib.ttf",
  ],
  mono: [
    "C:\\Windows\\Fonts\\consola.ttf",
    "C:\\Windows\\Fonts\\cour.ttf",
  ],
};

const pickFont = (candidates, fallback) => (
  candidates.find((candidate) => fs.existsSync(candidate)) || fallback
);

const fonts = {
  regular: pickFont(fontCandidates.regular, "Helvetica"),
  bold: pickFont(fontCandidates.bold, "Helvetica-Bold"),
  mono: pickFont(fontCandidates.mono, "Courier"),
};

fs.mkdirSync(path.dirname(outputPath), { recursive: true });

const doc = new PDFDocument({
  size: "A4",
  margins: {
    top: 48,
    bottom: 56,
    left: 48,
    right: 48,
  },
  bufferPages: true,
  compress: false,
  info: {
    Title: "PDF Workflow Audit",
    Author: "OpenAI Codex",
    Subject: "End-to-end PDF workflow audit",
  },
});

const stream = fs.createWriteStream(outputPath);
doc.pipe(stream);

const pageContentWidth = () => (
  doc.page.width - doc.page.margins.left - doc.page.margins.right
);

const ensureGap = (points = 0) => {
  const bottomLimit = doc.page.height - doc.page.margins.bottom;
  if (doc.y + points > bottomLimit) {
    doc.addPage();
  }
};

const writeBlock = (
  text,
  {
    font = fonts.regular,
    size = 11,
    lineGap = 3,
    after = 8,
    indent = 0,
    fillColor = "#111111",
  } = {},
) => {
  const content = text.length ? text : " ";
  doc.font(font).fontSize(size).fillColor(fillColor);
  ensureGap(size + after + 12);
  doc.text(content, doc.page.margins.left + indent, doc.y, {
    width: pageContentWidth() - indent,
    lineGap,
  });
  doc.moveDown(0.1);
  doc.y += after;
};

let inCodeBlock = false;

for (const rawLine of markdown.split("\n")) {
  const line = rawLine.replace(/\t/g, "  ");
  const trimmed = line.trim();

  if (trimmed.startsWith("```")) {
    inCodeBlock = !inCodeBlock;
    if (!inCodeBlock) {
      doc.y += 4;
    }
    continue;
  }

  if (inCodeBlock) {
    writeBlock(line || " ", {
      font: fonts.mono,
      size: 9,
      lineGap: 1,
      after: trimmed ? 2 : 4,
      indent: 8,
      fillColor: "#333333",
    });
    continue;
  }

  if (!trimmed) {
    doc.y += 6;
    continue;
  }

  if (trimmed.startsWith("# ")) {
    writeBlock(trimmed.slice(2), {
      font: fonts.bold,
      size: 21,
      lineGap: 4,
      after: 10,
    });
    continue;
  }

  if (trimmed.startsWith("## ")) {
    writeBlock(trimmed.slice(3), {
      font: fonts.bold,
      size: 16,
      lineGap: 3,
      after: 8,
    });
    continue;
  }

  if (trimmed.startsWith("### ")) {
    writeBlock(trimmed.slice(4), {
      font: fonts.bold,
      size: 13,
      lineGap: 3,
      after: 6,
    });
    continue;
  }

  if (/^\d+\.\s/.test(trimmed)) {
    writeBlock(trimmed, {
      font: fonts.regular,
      size: 10.5,
      lineGap: 2,
      after: 4,
      indent: 8,
    });
    continue;
  }

  if (trimmed.startsWith("- ")) {
    writeBlock(trimmed, {
      font: fonts.regular,
      size: 10.5,
      lineGap: 2,
      after: 4,
      indent: 10,
    });
    continue;
  }

  if (trimmed.endsWith(":")) {
    writeBlock(trimmed, {
      font: fonts.bold,
      size: 10.8,
      lineGap: 2,
      after: 4,
    });
    continue;
  }

  writeBlock(trimmed, {
    font: fonts.regular,
    size: 10.5,
    lineGap: 2,
    after: 5,
  });
}

const pageRange = doc.bufferedPageRange();
for (let index = 0; index < pageRange.count; index += 1) {
  doc.switchToPage(pageRange.start + index);
  doc.font(fonts.regular).fontSize(8.5).fillColor("#666666");
  doc.text(
    `PDF Workflow Audit | Page ${index + 1} of ${pageRange.count}`,
    doc.page.margins.left,
    doc.page.height - 28,
    {
      width: pageContentWidth(),
      align: "right",
    },
  );
}

doc.end();
await finished(stream);

console.log(outputPath);
