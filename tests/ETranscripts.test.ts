import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";

const root = resolve(__dirname, "../..");
const transcript = join(root, "doc/transcript");
const codeEntry = join(root, "dist/src/assembly/command-plugins-main.mjs");
const configEntry = join(root, "dist/src/main.js");
const pluginConfig = join(root, "plugins.config.json");
const emptyConfig = join(transcript, "plugins.empty.json");

function body(stdout: string): string {
  return stdout.slice(stdout.indexOf("\n") + 1).replaceAll("svg> ", "").replace(/^\n+|\n+$/g, "");
}

function expected(name: string): string {
  return readFileSync(join(transcript, name), "utf8").replace(/\r\n/g, "\n").replace(/^\n+|\n+$/g, "");
}

function run(entry: string, args: readonly string[], cwd: string, input: string) {
  const logs = mkdtempSync(join(tmpdir(), "svg-e-out-"));
  const result = spawnSync(process.execPath, [entry, ...args], { cwd, input, encoding: "utf8" });
  writeFileSync(join(logs, "stdout.log"), result.stdout);
  writeFileSync(join(logs, "stderr.log"), result.stderr);
  assert.equal(result.status, 0, result.stderr);
  return result;
}

function fixture(includeOther = false): string {
  const cwd = mkdtempSync(join(tmpdir(), "svg-e-cwd-"));
  mkdirSync(join(cwd, "docs"));
  writeFileSync(join(cwd, ".hidden"), "");
  writeFileSync(join(cwd, "demo.svg"), '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"/>');
  if (includeOther) copyFileSync(join(transcript, "other.svg"), join(cwd, "other.svg"));
  return cwd;
}

function courseDirectory(): string {
  const cwd = mkdtempSync(join(tmpdir(), "svg-e-course-dir-"));
  mkdirSync(join(cwd, "docs"));
  writeFileSync(join(cwd, "docs", "nested.txt"), "not listed\n");
  mkdirSync(join(cwd, "plugins"));
  writeFileSync(join(cwd, "plugins", "ignored.txt"), "not listed\n");
  writeFileSync(join(cwd, "demo.svg"), "<svg xmlns=\"http://www.w3.org/2000/svg\"/>\n");
  writeFileSync(join(cwd, "package.json"), "{}\n");
  return cwd;
}

function emptyDirectory(): string {
  return mkdtempSync(join(tmpdir(), "svg-e-empty-"));
}

function bothAssemblies(cwd: string, input: string, label: string): string {
  const code = run(codeEntry, [], cwd, input);
  const configured = run(configEntry, ["--config", pluginConfig], cwd, input);
  assert.equal(configured.stdout, code.stdout, label);
  assert.equal(configured.stderr, code.stderr, label);
  return body(code.stdout);
}

test("Phase 1 §6 matches builtins and empty config, and differs from plugin assembly only by labels", () => {
  const input = readFileSync(join(transcript, "cli-1.txt"), "utf8");
  const cwd = fixture(true);
  try {
    const builtin = run(configEntry, [], cwd, input);
    const empty = run(configEntry, ["--config", emptyConfig], cwd, input);
    assert.equal(builtin.stdout, empty.stdout);
    assert.equal(body(builtin.stdout), expected("cli-1.expected.txt"));
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

test("Phase 1, box, and stats/dir sessions are byte-identical under both assemblies", () => {
  const cases = [
    { file: "cli-1.txt", expectedName: "cli-1.plugins.expected.txt", other: true },
    { file: "cli-1-box.txt", expectedName: "cli-1-box.expected.txt", other: false },
    { file: "b-commands.txt", expectedName: "b-commands.expected.txt", other: false },
  ] as const;

  for (const session of cases) {
    const input = readFileSync(join(transcript, session.file), "utf8");
    const cwd = fixture(session.other);
    try {
      const code = run(codeEntry, [], cwd, input);
      const configured = run(configEntry, ["--config", pluginConfig], cwd, input);
      assert.equal(configured.stdout, code.stdout, session.file);
      assert.equal(configured.stderr, code.stderr, session.file);
      assert.equal(body(code.stdout), expected(session.expectedName), session.file);
    } finally {
      rmSync(cwd, { recursive: true, force: true });
    }
  }
});

test("course example sessions match under both assemblies", () => {
  const cases = [
    { file: "course-stats.txt", expectedName: "course-stats.expected.txt", cwd: emptyDirectory },
    { file: "course-n1.txt", expectedName: "course-n1.expected.txt", cwd: emptyDirectory },
    { file: "course-rect-label.txt", expectedName: "course-rect-label.expected.txt", cwd: emptyDirectory },
    { file: "course-tree-labels.txt", expectedName: "course-tree-labels.expected.txt", cwd: emptyDirectory },
    { file: "course-dir-empty.txt", expectedName: "course-dir-empty.expected.txt", cwd: emptyDirectory },
    { file: "course-dir.txt", expectedName: "course-dir.expected.txt", cwd: courseDirectory },
  ] as const;

  for (const session of cases) {
    const input = readFileSync(join(transcript, session.file), "utf8");
    const cwd = session.cwd();
    try {
      assert.equal(bothAssemblies(cwd, input, session.file), expected(session.expectedName), session.file);
    } finally {
      rmSync(cwd, { recursive: true, force: true });
    }
  }
});

test("an unreadable working directory reports the course error and still accepts init", () => {
  const cwd = emptyDirectory();
  const path = realpathSync(cwd);
  const input = readFileSync(join(transcript, "course-dir-fail.txt"), "utf8");
  chmodSync(cwd, 0o111);
  try {
    assert.equal(
      bothAssemblies(cwd, input, "course-dir-fail.txt"),
      `error: cannot read directory: ${path}\ncanvas 800x600 created`,
    );
  } finally {
    chmodSync(cwd, 0o700);
    rmSync(cwd, { recursive: true, force: true });
  }
});

test("plugin-free cli-1 matches the final tag except the plain set undo line", () => {
  const source = mkdtempSync(join(tmpdir(), "svg-final-src-"));
  try {
    const archived = spawnSync("git", ["archive", "final"], { cwd: root });
    assert.equal(archived.status, 0, archived.stderr.toString());
    const extracted = spawnSync("tar", ["-x", "-C", source], { input: archived.stdout });
    assert.equal(extracted.status, 0, extracted.stderr.toString());
    writeFileSync(join(source, "tsconfig.cli.json"), JSON.stringify({
      compilerOptions: {
        rootDir: ".",
        outDir: "dist",
        module: "NodeNext",
        moduleResolution: "NodeNext",
        target: "ES2022",
        types: ["node"],
        strict: true,
        noUncheckedIndexedAccess: true,
        noImplicitOverride: true,
        noImplicitReturns: true,
        noFallthroughCasesInSwitch: true,
        skipLibCheck: true,
        typeRoots: [join(root, "node_modules/@types")],
      },
      include: ["src/**/*.ts"],
    }));
    const compiled = spawnSync(process.execPath, [
      join(root, "node_modules/typescript/bin/tsc"),
      "-p",
      join(source, "tsconfig.cli.json"),
    ], { encoding: "utf8" });
    assert.equal(compiled.status, 0, compiled.stdout + compiled.stderr);

    const input = readFileSync(join(transcript, "cli-1.txt"), "utf8");
    const currentDir = fixture(true);
    const finalDir = fixture(true);
    try {
      const current = run(configEntry, [], currentDir, input);
      const baseline = run(join(source, "dist/src/main.js"), [], finalDir, input);
      const currentLines = body(current.stdout).split("\n");
      const finalLines = body(baseline.stdout).split("\n");
      assert.equal(currentLines.length, finalLines.length);
      assert.deepEqual(
        currentLines.flatMap((line, index) => line === finalLines[index] ? [] : [[finalLines[index], line]]),
        [[
          'undid: text#title updated: text="My Diagram v2"',
          'text#title updated: text="My Diagram"',
        ]],
      );
      assert.equal(body(current.stdout), expected("cli-1.expected.txt"));
    } finally {
      rmSync(currentDir, { recursive: true, force: true });
      rmSync(finalDir, { recursive: true, force: true });
    }
  } finally {
    rmSync(source, { recursive: true, force: true });
  }
});
