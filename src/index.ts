#!/usr/bin/env bun
import { readAllTCC } from "./reader";
import html from "./ui.html" with { type: "text" };

const PORT = parseInt(process.env.TCC_PORT || "0", 10);
const NO_OPEN = process.argv.includes("--no-open");
const HELP = process.argv.includes("--help") || process.argv.includes("-h");

if (HELP) {
  console.log(`
tcc-viewer — see every privacy permission macOS has tracked

Usage:
  tcc-viewer              Open the viewer in your browser
  tcc-viewer --port 9999  Use a specific port
  tcc-viewer --no-open    Start server without opening browser
  tcc-viewer --json       Dump all entries as JSON to stdout
  tcc-viewer --help       Show this help

Your data never leaves this machine.
`);
  process.exit(0);
}

const portArg = process.argv.indexOf("--port");
const explicitPort = portArg !== -1 ? parseInt(process.argv[portArg + 1], 10) : PORT;

const JSON_MODE = process.argv.includes("--json");

console.log("");
console.log("  tcc-viewer");
console.log("  Reading TCC databases...");
console.log("");

const entries = readAllTCC();

if (entries.length === 0) {
  console.log("  No entries found. The TCC databases may require elevated permissions.");
  console.log("  Try: sudo tcc-viewer");
  process.exit(1);
}

console.log(`  Found ${entries.length} entries`);

if (JSON_MODE) {
  console.log(JSON.stringify(entries, null, 2));
  process.exit(0);
}

const jsonData = JSON.stringify(entries);

const server = Bun.serve({
  port: explicitPort,
  fetch(req) {
    const url = new URL(req.url);

    if (url.pathname === "/api/entries") {
      return new Response(jsonData, {
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(html, {
      headers: { "Content-Type": "text/html" },
    });
  },
});

const address = `http://localhost:${server.port}`;
console.log(`  Serving at ${address}`);
console.log("");

if (!NO_OPEN) {
  Bun.spawn(["open", address]);
}

console.log("  Press Ctrl+C to stop");
console.log("");
