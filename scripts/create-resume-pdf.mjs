import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import PDFDocument from "pdfkit";

const projectRoot = fileURLToPath(new URL("../", import.meta.url));
const outputPath = path.join(projectRoot, "public", "resume.pdf");
const doc = new PDFDocument({
  size: "A4",
  margins: { top: 36, right: 42, bottom: 35, left: 42 },
  bufferPages: true,
  info: { Title: "Ayush Verma Resume", Author: "Ayush Verma", Subject: "Computer Science and Engineering student resume" },
});
fs.mkdirSync(path.dirname(outputPath), { recursive: true });
doc.pipe(fs.createWriteStream(outputPath));

const left = doc.page.margins.left;
const right = doc.page.width - doc.page.margins.right;
const width = right - left;

function section(title) {
  doc.moveDown(0.36);
  doc.font("Helvetica-Bold").fontSize(9.2).fillColor("#294a77").text(title.toUpperCase(), left, undefined, { characterSpacing: 0.8 });
  const y = doc.y + 3;
  doc.moveTo(left, y).lineTo(right, y).lineWidth(0.55).strokeColor("#cbd5e2").stroke();
  doc.moveDown(0.45);
}

function paragraph(text, options = {}) {
  doc.font("Helvetica").fontSize(8.65).fillColor("#1c2738").text(text, { width, lineGap: 1.3, ...options });
}

function project(title, stack, description, linkLabel, linkUrl, extraUrlLabel, extraUrl) {
  doc.font("Helvetica-Bold").fontSize(9.25).fillColor("#18243a").text(title, { continued: true });
  doc.font("Helvetica").fontSize(8.2).fillColor("#4b5b72").text("  |  " + stack);
  paragraph(description, { indent: 8 });
  doc.font("Helvetica").fontSize(7.8).fillColor("#315d99").text(linkLabel + ": " + linkUrl, { indent: 8, link: linkUrl });
  if (extraUrlLabel && extraUrl) doc.font("Helvetica").fontSize(7.8).fillColor("#315d99").text(extraUrlLabel + ": " + extraUrl, { indent: 8, link: extraUrl });
  doc.moveDown(0.18);
}

doc.font("Helvetica-Bold").fontSize(23).fillColor("#14243d").text("AYUSH VERMA", left, 37);
doc.font("Helvetica-Bold").fontSize(10).fillColor("#344860").text("Full-Stack Developer & AI/ML Enthusiast", left, 64);
doc.font("Helvetica").fontSize(8.6).fillColor("#294a77").text("ayush.verma2_cs23@gla.ac.in  |  linkedin.com/in/ayush-verma-58990928b  |  github.com/ayush-verma-15", left, 81, { width });
doc.moveTo(left, 100).lineTo(right, 100).lineWidth(1.25).strokeColor("#294a77").stroke();
doc.y = 108;

section("Summary");
paragraph("Computer Science and Engineering student at GLA University, graduating in 2027. Building full-stack projects and learning about applied AI and data-driven systems.");

section("Education");
doc.font("Helvetica-Bold").fontSize(9).fillColor("#18243a").text("GLA University, Mathura", { continued: true });
doc.font("Helvetica").fontSize(8.6).fillColor("#43526a").text("  |  2023–2027");
paragraph("B.Tech Computer Science and Engineering");

section("Technical skills");
paragraph("Languages: JavaScript, TypeScript, Python, Java, SQL");
paragraph("Frontend: React, Next.js, Tailwind CSS  |  Backend: Node.js, Express, REST APIs");
paragraph("Data and tools: MongoDB, PostgreSQL, Git, GitHub, VS Code, Vercel");
paragraph("Learning interests: Machine learning, deep learning, NLP, speech interfaces, generative AI");

section("Projects");
project(
  "Newsly — Collaborative news application",
  "React, Vite, Node.js, Express, MongoDB, JWT, NewsAPI",
  "Repository review found a React/Vite client, Express news and auth routes, a server-side NewsAPI integration, JWT-based authentication, and MongoDB saved articles. Individual contribution has not been confirmed.",
  "Repository", "https://github.com/AnujShahdeo2204/News_Portal_G7",
  "Demo", "https://newsly-beta.vercel.app/"
);
project(
  "RailPulseAI / RailGaadi — Railway information interface",
  "Next.js, React, TypeScript, Prisma, MongoDB, RailRadar API",
  "Inspected code includes train lookup with a local fallback and threshold-based delay risk scoring. It does not establish trained-ML predictions or continuously live telemetry. Specific personal feature ownership has not been confirmed.",
  "Repository", "https://github.com/ayush-verma-15/RailGaadi",
  "Demo", "https://rail-gaadi-cyan.vercel.app/"
);

section("Training");
doc.font("Helvetica-Bold").fontSize(8.9).fillColor("#18243a").text("Job-oriented value-added course — Python, Machine Learning, and Deep Learning", { width });
doc.font("Helvetica").fontSize(8.2).fillColor("#43526a").text("GLA University, Mathura  |  June–August 2025");
paragraph("Completed structured training as listed in the supplied resume. This is presented as training, not as a certification.");

const pageCount = doc.bufferedPageRange().count;
doc.end();
doc.on("end", () => console.log("Created " + outputPath + " (" + pageCount + " page" + (pageCount === 1 ? "" : "s") + ")"));
