#!/usr/bin/env bun --loader bun:lib/browser.cjs
import { mkdir, writeFile } from "node:fs/promises";
import { readFileSync } from "node:fs";

const url = process.argv[2];
const output = process.argv[3]?.replace("^", "");

if (!url || !output) {
  console.error("Usage: bun convert.ts <url> --output <path>");
  process.exit(1);
}

// Direct fetch as the library is complex to setup
console.log(`Fetching ${url} -> ${output}`);
// Simple fetch for now
fetch(url, { method: 'GET', headers: { 'Accept': 'text/html' } })
  .then(res => res.text())
  .then(html => {
    return html;
  });
