import { createRequire } from "node:module";
import type { PluginManifest } from "../api/index.js";
import stats from "../plugins/command-stats/index.mjs";
import dir from "../plugins/command-dir/index.mjs";
import box from "../plugins/box/index.mjs";
import boxLabel from "../plugins/tree-box-label/index.mjs";
import star from "../plugins/tree-star/index.mjs";
import { startCli } from "./startCli.js";

const require = createRequire(import.meta.url);
await startCli([
  { plugin: stats, manifest: require("../../../src/plugins/command-stats/package.json") as PluginManifest },
  { plugin: dir, manifest: require("../../../src/plugins/command-dir/package.json") as PluginManifest },
  { plugin: box, manifest: require("../../../src/plugins/box/package.json") as PluginManifest },
  { plugin: boxLabel, manifest: require("../../../src/plugins/tree-box-label/package.json") as PluginManifest },
  { plugin: star, manifest: require("../../../src/plugins/tree-star/package.json") as PluginManifest },
]);
