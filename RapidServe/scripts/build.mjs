import fs from "node:fs";
import path from "node:path";
const files = [
  "index.html",
  "request.html",
  "services.html",
  "admin-support.html",
  "express-request.html",
  "pricing.html",
  "coverage.html",
  "about.html",
  "faq.html",
  "contact.html",
  "site-pages.css",
  "site.js",
];
const assets = Object.fromEntries(
  files.map((name) => [name, fs.readFileSync(path.join("dist", name), "utf8")]),
);
assets["rapidserve-logo.png"] = fs.readFileSync("dist/rapidserve-logo.png", "base64");
const template = fs.readFileSync("worker/index.template.js", "utf8");
fs.mkdirSync("dist/server", { recursive: true });
fs.writeFileSync(
  "dist/server/index.js",
  `const ASSETS=${JSON.stringify(assets)};\n${template}`,
);
