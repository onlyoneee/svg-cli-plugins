import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const transcript = join(root, "doc/transcript");
const logs = mkdtempSync(join(tmpdir(), "svg-e-logs-"));
const codeEntry = join(root, "dist/src/assembly/command-plugins-main.mjs");
const configEntry = join(root, "dist/src/main.js");
const pluginConfig = join(root, "plugins.config.json");
const emptyConfig = join(transcript, "plugins.empty.json");

function body(stdout) {
  return stdout.slice(stdout.indexOf("\n") + 1).replaceAll("svg> ", "").replace(/^\n+|\n+$/g, "");
}

function run(entry, args, cwd, input) {
  const result = spawnSync(process.execPath, [entry, ...args], { cwd, input, encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error(`${entry} ${args.join(" ")}\n${result.stderr}`);
  }
  return result;
}

function write(name, text) {
  writeFileSync(join(transcript, name), text.endsWith("\n") ? text : `${text}\n`);
}

function sessionCwd(name, { includeOther = false } = {}) {
  const cwd = mkdtempSync(join(tmpdir(), `svg-e-${name}-`));
  mkdirSync(join(cwd, "docs"));
  writeFileSync(join(cwd, ".hidden"), "");
  writeFileSync(join(cwd, "demo.svg"), '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"/>');
  if (includeOther) copyFileSync(join(transcript, "other.svg"), join(cwd, "other.svg"));
  return cwd;
}

function compare(label, left, right) {
  if (left === right) {
    console.log(`ok  ${label}`);
    return;
  }
  console.error(`FAIL ${label}`);
  process.exitCode = 1;
}

const cli1 = readFileSync(join(transcript, "cli-1.txt"), "utf8");
const box = readFileSync(join(transcript, "cli-1-box.txt"), "utf8");
const commands = readFileSync(join(transcript, "b-commands.txt"), "utf8");

const phase1Cwd = sessionCwd("phase1", { includeOther: true });
const builtin = run(configEntry, [], phase1Cwd, cli1);
const empty = run(configEntry, ["--config", emptyConfig], phase1Cwd, cli1);
compare("Phase 1 builtins vs empty config (full stdout)", builtin.stdout, empty.stdout);
write("cli-1.expected.txt", body(builtin.stdout));
writeFileSync(join(logs, "cli-1-builtin.log"), builtin.stdout);
copyFileSync(join(phase1Cwd, "demo.svg"), join(transcript, "demo.svg"));

const dualCwd = sessionCwd("dual", { includeOther: true });
const dualCode = run(codeEntry, [], dualCwd, cli1);
const dualConfig = run(configEntry, ["--config", pluginConfig], dualCwd, cli1);
compare("Phase 1 session dual assembly (full stdout)", dualCode.stdout, dualConfig.stdout);
write("cli-1.plugins.expected.txt", body(dualCode.stdout));
writeFileSync(join(logs, "cli-1-code.log"), dualCode.stdout);
writeFileSync(join(logs, "cli-1-config.log"), dualConfig.stdout);

const boxCwd = sessionCwd("box");
const boxCode = run(codeEntry, [], boxCwd, box);
const boxConfig = run(configEntry, ["--config", pluginConfig], boxCwd, box);
compare("box session dual assembly (full stdout)", boxCode.stdout, boxConfig.stdout);
write("cli-1-box.expected.txt", body(boxCode.stdout));
writeFileSync(join(logs, "cli-1-box-code.log"), boxCode.stdout);
writeFileSync(join(logs, "cli-1-box-config.log"), boxConfig.stdout);
copyFileSync(join(boxCwd, "flowchart-box.svg"), join(transcript, "flowchart-box.svg"));

const dirCwd = sessionCwd("dir");
const dirCode = run(codeEntry, [], dirCwd, commands);
const dirConfig = run(configEntry, ["--config", pluginConfig], dirCwd, commands);
compare("stats/dir session dual assembly (full stdout)", dirCode.stdout, dirConfig.stdout);
writeFileSync(join(logs, "b-commands-code.log"), dirCode.stdout);
writeFileSync(join(logs, "b-commands-config.log"), dirConfig.stdout);
compare("stats/dir body vs b-commands.expected.txt", body(dirCode.stdout) + "\n",
  readFileSync(join(transcript, "b-commands.expected.txt"), "utf8").replace(/\r\n/g, "\n"));

console.log(`logs written outside cwd: ${logs}`);
for (const cwd of [phase1Cwd, dualCwd, boxCwd, dirCwd]) rmSync(cwd, { recursive: true, force: true });
