import { spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const transcript = join(root, "doc/transcript");
const stage = join(transcript, "_stage");
const codeEntry = join(root, "dist/src/assembly/command-plugins-main.mjs");
const configEntry = join(root, "dist/src/main.js");
const pluginConfig = join(root, "plugins.config.json");

rmSync(stage, { recursive: true, force: true });
mkdirSync(stage, { recursive: true });

function body(stdout: string): string {
  return stdout.slice(stdout.indexOf("\n") + 1).replaceAll("svg> ", "").replace(/^\n+|\n+$/g, "") + "\n";
}

function run(entry: string, args: string[], cwd: string, input: string) {
  return spawnSync(process.execPath, [entry, ...args], { cwd, input, encoding: "utf8" });
}

function courseDir(cwd: string): void {
  mkdirSync(join(cwd, "docs"));
  writeFileSync(join(cwd, "docs", "nested.txt"), "not listed\n");
  mkdirSync(join(cwd, "plugins"));
  writeFileSync(join(cwd, "plugins", "ignored.txt"), "not listed\n");
  writeFileSync(join(cwd, "demo.svg"), "<svg xmlns=\"http://www.w3.org/2000/svg\"/>\n");
  writeFileSync(join(cwd, "package.json"), "{}\n");
}

const sessions = [
  "course-stats.txt",
  "course-n1.txt",
  "course-n1-1-create.txt",
  "course-n1-2-fill.txt",
  "course-n1-3-label.txt",
  "course-n1-4-undo-label.txt",
  "course-n1-5-redo-label.txt",
  "course-n1-6-undo-fill.txt",
  "course-rect-label.txt",
  "course-tree-labels.txt",
  "course-dir.txt",
  "course-dir-empty.txt",
  "cli-1.txt",
  "cli-1-box.txt",
];

for (const file of sessions) {
  const input = readFileSync(join(transcript, file), "utf8");
  const cwdA = mkdtempSync(join(tmpdir(), "svg-cap-a-"));
  const cwdB = mkdtempSync(join(tmpdir(), "svg-cap-b-"));
  try {
    if (file === "course-dir.txt") {
      courseDir(cwdA);
      courseDir(cwdB);
    }
    if (file === "cli-1.txt") {
      copyFileSync(join(transcript, "other.svg"), join(cwdA, "other.svg"));
      copyFileSync(join(transcript, "other.svg"), join(cwdB, "other.svg"));
    }
    const code = run(codeEntry, [], cwdA, input);
    const configured = run(configEntry, ["--config", pluginConfig], cwdB, input);
    const name = file.replace(/\.txt$/, "");
    const dir = join(stage, name);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "body.txt"), body(code.stdout));
    writeFileSync(join(dir, "stderr.txt"), code.stderr);
    writeFileSync(join(dir, "status.txt"), `A ${code.status}\nB ${configured.status}\n`);
    if (code.stdout !== configured.stdout || code.stderr !== configured.stderr) {
      writeFileSync(join(dir, "MISMATCH.txt"), "assemblies differ\n");
      writeFileSync(join(dir, "b-stdout.txt"), configured.stdout);
    }
    for (const cwd of [cwdA]) {
      for (const entry of readdirSync(cwd)) {
        if (entry.endsWith(".svg")) copyFileSync(join(cwd, entry), join(dir, entry));
      }
    }
    console.log(`\n===== ${name} status A=${code.status} B=${configured.status} match=${code.stdout === configured.stdout} =====`);
    console.log(body(code.stdout));
  } finally {
    rmSync(cwdA, { recursive: true, force: true });
    rmSync(cwdB, { recursive: true, force: true });
  }
}

const failInput = readFileSync(join(transcript, "course-dir-fail.txt"), "utf8");
const failDir = mkdtempSync(join(tmpdir(), "svg-cap-fail-"));
try {
  chmodSync(failDir, 0);
  const failed = run(codeEntry, [], failDir, failInput);
  const dir = join(stage, "course-dir-fail");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "body.txt"), body(failed.stdout));
  writeFileSync(join(dir, "stderr.txt"), failed.stderr);
  writeFileSync(join(dir, "status.txt"), String(failed.status));
  writeFileSync(join(dir, "cwd.txt"), failDir);
  console.log(`\n===== course-dir-fail status=${failed.status} cwd=${failDir} =====`);
  console.log(body(failed.stdout));
  console.log("STDERR", failed.stderr);
} finally {
  chmodSync(failDir, 0o700);
  rmSync(failDir, { recursive: true, force: true });
}
