import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { chromium } from "playwright";

const pageUrl = process.env.CV_PAGE_URL ?? "http://127.0.0.1:4173/cv/";
const outputPath = process.env.CV_PDF_PATH ?? "_site/assets/pdf/cv.pdf";

await mkdir(dirname(outputPath), { recursive: true });

const browser = await chromium.launch({ headless: true });

try {
  const page = await browser.newPage();
  const response = await page.goto(pageUrl, { waitUntil: "domcontentloaded" });

  if (!response?.ok()) {
    throw new Error(`Could not load CV page at ${pageUrl}`);
  }

  await page.waitForSelector(".cv .card");
  await page.emulateMedia({ media: "print" });
  await page.pdf({
    path: outputPath,
    format: "A4",
    printBackground: true,
    margin: {
      top: "15mm",
      right: "14mm",
      bottom: "15mm",
      left: "14mm",
    },
    preferCSSPageSize: true,
  });
} finally {
  await browser.close();
}