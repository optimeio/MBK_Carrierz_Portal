const fs = require('fs');
const path = require('path');

const rootDir = path.join(__dirname, '..');
const markdownPath = path.join(rootDir, 'docs', 'MBK_APP_END_TO_END_WORKFLOW_UIUX.md');
const outputPdfPath = path.join(rootDir, 'MBK_APP_END_TO_END_UIUX_WORKFLOW.pdf');

let PDFDocument;
try {
  PDFDocument = require(path.join(rootDir, 'M-server', 'node_modules', 'pdfkit'));
} catch (error) {
  console.error('Failed to load PDFKit from M-server/node_modules:', error.message);
  process.exit(1);
}

if (!fs.existsSync(markdownPath)) {
  console.error('Markdown source not found:', markdownPath);
  process.exit(1);
}

const markdown = fs.readFileSync(markdownPath, 'utf8');
const lines = markdown.split(/\r?\n/);

const cleanInlineMarkdown = (text) =>
  String(text || '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .trim();

const title = cleanInlineMarkdown((lines.find((line) => line.startsWith('# ')) || '# Report').slice(2));
const generatedLine = cleanInlineMarkdown(lines.find((line) => line.startsWith('Generated:')) || '');
const projectLine = cleanInlineMarkdown(lines.find((line) => line.startsWith('Project:')) || '');

const doc = new PDFDocument({ size: 'A4', margin: 50, bufferPages: true });
const stream = fs.createWriteStream(outputPdfPath);
doc.pipe(stream);

const pageWidth = () => doc.page.width;
const pageHeight = () => doc.page.height;
const margin = 50;
const contentWidth = () => pageWidth() - margin * 2;
const maxY = () => pageHeight() - margin;

const ensureSpace = (height = 24) => {
  if (doc.y + height > maxY()) {
    doc.addPage();
  }
};

const paragraph = (text, opts = {}) => {
  const content = cleanInlineMarkdown(text);
  if (!content) {
    doc.moveDown(0.4);
    return;
  }

  ensureSpace(opts.height || 24);
  doc
    .font(opts.font || 'Helvetica')
    .fontSize(opts.size || 10.5)
    .fillColor(opts.color || '#334155')
    .text(content, margin, doc.y, {
      width: contentWidth(),
      lineGap: opts.lineGap ?? 2,
      align: opts.align || 'left',
    });
  doc.moveDown(opts.after || 0.35);
};

const heading = (text, level) => {
  const config = {
    1: { size: 22, color: '#0F172A', after: 0.4 },
    2: { size: 16, color: '#0F172A', after: 0.25 },
    3: { size: 13, color: '#1D4ED8', after: 0.2 },
    4: { size: 11.5, color: '#111827', after: 0.15 },
  }[level];

  ensureSpace(level <= 2 ? 40 : 28);
  doc.moveDown(level === 1 ? 0.5 : 0.25);
  doc
    .font('Helvetica-Bold')
    .fontSize(config.size)
    .fillColor(config.color)
    .text(cleanInlineMarkdown(text), margin, doc.y, {
      width: contentWidth(),
      lineGap: 2,
    });
  doc.moveDown(config.after);

  if (level === 2) {
    const y = doc.y;
    doc
      .moveTo(margin, y)
      .lineTo(pageWidth() - margin, y)
      .strokeColor('#CBD5E1')
      .lineWidth(1)
      .stroke();
    doc.moveDown(0.35);
  }
};

const bullet = (text) => {
  const content = cleanInlineMarkdown(text);
  if (!content) return;
  ensureSpace(20);
  const startY = doc.y;
  doc.font('Helvetica-Bold').fontSize(10.5).fillColor('#2563EB').text('-', margin, startY);
  doc
    .font('Helvetica')
    .fontSize(10.3)
    .fillColor('#334155')
    .text(content, margin + 12, startY, {
      width: contentWidth() - 12,
      lineGap: 2,
    });
  doc.moveDown(0.2);
};

const drawCover = () => {
  doc.rect(0, 0, pageWidth(), 190).fill('#0F172A');
  doc.fillColor('white');
  doc.font('Helvetica-Bold').fontSize(26).text(title, margin, 65, {
    width: contentWidth(),
    align: 'left',
    lineGap: 4,
  });
  doc.moveDown(0.8);
  doc.font('Helvetica').fontSize(12).fillColor('#CBD5E1').text(projectLine, margin, 145, {
    width: contentWidth(),
  });
  doc.font('Helvetica').fontSize(11).fillColor('#94A3B8').text(generatedLine, margin, 165, {
    width: contentWidth(),
  });

  const statsY = 245;
  const boxWidth = 150;
  const gap = 16;
  const routeSurfaceCount = (markdown.match(/- Routes:/g) || []).length;
  const journeyCount = (markdown.match(/^### /gm) || []).length;

  [
    { label: 'Route groups', value: String(routeSurfaceCount) },
    { label: 'Major journeys', value: String(journeyCount) },
    { label: 'Source type', value: 'Code-audited' },
  ].forEach((item, index) => {
    const x = margin + index * (boxWidth + gap);
    doc.roundedRect(x, statsY, boxWidth, 72, 10).fillAndStroke('#111827', '#1F2937');
    doc.font('Helvetica').fontSize(10).fillColor('#94A3B8').text(item.label, x + 14, statsY + 14, { width: boxWidth - 28 });
    doc.font('Helvetica-Bold').fontSize(20).fillColor('white').text(item.value, x + 14, statsY + 34, { width: boxWidth - 28 });
  });

  doc.font('Helvetica').fontSize(10).fillColor('#64748B').text(
    'Generated from docs/MBK_APP_END_TO_END_WORKFLOW_UIUX.md',
    margin,
    pageHeight() - 60,
    { width: contentWidth(), align: 'left' }
  );
  doc.addPage();
};

drawCover();

const bodyLines = lines.slice(4);
for (const rawLine of bodyLines) {
  const line = rawLine.trimEnd();

  if (!line.trim()) {
    doc.moveDown(0.25);
    continue;
  }

  if (line.startsWith('# ')) {
    heading(line.slice(2), 1);
    continue;
  }
  if (line.startsWith('## ')) {
    heading(line.slice(3), 2);
    continue;
  }
  if (line.startsWith('### ')) {
    heading(line.slice(4), 3);
    continue;
  }
  if (line.startsWith('#### ')) {
    heading(line.slice(5), 4);
    continue;
  }
  if (line.startsWith('- ')) {
    bullet(line.slice(2));
    continue;
  }

  paragraph(line);
}

const range = doc.bufferedPageRange();
for (let i = 0; i < range.count; i += 1) {
  doc.switchToPage(i);
  doc
    .font('Helvetica')
    .fontSize(8)
    .fillColor('#64748B')
    .text(`Page ${i + 1} of ${range.count}`, margin, pageHeight() - margin - 10, {
      width: contentWidth(),
      align: 'right',
    });
}

doc.end();

stream.on('finish', () => {
  console.log(`Markdown source: ${markdownPath}`);
  console.log(`PDF output: ${outputPdfPath}`);
});

stream.on('error', (error) => {
  console.error('Failed writing PDF:', error.message);
  process.exitCode = 1;
});

