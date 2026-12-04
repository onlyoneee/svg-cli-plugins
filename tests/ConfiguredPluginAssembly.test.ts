import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";

const root = resolve(__dirname, "../..");
const configEntry = join(root, "dist/src/main.js");
const codeEntry = join(root, "dist/src/assembly/command-plugins-main.mjs");

function run(cwd: string, input: string, entry: string, config?: string) {
  const result = spawnSync(process.execPath, [entry, ...(config ? ["--config", config] : [])], { cwd, input });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr.toString());
  return { stdout: result.stdout, stderr: result.stderr };
}

function fixture(t: { after(fn: () => void): void }): string {
  const path = mkdtempSync(join(tmpdir(), "svg-d-"));
  t.after(() => rmSync(path, { recursive: true, force: true }));
  return path;
}

function plugin(path: string, name: string, source: string, decorators: string[] = []): void {
  mkdirSync(path, { recursive: true });
  writeFileSync(join(path, "package.json"), JSON.stringify({
    name, main: "index.mjs", contributes: { decorators },
  }));
  writeFileSync(join(path, "index.mjs"), source);
}

function register(name: string, label = name): string {
  return `ctx.decorators.register({name: ${JSON.stringify(name)}, decorate: () => ${JSON.stringify(label)}});`;
}

test("production loader reports individual failures in order and leaves only committed plugins", (t) => {
  const path = fixture(t);
  const cwd = join(path, "cwd");
  mkdirSync(cwd);
  const config = join(path, "plugins.json");
  plugin(join(path, "disabled"), "disabled", 'throw new Error("disabled was imported");');
  plugin(join(path, "node_modules", "first"), "first",
    'export default { async activate(ctx, options) { await Promise.resolve(); ' +
    'ctx.decorators.register({ name: "shared", decorate: () => options.label }); } };', ["shared"]);
  plugin(join(path, "no-default"), "no-default", "export const named = true;");
  plugin(join(path, "dependency"), "dependency", 'import "./nonexistent.mjs";');
  plugin(join(path, "mismatch"), "mismatch", `export default { activate(ctx) { ${register("ghost")} } };`, ["other"]);
  plugin(join(path, "throws"), "throws",
    `export default { activate(ctx) { ${register("partial")} throw new Error("boom"); } };`, ["partial"]);
  plugin(join(path, "duplicate-local"), "duplicate-local",
    `export default { activate(ctx) { ${register("local")} ${register("local")} } };`, ["local"]);
  plugin(join(path, "duplicate-live"), "duplicate-live",
    `export default { activate(ctx) { ${register("before-duplicate")} ${register("shared")} } };`,
    ["before-duplicate", "shared"]);
  plugin(join(path, "last"), "last", `export default { activate(ctx) { ${register("last", "LAST")} } };`, ["last"]);
  writeFileSync(config, JSON.stringify({
    plugins: [
      { module: "./disabled", enabled: false },
      { module: "first", options: { label: "FIRST" } },
      ...["missing", "no-default", "dependency", "mismatch", "throws", "duplicate-local", "duplicate-live", "last"]
        .map((name) => ({ module: "./" + name })),
    ],
  }));

  const { stdout, stderr } = run(cwd, "init\ntree\n", configEntry, config);
  assert.match(stdout.toString(), /svg \(800x600\) FIRST LAST/);
  const errors = stderr.toString().trim().split(/\r?\n/);
  assert.equal(errors.length, 7);
  assert.equal(errors[0], "error: plugin not found: ./missing");
  assert.equal(errors[1], "error: plugin has no default export: ./no-default");
  assert.match(errors[2]!, /^error: plugin failed to activate: dependency \(.*nonexistent\.mjs/);
  assert.match(errors[3]!, /^error: plugin manifest mismatch: mismatch \(declared: .*other.*registered: .*ghost/);
  assert.equal(errors[4], "error: plugin failed to activate: throws (boom)");
  assert.equal(errors[5], "error: duplicate registration: decorators/local");
  assert.equal(errors[6], "error: duplicate registration: decorators/shared");
});

test("invalid configuration starts only builtins and validates every entry before importing", (t) => {
  const cwd = fixture(t);
  const config = join(cwd, "plugins.json");
  const baseline = run(cwd, "init\ntree\nhelp\n", configEntry);
  for (const invalid of ["{", '{"plugins":{}}', '{"plugins":[{"module":"./missing"},{"module":"x","enabled":0}]}']) {
    writeFileSync(config, invalid);
    const result = run(cwd, "init\ntree\nhelp\n", configEntry, config);
    assert.deepEqual(result.stdout, baseline.stdout);
    assert.equal(result.stderr.toString().trim(), "error: invalid plugin config");
  }
});

test("real CLI code and config assembly produce identical bytes with commands and dirty labels", (t) => {
  const cwd = fixture(t);
  mkdirSync(join(cwd, "docs"));
  writeFileSync(join(cwd, ".hidden"), "");
  const input = readFileSync(join(root, "doc/transcript/b-commands.txt"), "utf8") + "\ncreate rect x 0 0 20 30\ntree\n";
  const code = run(cwd, input, codeEntry);
  const configured = run(cwd, input, configEntry, join(root, "plugins.config.json"));
  assert.deepEqual(configured, code);
  assert.equal(code.stderr.length, 0);
  assert.match(code.stdout.toString(), /rect#x[^\r\n]* \*/);

  const config = join(cwd, "empty.json");
  writeFileSync(config, '{"plugins":[]}');
  const basic = "init\ncreate rect r 1 2 3 4\ntree\nundo\ntree\n";
  assert.deepEqual(run(cwd, basic, configEntry, config), run(cwd, basic, configEntry));
});
