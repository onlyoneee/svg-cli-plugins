import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const baselineRef = process.argv[2] ?? "final";
const headRef = process.argv[3] ?? "HEAD";
const outDir = join(root, "docs/metrics");

const exclude = [
  /^node_modules\//,
  /^dist\//,
  /(^|\/)\.DS_Store$/,
  /(^|\/)\._/,
  /^docs\/metrics\//,
];

const source = /\.(ts|mts|js|mjs)$/;

function git(args, encoding = "utf8") {
  return execFileSync("git", ["-c", "core.quotepath=false", ...args], {
    cwd: root,
    encoding,
    maxBuffer: 32 * 1024 * 1024,
  });
}

function trackedFiles(ref) {
  return git(["ls-tree", "-r", "--name-only", ref])
    .split("\n")
    .filter(Boolean)
    .filter((path) => !exclude.some((pattern) => pattern.test(path)));
}

function show(ref, path) {
  try {
    return git(["show", `${ref}:${path}`]);
  } catch {
    return "";
  }
}

function classify(path) {
  if (path.startsWith("src/plugins/")) return "plugin";
  if (
    path.startsWith("src/assembly/")
    || path === "src/main.ts"
    || path === "plugins.config.json"
    || path === "examples/command-plugins.config.json"
  ) {
    return "assembly";
  }
  if (
    path.startsWith("src/api/")
    || path.startsWith("src/core/")
    || path.startsWith("src/model/")
    || path.startsWith("src/commands/")
    || path.startsWith("src/cli/")
    || path.startsWith("src/persistence/")
    || path.startsWith("src/errors/")
    || path.startsWith("src/builtins/")
  ) {
    return "kernel";
  }
  if (path.startsWith("tests/")) return "test";
  if (
    path.startsWith("doc/")
    || path.startsWith("src/doc/")
    || path === "README.md"
  ) {
    return "doc";
  }
  return "other";
}

function responsibility(path, category) {
  const roles = {
    kernel: "CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现",
    assembly: "装配处：插件实例化、配置加载与进程入口",
    plugin: "可选插件：命令、图形、属性或树标签扩展",
    test: "测试",
    doc: "设计与过程文档",
    other: "工程元数据",
  };
  if (path.startsWith("src/plugins/command-stats/")) return "stats 命令插件";
  if (path.startsWith("src/plugins/command-dir/")) return "dir 命令插件与目录适配器";
  if (path.startsWith("src/plugins/box/")) return "box 图形与 fill/label 属性插件";
  if (path.startsWith("src/plugins/tree-box-label/")) return "树标签 (box)";
  if (path.startsWith("src/plugins/tree-star/")) return "树标签 modified-star";
  if (path.startsWith("src/core/")) return "扩展点调用机制与插件激活事务";
  if (path.startsWith("src/api/")) return "插件可依赖的公开接口";
  if (path.startsWith("src/builtins/")) return "Phase 1 内置命令与六种图形的默认装配";
  if (path.startsWith("src/assembly/")) return "代码装配与配置加载器";
  return roles[category];
}

function lineCount(text) {
  if (text === "") return 0;
  return text.replace(/\n$/, "").split("\n").length;
}

function stripNoise(text) {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/(^|[^:])\/\/.*$/gm, "$1")
    .replace(/`(?:\\.|[^`\\])*`/g, " ")
    .replace(/'(?:\\.|[^'\\])*'/g, " ")
    .replace(/"(?:\\.|[^"\\])*"/g, " ");
}

function complexity(text) {
  if (text === "") return { functions: 0, decisions: 0, total: 0 };
  const body = stripNoise(text);
  const count = (pattern) => (body.match(pattern) ?? []).length;
  const functions = count(/\bfunction\b/g) + count(/\b=>\b/g) + count(/\bclass\b/g);
  const decisions =
    count(/\bif\b/g)
    + count(/\bfor\b/g)
    + count(/\bwhile\b/g)
    + count(/\bcase\b/g)
    + count(/\bcatch\b/g)
    + count(/\?/g)
    + count(/&&/g)
    + count(/\|\|/g)
    + count(/\?\?/g);
  return { functions, decisions, total: functions + decisions };
}

function emptyStats() {
  return { files: 0, lines: 0, functions: 0, decisions: 0, total: 0 };
}

function add(target, file) {
  target.files += 1;
  target.lines += file.headLines;
  target.functions += file.headComplexity.functions;
  target.decisions += file.headComplexity.decisions;
  target.total += file.headComplexity.total;
}

const baselineSha = git(["rev-parse", `${baselineRef}^{commit}`]).trim();
const headSha = git(["rev-parse", `${headRef}^{commit}`]).trim();
const baselineFiles = new Set(trackedFiles(baselineRef));
const headFiles = new Set(trackedFiles(headRef));
const paths = [...new Set([...baselineFiles, ...headFiles])].sort();

const rows = paths.map((path) => {
  const category = classify(path);
  const baselineText = baselineFiles.has(path) ? show(baselineRef, path) : "";
  const headText = headFiles.has(path) ? show(headRef, path) : "";
  const isSource = source.test(path);
  return {
    path,
    category,
    responsibility: responsibility(path, category),
    change: !baselineFiles.has(path) ? "added" : !headFiles.has(path) ? "deleted" : "kept",
    baselineLines: lineCount(baselineText),
    headLines: lineCount(headText),
    baselineComplexity: isSource ? complexity(baselineText) : { functions: 0, decisions: 0, total: 0 },
    headComplexity: isSource ? complexity(headText) : { functions: 0, decisions: 0, total: 0 },
  };
});

const categories = ["kernel", "assembly", "plugin", "test", "doc", "other"];
const split = Object.fromEntries(categories.map((name) => [name, {
  baseline: emptyStats(),
  head: emptyStats(),
}]));

for (const row of rows) {
  const bucket = split[row.category];
  if (row.change !== "added") {
    bucket.baseline.files += 1;
    bucket.baseline.lines += row.baselineLines;
    bucket.baseline.functions += row.baselineComplexity.functions;
    bucket.baseline.decisions += row.baselineComplexity.decisions;
    bucket.baseline.total += row.baselineComplexity.total;
  }
  if (row.change !== "deleted") add(bucket.head, row);
}

const cliCategories = ["kernel", "assembly", "plugin"];
function sum(side) {
  return cliCategories.reduce((acc, name) => {
    const item = split[name][side];
    acc.files += item.files;
    acc.lines += item.lines;
    acc.functions += item.functions;
    acc.decisions += item.decisions;
    acc.total += item.total;
    return acc;
  }, emptyStats());
}

const baselineCli = sum("baseline");
const headCli = sum("head");

const payload = {
  generatedBy: "scripts/generate-metrics.mjs",
  baseline: { ref: baselineRef, sha: baselineSha },
  head: { ref: headRef, sha: headSha },
  excludes: ["node_modules/", "dist/", "docs/metrics/", ".DS_Store"],
  notes: [
    "CLI 增量按内核 / 装配处 / 插件三类统计；测试与文档另列，不计入这三类行数。",
    "本仓库无 VSCode 扩展源码，故无单独扩展增量。",
    "圈复杂度为去注释和字符串后的决策点数近似：函数/箭头/class 各计 1，加上 if/for/while/case/catch/?/&&/||/??。",
  ],
  cli: { baseline: baselineCli, head: headCli, delta: {
    files: headCli.files - baselineCli.files,
    lines: headCli.lines - baselineCli.lines,
    functions: headCli.functions - baselineCli.functions,
    decisions: headCli.decisions - baselineCli.decisions,
    total: headCli.total - baselineCli.total,
  } },
  categories: split,
  files: rows.map((row) => ({
    path: row.path,
    category: row.category,
    responsibility: row.responsibility,
    change: row.change,
    baselineLines: row.baselineLines,
    headLines: row.headLines,
    lineDelta: row.headLines - row.baselineLines,
    baselineComplexity: row.baselineComplexity.total,
    headComplexity: row.headComplexity.total,
    complexityDelta: row.headComplexity.total - row.baselineComplexity.total,
  })),
};

function table(headers, lines) {
  return [
    `| ${headers.join(" | ")} |`,
    `| ${headers.map(() => "---").join(" | ")} |`,
    ...lines.map((cells) => `| ${cells.join(" | ")} |`),
  ].join("\n");
}

const summary = `# CLI 指标（由脚本生成）

- 脚本：\`scripts/generate-metrics.mjs\`
- 基线：\`${baselineRef}\` (\`${baselineSha}\`)
- 对比：\`${headRef}\` (\`${headSha}\`)
- 排除：\`node_modules/\`、\`dist/\`、\`docs/metrics/\`、\`.DS_Store\`
- 重新生成：\`npm run metrics\`

## 内核 / 装配处 / 插件

${table(
  ["类别", "文件 final", "文件 HEAD", "行数 final", "行数 HEAD", "行数 Δ", "复杂度 final", "复杂度 HEAD", "复杂度 Δ"],
  cliCategories.map((name) => {
    const a = split[name].baseline;
    const b = split[name].head;
    return [name, a.files, b.files, a.lines, b.lines, b.lines - a.lines, a.total, b.total, b.total - a.total];
  }).concat([[
    "合计",
    baselineCli.files,
    headCli.files,
    baselineCli.lines,
    headCli.lines,
    headCli.lines - baselineCli.lines,
    baselineCli.total,
    headCli.total,
    headCli.total - baselineCli.total,
  ]]),
)}

## 不计入三类拆分

${table(
  ["类别", "行数 final", "行数 HEAD", "行数 Δ"],
  ["test", "doc", "other"].map((name) => {
    const a = split[name].baseline;
    const b = split[name].head;
    return [name, a.lines, b.lines, b.lines - a.lines];
  }),
)}

圈复杂度是源码决策点的近似值，不是工具链厂商报告。本仓库没有 VSCode 扩展，因此没有单独的扩展增量。
`;

const filesDoc = `# 文件清单与职责（由脚本生成）

对比 \`${baselineRef}\` → \`${headRef}\`。职责由路径规则生成，不是手填数字。

${table(
  ["路径", "类别", "变化", "行数 final", "行数 HEAD", "行数 Δ", "复杂度 Δ", "职责"],
  payload.files.map((file) => [
    `\`${file.path}\``,
    file.category,
    file.change,
    file.baselineLines,
    file.headLines,
    file.lineDelta,
    file.complexityDelta,
    file.responsibility,
  ]),
)}
`;

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "metrics.json"), `${JSON.stringify(payload, null, 2)}\n`);
writeFileSync(join(outDir, "summary.md"), summary);
writeFileSync(join(outDir, "files.md"), filesDoc);
console.log(`wrote docs/metrics for ${baselineSha.slice(0, 7)}..${headSha.slice(0, 7)}`);
