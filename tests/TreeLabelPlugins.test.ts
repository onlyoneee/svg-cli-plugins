import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { CliApplication } from "../src/cli/CliApplication.js";
import { GroupShape } from "../src/model/shapes/GroupShape.js";

test("dirty labels follow saved content through edits, saves, undo, redo and reload", async (t) => {
  const star = (await import("../src/plugins/tree-star/index.mjs")).default;
  const cli = new CliApplication([star]);
  const other = new CliApplication([star]);
  const folder = mkdtempSync(join(tmpdir(), "svg-dirty-"));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const file = join(folder, "saved.svg");
  const command = (input: string) => {
    const output = cli.executeLine(input);
    assert.ok(output !== null && !output.startsWith("error:"), String(output));
    return output;
  };
  command("init");
  assert.equal(command("tree"), "svg (800x600)");
  command("create g group");
  command("create rect r 1 2 3 4 in group");
  assert.equal(command("tree").split("\n").filter((line) => line.endsWith(" *")).length, 3);
  assert.match(cli.executeLine(`save "${join(folder, "missing", "saved.svg")}"`)!, /^error:/);
  assert.match(command("tree"), /^svg \(800x600\) \*/);
  command(`save "${file}"`);
  const clean = command("tree");
  assert.doesNotMatch(clean, / \*/);
  command("set r fill red");
  const dirty = command("tree");
  assert.equal(dirty.split("\n").filter((line) => line.endsWith(" *")).length, 3);
  assert.match(command("tree group"), /^g#group \*/);
  command("undo");
  assert.equal(command("tree"), clean);
  command("redo");
  assert.equal(command("tree"), dirty);
  assert.match(cli.executeLine("set r bogus red")!, /^error:/);
  assert.equal(command("tree"), dirty);
  command(`read "${file}"`);
  assert.equal(command("tree"), clean);
  command("delete r");
  assert.match(command("tree"), /g#group \*/);
  command("undo");
  assert.equal(command("tree"), clean);
  command("canvas 900 600");
  assert.match(command("tree"), /^svg \(900x600\) \*/);
  other.executeLine("init");
  assert.equal(other.executeLine("tree"), "svg (800x600)");
  command("init");
  assert.equal(command("tree"), "svg (800x600)");
});

test("box label uses public kind, and appears before the star when registered first", async () => {
  class BoxFixture extends GroupShape {
    public override get kind(): string { return "box"; }
  }
  const boxLabel = (await import("../src/plugins/tree-box-label/index.mjs")).default;
  const star = (await import("../src/plugins/tree-star/index.mjs")).default;
  for (const plugins of [[], [boxLabel], [star], [boxLabel, star], [star, boxLabel]]) {
    const cli = new CliApplication(plugins);
    cli.executeLine("init");
    cli.executeLine("create g ordinary");
    cli.currentDocument()!.add(new BoxFixture("n1"));
    const box = cli.executeLine("tree n1");
    assert.equal(box, ["g#n1", ...plugins.map((plugin) => plugin === boxLabel ? "(box)" : "*")].join(" "));
    assert.doesNotMatch(cli.executeLine("tree ordinary")!, /\(box\)/);
  }
});
