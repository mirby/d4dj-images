#!/usr/bin/env node
// Copies event art from a local miyu-next asset folder into this repo:
//   <source>/<server>/ondemand/event/event_N/{banner_event.png,title_logo.png,background.jpg}
//   -> events/<server>/N/ (same file names)
//
// Files are copied, never moved: the source folder is left as it is. A file that is already
// here with the same contents is skipped, so running it again only picks up new or changed art.
// Nothing in events/ is ever deleted.
//
// Usage:
//   node tools/copy-event-art.mjs [--dry-run] [--server jp|en] [--source <assets folder>]
//
// --source defaults to ../miyu-next/assets next to this repo.

import { createHash } from "node:crypto";
import { copyFile, mkdir, readdir, readFile, stat } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const FILES = ["banner_event.png", "title_logo.png", "background.jpg"];
const SERVERS = ["jp", "en"];
// The game uses this id for a placeholder event; it is not a real event.
const PLACEHOLDER_ID = "2147483647";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const parseArgs = (argv) => {
  const options = { dryRun: false, servers: SERVERS, source: resolve(repoRoot, "../miyu-next/assets") };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dry-run") options.dryRun = true;
    else if (arg === "--server") {
      const server = argv[++i];
      if (!SERVERS.includes(server)) throw new Error(`--server must be one of: ${SERVERS.join(", ")}`);
      options.servers = [server];
    } else if (arg === "--source") {
      if (!argv[i + 1]) throw new Error("--source needs a folder");
      options.source = resolve(argv[++i]);
    } else if (arg === "--help" || arg === "-h") {
      console.log("Usage: node tools/copy-event-art.mjs [--dry-run] [--server jp|en] [--source <assets folder>]");
      process.exit(0);
    } else throw new Error(`Unknown option: ${arg}`);
  }
  return options;
};

const exists = (path) => stat(path).then(() => true, () => false);

const sameContents = async (a, b) => {
  const [sa, sb] = await Promise.all([stat(a), stat(b)]);
  if (sa.size !== sb.size) return false;
  const hash = async (path) => createHash("sha256").update(await readFile(path)).digest("hex");
  return (await hash(a)) === (await hash(b));
};

const eventIds = async (eventRoot) => (await readdir(eventRoot, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => /^event_(\d+)$/.exec(entry.name)?.[1])
  .filter((id) => id && id !== PLACEHOLDER_ID)
  .sort((a, b) => Number(a) - Number(b));

const copyServer = async (server, { source, dryRun }) => {
  const eventRoot = join(source, server, "ondemand", "event");
  if (!(await exists(eventRoot))) throw new Error(`Not found: ${eventRoot}`);

  const counts = { copied: 0, updated: 0, unchanged: 0 };
  const missing = [];
  const ids = await eventIds(eventRoot);

  for (const id of ids) {
    const targetDir = join(repoRoot, "events", server, id);
    for (const file of FILES) {
      const from = join(eventRoot, `event_${id}`, file);
      const to = join(targetDir, file);
      if (!(await exists(from))) {
        missing.push(`${id}/${file}`);
        continue;
      }
      const there = await exists(to);
      if (there && await sameContents(from, to)) {
        counts.unchanged += 1;
        continue;
      }
      if (!dryRun) {
        await mkdir(targetDir, { recursive: true });
        await copyFile(from, to);
      }
      counts[there ? "updated" : "copied"] += 1;
      if (dryRun) console.log(`${there ? "would update" : "would copy "} events/${server}/${id}/${file}`);
    }
  }

  const verb = dryRun ? "would be " : "";
  console.log(
    `${server}: ${ids.length} events (${ids[0]}-${ids[ids.length - 1]}); ` +
    `${counts.copied} ${verb}copied, ${counts.updated} ${verb}updated, ${counts.unchanged} unchanged`,
  );
  if (missing.length > 0) console.log(`${server}: not in the source: ${missing.join(", ")}`);
};

const main = async () => {
  const options = parseArgs(process.argv.slice(2));
  console.log(`Source: ${options.source}${options.dryRun ? " (dry run, nothing is written)" : ""}`);
  for (const server of options.servers) await copyServer(server, options);
};

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
