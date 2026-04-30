import fs from "fs";
import path from "path";

const sourcePath = path.join(process.cwd(), "docs", "PDF_WORKFLOW_AUDIT.md");
const outputPath = path.join(process.cwd(), "docs", "PDF_WORKFLOW_AUDIT.html");

const markdown = fs.readFileSync(sourcePath, "utf8").replace(/\r\n/g, "\n");

const escapeHtml = (value) => value
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;");

const lines = markdown.split("\n");
let inList = false;
let inCode = false;

const html = [];

const closeList = () => {
  if (inList) {
    html.push("</ul>");
    inList = false;
  }
};

for (const rawLine of lines) {
  const line = rawLine.replace(/\t/g, "  ");
  const trimmed = line.trim();

  if (trimmed.startsWith("```")) {
    closeList();
    html.push(inCode ? "</code></pre>" : "<pre><code>");
    inCode = !inCode;
    continue;
  }

  if (inCode) {
    html.push(`${escapeHtml(line)}\n`);
    continue;
  }

  if (!trimmed) {
    closeList();
    html.push("<div class=\"spacer\"></div>");
    continue;
  }

  if (trimmed.startsWith("# ")) {
    closeList();
    html.push(`<h1>${escapeHtml(trimmed.slice(2))}</h1>`);
    continue;
  }

  if (trimmed.startsWith("## ")) {
    closeList();
    html.push(`<h2>${escapeHtml(trimmed.slice(3))}</h2>`);
    continue;
  }

  if (trimmed.startsWith("### ")) {
    closeList();
    html.push(`<h3>${escapeHtml(trimmed.slice(4))}</h3>`);
    continue;
  }

  if (trimmed.startsWith("- ")) {
    if (!inList) {
      html.push("<ul>");
      inList = true;
    }
    html.push(`<li>${escapeHtml(trimmed.slice(2))}</li>`);
    continue;
  }

  closeList();
  html.push(`<p>${escapeHtml(trimmed)}</p>`);
}

closeList();

const documentHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>PDF Workflow Audit</title>
  <style>
    :root {
      color-scheme: light;
    }
    body {
      margin: 0;
      font-family: Georgia, "Times New Roman", serif;
      color: #111;
      background: #f3f0e8;
    }
    .page {
      width: 794px;
      margin: 24px auto;
      background: #fffdf8;
      padding: 56px 64px;
      box-sizing: border-box;
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.08);
    }
    h1, h2, h3 {
      margin: 0 0 12px;
      line-height: 1.2;
      page-break-after: avoid;
    }
    h1 {
      font-size: 28px;
      border-bottom: 2px solid #c9b27c;
      padding-bottom: 10px;
    }
    h2 {
      font-size: 21px;
      margin-top: 28px;
      color: #53361a;
    }
    h3 {
      font-size: 16px;
      margin-top: 18px;
      color: #6a4a2d;
    }
    p, li {
      font-size: 13.5px;
      line-height: 1.55;
      margin: 0 0 8px;
      word-break: break-word;
    }
    ul {
      margin: 0 0 8px 20px;
      padding: 0;
    }
    pre {
      background: #f6f1e7;
      border: 1px solid #e4d7be;
      padding: 12px;
      overflow: auto;
      white-space: pre-wrap;
      word-break: break-word;
      font-size: 12px;
      line-height: 1.45;
    }
    .spacer {
      height: 6px;
    }
    @media print {
      body {
        background: #fff;
      }
      .page {
        width: auto;
        margin: 0;
        box-shadow: none;
        padding: 40px 48px;
      }
    }
  </style>
</head>
<body>
  <main class="page">
    ${html.join("\n")}
  </main>
</body>
</html>
`;

fs.writeFileSync(outputPath, documentHtml, "utf8");
console.log(outputPath);
