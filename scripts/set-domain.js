#!/usr/bin/env node
"use strict";

// Set the canonical site URL and rebuild all generated HTML using Node.js.
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..");
const BUILDER = path.join(__dirname, "build-site.js");
const README = path.join(ROOT, "README.md");
const DEPLOYMENT = path.join(ROOT, "DEPLOYMENT.md");
const argument = process.argv[2];

if (!argument) {
  console.error("Usage: node scripts/set-domain.js https://yourdomain.com/");
  process.exit(1);
}

let address;
try {
  address = new URL(argument);
} catch {
  console.error("Enter a valid full HTTPS address, e.g. https://yourdomain.com/");
  process.exit(1);
}

if (address.protocol !== "https:" || !address.hostname || address.username || address.password || address.search || address.hash) {
  console.error("Use a valid HTTPS address without credentials, query parameters or fragments.");
  process.exit(1);
}

const basePath = address.pathname.endsWith("/") ? address.pathname : address.pathname + "/";
const nextBase = address.origin.toLowerCase() + basePath;
const source = fs.readFileSync(BUILDER, "utf8");
const current = source.match(/^const BASE = "([^"]+)";$/m);

if (!current) {
  console.error("Could not find the canonical BASE setting in scripts/build-site.js.");
  process.exit(1);
}
if (current[1] === nextBase) {
  console.log("The site already uses " + nextBase);
  process.exit(0);
}

fs.writeFileSync(BUILDER, source.replace(current[0], 'const BASE = "' + nextBase + '";'), "utf8");

for (const file of [README, DEPLOYMENT]) {
  if (fs.existsSync(file)) {
    const text = fs.readFileSync(file, "utf8");
    fs.writeFileSync(file, text.replaceAll(current[1], nextBase), "utf8");
  }
}

const cname = path.join(ROOT, "CNAME");
if (basePath === "/") {
  fs.writeFileSync(cname, address.hostname.toLowerCase() + "\n", "utf8");
} else {
  fs.rmSync(cname, { force: true });
}

const result = spawnSync(process.execPath, [BUILDER], { cwd: ROOT, stdio: "inherit" });
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status || 1);

console.log("Updated canonical site URL: " + current[1] + " -> " + nextBase);
console.log("Next: configure the same address with your hosting provider, then commit and push.");
