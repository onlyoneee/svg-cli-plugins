# CLI 插件式重构技术说明

作业指定了两个不能合并的路径：本文件 `doc/README.md`，以及脚本生成的 `docs/metrics/`。

| 目录 | 放什么 |
|---|---|
| [`doc/`](./README.md) | 设计正文、ADR、成员交接、会话原文 `transcript/` |
| [`docs/`](../docs/README.md) | `metrics/` 指标；`images/` 插图 |
| [`src/doc/`](../src/doc/README.md) | 只留跳转，不再放正文 |

- [扩展点清单与属性 ADR](./extension-points-and-attribute-adr.md)
- [模块依赖图](./architecture-diagrams.md)
- [插件激活事务 ADR](./adr-003-plugin-activation-transaction.md)
- [命令插件和目录适配器](./b-command-plugins.md)
- [树标签、配置装配与 ADR](./d-tree-labels-and-assembly.md)

本文件是作业要求的 `doc/README.md`。细部契约见上方链接。本页给出可核验的扩展点清单、两种装配、重构前后 PlantUML、不少于三条 ADR、`dir` 的适配器角色，以及第一部分 A.3。第 7 节按课程文档每一节的示例给出实测输出、生成的 SVG 和依赖图。

构建：`npm ci && npm run build`。测试：`npm test`。指标：`npm run metrics`。

---

## 1. 扩展点清单

四个扩展点定义在 `src/api/`。内核只依赖接口和注册表，不 import `box`、`stats`、`dir`、`modified-star`、`box-type-label`。可选插件只依赖 `src/api`。未装可选插件时，`BuiltinCommandsPlugin` 与 `BuiltinShapeProvidersPlugin` 仍提供 Phase 1 的 19 条命令和六种图形。

插件通过 `Plugin.activate(context)` 向四类注册表登记。`PluginActivationManager.activate()` / `activateSync()` 先把贡献写进暂存表，再校验 `contributes`，通过后一次性提交；失败恢复检查点。见 [ADR-003](./adr-003-plugin-activation-transaction.md)。

| 接口 | 职责 | 内核调用位置 | 已有实现 | 禁用可选插件时 | 违约处理 |
|---|---|---|---|---|---|
| `Command` | 命令名、帮助、是否需要文档、执行 | `src/core/commands/CommandDispatcher.ts` 的 `dispatch()` | 内置 19 条（`BuiltinCommandsPlugin`：`InitCliCommand` … `RedoCliCommand`）；`StatsCommand`；`DirCommand` | 内置命令可用；未知命令 `error: unknown command: <name>` | 空名称 `invalid registration: commands/<empty>`；缺 help `invalid registration: commands/<name> (help is required)`；重复名 `error: duplicate registration: commands/<name>`；`execute` 异常由 CLI 加上 `error: ` |
| `ShapeProvider` | CLI 创建与 SVG 读回一种图形 | `src/model/ShapeFactory.ts` 的 `create()`、`createFromSvg()` | 内置 `RectShapeProvider` / `CircleShapeProvider` / `EllipseShapeProvider` / `LineShapeProvider` / `TextShapeProvider` / `GroupShapeProvider`；`BoxShapeProvider` | 六种 Phase 1 图形仍可创建和读回；未知类型 `error: unknown shape type: <type> (is the plugin loaded?)`；未知 `data-kind` 按 SVG 标签降级 | 注册键冲突 `error: duplicate registration: shapes/<key>`；创建/读回失败不加入文档 |
| `AttributeHandler` | 某类图形上某个属性的领域语义 | `src/commands/SetCommand.ts` 的 `apply()`，变更日志在 `src/core/attributes/AttributeTransaction.ts` 的 `setAttribute()` / `requireChanges()` / `rollback()` | `BoxFillHandler`（`box-fill`）、`BoxLabelHandler`（`box-label`） | 0 个命中走 Phase 1 的 `Shape.setAttribute()` | 多个命中 `error: conflicting attribute handlers: …`；无变更 `error: attribute handler made no changes: <name>`；抛错则逆序回滚，不入 undo 栈；名称重复 `error: duplicate registration: attributes/<name>` |
| `TreeDecorator` | 为 `tree` 每一行追加标签 | `src/core/trees/TreeRenderer.ts` 的 `render()`（标签拼接在私有 `decorate()`） | `ModifiedStarDecorator`（`modified-star`）、`BoxTypeLabelDecorator`（`box-type-label`） | 无装饰器时与 Phase 1 `tree` 逐字相同 | 重复名 `error: duplicate registration: decorators/<name>`；标签含换行 `error: invalid tree decoration: <name>`；`decorate()` 抛错只让当前 `tree` 失败，文档和历史不变 |

完整契约：[`extension-points-and-attribute-adr.md`](./extension-points-and-attribute-adr.md)。

---

## 2. 两种装配

两种方式共用同一套接口和 `PluginActivationManager`。差别只在谁实例化插件、谁决定装哪些。加载器在 `src/assembly/configuredPlugins.ts`，不属于内核。

| 方式 | 启动 | 如何选择插件 |
|---|---|---|
| 仅内置 | `node dist/src/main.js` 或 `npm run cli` | `startCli()` 无参数，不装可选插件，Phase 1 行为 |
| A 代码装配 | `node dist/src/assembly/command-plugins-main.mjs` 或 `npm run cli:commands` | `src/assembly/command-plugins-main.mts` 显式 `import` 插件默认导出，并把各包 `package.json` 当作 manifest |
| B 配置装配 | `node dist/src/main.js --config plugins.config.json` | `configuredPlugins()` 按 `module` 字符串解析；接入新插件只改配置，不改加载器 |

当前装配顺序（代码入口与根配置一致）：

```text
stats → dir → box → box-type-label → modified-star
```

`plugins.config.json` 格式：

```json
{
  "plugins": [
    { "module": "./src/plugins/command-stats" },
    { "module": "./src/plugins/command-dir" },
    { "module": "./src/plugins/box" },
    { "module": "./src/plugins/tree-box-label" },
    { "module": "./src/plugins/tree-star" }
  ]
}
```

规则：

- 必须有 `plugins` 数组。每项的 `module` 为非空字符串；`enabled` 若出现必须是布尔值，`false` 则完全跳过；`options` 原样传给 `activate(context, options)`。
- 相对路径以配置文件所在目录为基准。包名按 Node 的 `createRequire.resolve` 解析，再读该包 `package.json` 的 `main` / `exports`。
- 模块必须默认导出带 `activate` 的插件。`contributes` 使用 `shapes`、`commands`、`decorators`、`attributes` 四类名称列表，缺省为空；与实际注册的集合必须一致。
- 配置非法：`error: invalid plugin config`，只启动内置能力。加载失败打印 `error:` 后继续后续插件，主程序不退出。

| 失败 | 输出 |
|---|---|
| 模块找不到 | `error: plugin not found: <module>` |
| 没有默认导出 | `error: plugin has no default export: <module>` |
| 清单与注册不一致 | `error: plugin manifest mismatch: <name> (declared: …; registered: …)` |
| `activate` 抛错 | `error: plugin failed to activate: <name> (<reason>)` |
| 注册名重复 | `error: duplicate registration: <category>/<name>` |

同一输入在方式 A、B 下的 stdout 必须逐字节相同。会话文件在 `doc/transcript/`，由 `npm test` 中的 `ETranscripts.test.ts` 核对。

---

## 3. 重构前后模块依赖

PlantUML 源文件：[`architecture-before.puml`](./architecture-before.puml)、[`architecture-after.puml`](./architecture-after.puml)。说明见 [`architecture-diagrams.md`](./architecture-diagrams.md)。

依赖方向：装配处 → 内核调用机制 → 扩展接口；插件 → 扩展接口；内核不得依赖具体可选插件。

```plantuml
@startuml
title Phase 1 重构前模块依赖

skinparam componentStyle rectangle
skinparam packageStyle rectangle
skinparam shadowing false

package "CLI" {
  class CliApplication {
    - handlers: Map<string, Handler>
    - document: SvgDocument
    - history: CommandHistory
    - factory: ShapeFactory
    - reader: SvgReader
    - writer: SvgWriter
    + executeLine(line): string
  }
  class CommandTokenizer
}

package "Commands" {
  class CommandHistory
  abstract class EditingOperation
  class CreateCommand
  class SetCommand
  class "Other editing commands" as OtherCommands
}

package "Model" {
  class SvgDocument {
    + tree(id): string
    + show(id): string
  }
  class ShapeFactory {
    - creators: Map<string, Creator>
    + create(type, ...): Shape
    + createFromSvg(type, ...): Shape
  }
  abstract class Shape
  class RectShape
  class CircleShape
  class EllipseShape
  class LineShape
  class TextShape
  class GroupShape
}

package "Persistence" {
  class SvgReader
  class SvgWriter
}

CliApplication --> CommandTokenizer
CliApplication --> CommandHistory
CliApplication --> SvgDocument
CliApplication --> ShapeFactory
CliApplication --> SvgReader
CliApplication --> SvgWriter
CliApplication --> CreateCommand
CliApplication --> SetCommand
CliApplication --> OtherCommands

CommandHistory o--> EditingOperation
CreateCommand --|> EditingOperation
SetCommand --|> EditingOperation
OtherCommands --|> EditingOperation
CreateCommand --> ShapeFactory

ShapeFactory --> RectShape
ShapeFactory --> CircleShape
ShapeFactory --> EllipseShape
ShapeFactory --> LineShape
ShapeFactory --> TextShape
ShapeFactory --> GroupShape

RectShape --|> Shape
CircleShape --|> Shape
EllipseShape --|> Shape
LineShape --|> Shape
TextShape --|> Shape
GroupShape --|> Shape
SvgDocument o--> Shape
SvgDocument --> GroupShape : container checks
SvgReader --> ShapeFactory
SvgWriter --> SvgDocument

note right of CliApplication
  命令名到私有处理函数直接映射。
  新增命令需要修改 CLI 内核。
end note

note right of ShapeFactory
  直接枚举六种图形及其参数读取。
  新增图形需要修改工厂。
end note

note bottom of SvgDocument
  tree 标签没有扩展调用点。
  set 直接调用 Shape.setAttribute()。
end note

@enduml
```

```plantuml
@startuml
title Phase 2 插件式重构后模块依赖

skinparam componentStyle rectangle
skinparam shadowing false

package "Composition Root / CLI" {
  class CliApplication
  class PluginActivationManager
  class DefaultPluginContext
}

package "Public Extension API" {
  interface Plugin
  interface Command
  interface ShapeProvider
  interface AttributeHandler
  interface TreeDecorator
  interface CommandContext
  interface ShapeProviderContext
  interface AttributeHandlerContext
  interface TreeDecorationContext
  interface ReadonlyDocument
  interface ReadonlyShape
}

package "Core Registries" {
  class CommandRegistry
  class ShapeProviderRegistry
  class AttributeHandlerRegistry
  class TreeDecoratorRegistry
}

package "Core Invocation" {
  class CommandDispatcher
  class ShapeFactory
  class SetCommand
  class AttributeTransaction
  class TreeRenderer
}

package "Built-in Plugins" {
  class BuiltinCommandsPlugin
  class BuiltinShapeProvidersPlugin
  class "19 built-in commands" as BuiltinCommands
  class "6 built-in shape providers" as BuiltinShapes
}

package "Optional Plugins (B/C/D)" {
  class "stats / dir" as OptionalCommands
  class "box provider + handlers" as BoxPlugin
  class "modified-star / box label" as OptionalDecorators
}

CliApplication --> PluginActivationManager
CliApplication --> DefaultPluginContext
CliApplication --> CommandDispatcher
CliApplication --> ShapeFactory
CliApplication --> TreeRenderer
CliApplication ..> BuiltinCommandsPlugin : activate
CliApplication ..> BuiltinShapeProvidersPlugin : activate

PluginActivationManager --> Plugin : activate(staged context)
PluginActivationManager --> DefaultPluginContext : staging / live
DefaultPluginContext o--> CommandRegistry
DefaultPluginContext o--> ShapeProviderRegistry
DefaultPluginContext o--> AttributeHandlerRegistry
DefaultPluginContext o--> TreeDecoratorRegistry

CommandRegistry o--> Command
ShapeProviderRegistry o--> ShapeProvider
AttributeHandlerRegistry o--> AttributeHandler
TreeDecoratorRegistry o--> TreeDecorator

CommandDispatcher --> CommandRegistry : lookup
CommandDispatcher --> CommandContext
ShapeFactory --> ShapeProviderRegistry : resolve create/read
ShapeProvider --> ShapeProviderContext
SetCommand --> AttributeHandlerRegistry : find matches
SetCommand --> AttributeTransaction
AttributeTransaction ..|> AttributeHandlerContext
TreeRenderer --> TreeDecoratorRegistry : ordered labels
TreeDecorator --> TreeDecorationContext
TreeDecorationContext --> ReadonlyDocument
ReadonlyDocument o--> ReadonlyShape

BuiltinCommandsPlugin ..|> Plugin
BuiltinShapeProvidersPlugin ..|> Plugin
BuiltinCommands ..|> Command
BuiltinShapes ..|> ShapeProvider
BuiltinCommandsPlugin o--> BuiltinCommands
BuiltinShapeProvidersPlugin o--> BuiltinShapes

OptionalCommands ..|> Command
BoxPlugin ..|> ShapeProvider
BoxPlugin ..|> AttributeHandler
OptionalDecorators ..|> TreeDecorator

note right of PluginActivationManager
  activate → validate manifest
  → checkpoint → atomic commit/rollback
end note

note bottom of CommandDispatcher
  新命令只需注册 Command，
  不修改命令分发内核。
end note

note bottom of ShapeFactory
  新图形只需注册 ShapeProvider，
  不修改图形创建与读回内核。
end note

note bottom of SetCommand
  0 个处理器使用 Phase 1 缺省语义；
  1 个处理器使用增量事务；
  多个处理器拒绝冲突。
end note

note bottom of TreeRenderer
  无装饰器时 Phase 1 输出不变；
  多标签按注册顺序组合。
end note

@enduml
```

由上述源文件生成的图（PNG 仅便于预览，以 `.puml` 为准）：

![Phase 1 重构前模块依赖](../docs/images/architecture-before.png)

*图 3.1：重构前，`CliApplication` 与 `ShapeFactory` 直接绑死命令和六种图形。*

![Phase 2 重构后模块依赖](../docs/images/architecture-after.png)

*图 3.2：重构后，装配处激活插件，内核只通过四个接口调用。*

---

## 4. 架构决策记录

作业要求不少于 3 条。以下四条均已接受。全文：

- [ADR-001 属性增量事务](./extension-points-and-attribute-adr.md)
- [ADR-002 SVG 读回降级](./adr-002-svg-read-fallback.md)
- [ADR-003 插件激活事务](./adr-003-plugin-activation-transaction.md)
- [dirty 语义与清单校验](./d-tree-labels-and-assembly.md)
- [ADR-004 box 不变量](./adr-004-box-invariants.md)

### ADR-001 · 属性处理器用增量变更日志

0 个处理器：Phase 1 默认 `setAttribute`。1 个：由该处理器负责。多个：`SetCommand.apply()` 在执行前拒绝，不按加载顺序取第一个。每次 `AttributeHandlerContext.setAttribute()` 只记录 `(shapeId, attr, before, after)`。失败由 `rollback()` 逆序恢复 `before`，成功后整组变化属于同一个 `SetCommand`。不使用整份文档快照。

### ADR-002 · `data-kind` 优先，缺失插件按标签降级

专用 provider 用 `serializedKind`（如 `box`）登记。`ShapeFactory.createFromSvg()` 若 `data-kind` 有对应 provider 则用它，否则按 `svgTag` 用默认 provider。未装 box 时 `<g data-kind="box">` 成为普通 `g`。重复 id 仍拒绝整次读入。

### ADR-003 · 暂存、校验清单、再原子提交

`activate` 只写入暂存注册表。通过名称规范和 `contributes` 集合比较后再提交。任一步失败则恢复四个注册表检查点。批量加载保留已成功插件，拒绝当前失败项，继续后续项。代码装配与配置装配走同一路径。

### dirty 与祖先传播

dirty 按「内容是否与上次保存点不同」：`init` / `read` / `save` 成功后记保存点，`undo` 回到保存点后 `*` 消失。节点指纹含自身 SVG、父节点和有序子节点，因此子节点变化会标到祖先。多个标签按注册顺序、中间一个空格拼接，例如 `g#n1 (box) *`。状态保存在装饰器实例里，不用模块级变量。

---

## 5. `dir` 的目录访问与适配器

`dir` 列出 CLI 启动时的工作目录（`CommandContext.workingDirectory`），不是当前 SVG 路径。不接收参数、不递归；含隐藏项，不含 `.` 与 `..`。目录在前、文件其次、特殊项最后，组内按 UTF-16 码元升序。符号链接显示 `[OTHER]`。空目录 `(empty directory)`。失败 `error: cannot read directory: <path>`，之后仍可执行命令。查询不改文档、不改 undo/redo。

| 适配器角色 | 代码 | 职责 |
|---|---|---|
| Target | `DirectoryReader`（`src/plugins/command-dir/DirectoryReader.ts`） | `read(path)` 返回与 Node 无关的 `DirectoryEntry[]` |
| Adaptee | `node:fs` 的 `Dirent` | 实际读目录、识别类型 |
| Adapter | `NodeDirectoryReader` | `readdirSync({ withFileTypes: true })`，不跟随符号链接 |
| Client | `DirCommand` | 只通过接口读取；参数、排序、格式化和错误转换 |

测试用假 `DirectoryReader` 隔离文件系统；另有临时目录验证真实适配器。说明见 [`b-command-plugins.md`](./b-command-plugins.md)。

---

## 6. 第一部分 A.3：VSCode 扩展分析

本仓库是 CLI 重构。作业第一部分的扩展源码、安装步骤、示例 SVG 和运行截图应随扩展一并提交（约定路径 `docs/images/vscode-svg-badge.jpg`、`docs/images/vscode-svg-outline.jpg`）。下列分析按 VSCode 扩展 API 与本 CLI 的对应关系写，便于验收 A.3 的文字要求。

### 6.1 VSCode 与插件的职责

VSCode 作为宿主：管理工作区文件树、Explorer、Outline、扩展激活、语言服务调度和 UI 绘制。插件不绘制 Explorer 行，也不替换大纲视图控件。

插件作为扩展：在 `package.json` 声明 `activationEvents` 与贡献点，在 `activate(context)` 里向 VSCode 注册实现。典型注册是 `window.registerFileDecorationProvider` 与 `languages.registerDocumentSymbolProvider`。之后由 VSCode 在需要时回调：

1. Explorer 刷新或文件出现时，调用 `FileDecorationProvider.provideFileDecoration(uri, token)`。
2. 打开文本编辑器且 Outline 需要数据时，调用 `DocumentSymbolProvider.provideDocumentSymbols(document, token)`。
3. 用户点击大纲节点时，VSCode 用返回的 `range` / `selectionRange` 定位源码；文档变更后再次询问插件。

职责边界：插件只返回装饰描述和符号树；是否显示、何时刷新、如何跳转由 VSCode 决定。这与 CLI 侧「插件只实现 `Command` / `ShapeProvider` 等接口，由 `CommandDispatcher` / `ShapeFactory` 调用」同一结构：宿主拥有调用点，扩展只填实现。

### 6.2 文件装饰与经典 Decorator、Adapter

作业要求 Explorer 中 `.svg` 旁显示 `[]`，且不改文件名或内容。

相对 **Decorator**：经典装饰器包装一个已有对象、保持同一接口、在运行时叠加行为。`FileDecorationProvider` 并不包装 `vscode.Uri` 或文件系统对象，也不把 `[]` 写进文件。它提供一份附加元数据（badge、tooltip、颜色），由 VSCode 合成到 Explorer 行上。相同点是「不改被装饰对象、只附加表现」；差异是组合发生在宿主 UI，而不是对象图上的层层包装。本 CLI 的 `TreeDecorator` 更接近经典装饰器：`TreeRenderer` 已有一行摘要，装饰器按注册顺序追加标签，渲染器本身不按图形种类分支。

相对 **Adapter**：经典适配器把 Adaptee 的接口转换成 Client 期望的 Target。`FileDecorationProvider` 把「工作区里这是不是 SVG」转换成 VSCode 认识的 `FileDecoration`。相同点是「两种模型之间的翻译」；差异是插件实现的是宿主规定的 Target，并没有包一层已有的第三方目录 API。本 CLI 的 `dir` 才是教科书式 Adapter：`DirCommand` 只依赖 `DirectoryReader`，`NodeDirectoryReader` 翻译 `node:fs.Dirent`。

### 6.3 Phase 1 解析与模型能否复用

| 模块 | 能否复用到大纲 / 标记 | 原因 |
|---|---|---|
| 标签名、`id`、`g` 嵌套的读取思路 | 可复用概念 | 大纲节点至少显示 `标签名` 或 `标签名#id`，与 CLI `tree` 的摘要规则同类 |
| `SvgReader` + `ShapeFactory` | 不宜直接嵌入 | 读入要求完整、合法、id 不重复的文档；编辑过程中 XML 不完整时作业允许清空大纲，但禁止崩溃。Phase 1 读失败会抛错并保留旧文档，扩展宿主里没有「当前 SvgDocument」可回退 |
| `Shape` / `GroupShape` 对象图 | 不宜直接嵌入 | Outline 需要 `vscode.DocumentSymbol` 的 `range`，对应源码偏移，而 CLI 模型只保留语义属性，不保留源码位置 |
| `CliApplication`、`CommandDispatcher`、命令历史 | 不可复用 | 扩展跑在 VSCode 扩展宿主，输入是文本文档事件，不是 `svg>` 行；不能把 CLI 主循环嵌进编辑器 |
| `node:fs` 与 `NodeDirectoryReader` | 不可复用到 Explorer 标记 | 标记针对工作区 URI，应使用 `vscode.workspace` / `Uri`；`dir` 的适配器面向进程工作目录 |

结论：可复用的是「按标签和 id 建树」的算法与测试用例设计；不能把 Phase 1 的文档对象和 CLI 装配根搬进扩展。标记与大纲应做成独立扩展，CLI 继续只通过四个扩展点演进。

---

## 7. 课程示例与运行结果

对照 `doc/phase_cli_2-研-1.md` 第 1–6 节给出的效果示例。输入只含命令与注释，完整文件在 `doc/transcript/`；下面摘录实测正文。两种装配的复验：

```bash
npm test
# 覆盖 ETranscripts.test.ts：方式 A = node dist/src/assembly/command-plugins-main.mjs
# 方式 B = node dist/src/main.js --config plugins.config.json
# 同一输入的两次 stdout 逐字节相同
```

### 7.1 第 2 节 · `stats` 与 `dir`

课程示意：

```text
svg> stats
rect: 3  circle: 1  text: 2  (total 6, containers 2)

svg> dir
[DIR]  docs
[DIR]  plugins
[FILE] demo.svg
[FILE] package.json
```

本仓库固定夹具（`docs/`、`.hidden`、`demo.svg`，日志写在夹具外）实测，输入 [`b-commands.txt`](./transcript/b-commands.txt)，正文 [`b-commands.expected.txt`](./transcript/b-commands.expected.txt)：

```text
svg> dir
[DIR]  docs
[FILE]  .hidden
[FILE] demo.svg

svg> init
canvas 800x600 created
svg> stats
(total 0, containers 0)

svg> create g empty
svg> create g group
svg> create circle c 1 1 1 in group
svg> create rect r 0 0 10 10
svg> stats
circle: 1  rect: 1  (total 2, containers 2)
```

格式与课程一致：类型按首次出现顺序、空画布 `(total 0, containers 0)`、目录在前、标记后两个空格、隐藏项保留。`move` / `undo` / `redo` 之后再 `stats`/`dir`，计数与目录列表不变，查询不进 undo 栈。完整 16 行正文见 [`b-commands.expected.txt`](./transcript/b-commands.expected.txt)。这两条命令的验收产物是 stdout，不是 `save` 出来的图（夹具里的圆半径为 1）。结构说明：

<img src="../docs/images/b-commands-dir.svg" alt="dir 夹具列表" width="420">
<img src="../docs/images/b-commands-stats.svg" alt="stats 计数结构" width="480">

### 7.2 第 3 节 · `box` 的 `fill` / `label`

课程示意结构与命令：

```text
box#n1
├── rect#n1-rect
└── text#n1-label

set n1 fill red          → 改 n1-rect 的 fill
set n1 label "开始"      → 改 n1-label 的文本
```

Phase 1 §6.1 版本 B 会话实测（输入 [`cli-1-box.txt`](./transcript/cli-1-box.txt)）：

```text
svg> create box n1 120 100 160 60 "开始"
box#n1 created (g#n1 + rect#n1-rect + text#n1-label)
svg> set n2 fill #f5a623
box#n2 fill propagated to n2-rect
svg> set n2 label "处理数据 v2"
box#n2 label updated: "处理数据 v2"
svg> undo
box#n2 label restored: "处理数据"
```

一次 `set` 一个 undo 单元。课程给出的 TypeScript 草图只有 `handles`/`apply`；本仓库在 `src/api/AttributeHandler.ts` 上补了公开上下文、冲突拒绝和增量变更日志，见 ADR-001。

### 7.3 第 4 节 · 图形插件 `box` 与流程图

课程命令 `create box n1 120 100 160 60 "开始"` 的实测创建文案见上。完整流程图会话结束时的 `tree`（装上 `(box)` 与 `modified-star` 后）：

```text
svg (800x600) *
└── g#flowchart *
    ├── g#n1 (box) *
    │   ├── rect#n1-rect x=120 y=100 w=160 h=60 fill=#4a90d9 *
    │   └── text#n1-label (140,135) "开始" *
    ├── g#n2 (box) *
    │   ├── rect#n2-rect x=520 y=100 w=160 h=60 fill=#f5a623 *
    │   └── text#n2-label (540,135) "处理数据" *
    └── line#arrow1 (280,130) -> (520,130) stroke=black *
saved to flowchart-box.svg (8 elements)
```

与课程第 5 节示意树同一形态：容器行带 `(box)`，未保存变化带 `*`。文字横坐标是插件模板的居中结果 `(140,135)` / `(540,135)`，不是手算。`save` 产物：

<img src="../docs/images/flowchart-box.svg" alt="box 流程图会话生成的 SVG" width="480">

*图 7.1：`save flowchart-box.svg` 的渲染。两个 `data-kind="box"` 分组由矩形和标题组成，中间一条连线。源文件 [`doc/transcript/flowchart-box.svg`](./transcript/flowchart-box.svg)。*

序列化片段：

```xml
<g id="n1" data-kind="box">
  <rect id="n1-rect" fill="#4a90d9" x="120" y="100" width="160" height="60"/>
  <text id="n1-label" x="140" y="135">开始</text>
</g>
```

未装 box 插件时该分组按普通 `g` 读回（ADR-002）。

### 7.4 第 5 节 · 树标签并存

课程示意：

```text
svg (800x600) *
└── g#flowchart
    ├── g#n1 (box)
    │   ├── rect#n1-rect   x=120 y=100 w=160 h=60 fill=#f5a623 *
    │   └── text#n1-label  (140,135) "处理数据"
    └── line#arrow1        (280,130) -> (520,130)
```

实测拼接顺序为注册顺序：先 `(box)` 再 `*`，例如 `g#n1 (box) *`。祖先在子节点变化后也带 `*`（保存点指纹含有序子节点）。无标签时 Phase 1 `tree` 见下一小节，与 `final` 逐字相同。

### 7.5 第 6 节 · 两种装配与双会话

课程方式 A 示意 `shapeBox.activate(ctx)`。本仓库对应 [`command-plugins-main.mts`](../src/assembly/command-plugins-main.mts)：

```ts
await startCli([
  { plugin: stats, manifest: require(".../command-stats/package.json") },
  { plugin: dir, manifest: require(".../command-dir/package.json") },
  { plugin: box, manifest: require(".../box/package.json") },
  { plugin: boxLabel, manifest: require(".../tree-box-label/package.json") },
  { plugin: star, manifest: require(".../tree-star/package.json") },
]);
```

课程方式 B 示意包名 `@svgframe/plugin-shape-box`。根配置实测为相对路径：

```json
{
  "plugins": [
    { "module": "./src/plugins/command-stats" },
    { "module": "./src/plugins/command-dir" },
    { "module": "./src/plugins/box" },
    { "module": "./src/plugins/tree-box-label" },
    { "module": "./src/plugins/tree-star" }
  ]
}
```

`box` 的 `contributes`（课程示例把处理器写成 `"box-attributes"`，本仓库按属性注册名拆开）：

```json
{
  "name": "@svgframe/plugin-shape-box",
  "contributes": {
    "shapes": ["box"],
    "attributes": ["box-fill", "box-label"]
  }
}
```

课程要求的 `git diff --name-status C^ C` 实测：

方式 A，B 接入 `stats`/`dir`（`c61aeb1`）——新增两个插件包，只增加装配入口 `command-plugins-main.mts`：

```text
A	src/assembly/command-plugins-main.mts
A	src/plugins/command-dir/...
A	src/plugins/command-stats/...
```

方式 A，D 接入 `(box)`（`0b6a643`）——只改一处装配，新增插件包：

```text
M	src/assembly/command-plugins-main.mts
A	src/plugins/tree-box-label/index.mts
A	src/plugins/tree-box-label/package.json
```

方式 B，D 接入 `modified-star`（`9186e5e`）——只改配置，新增插件包：

```text
M	plugins.config.json
A	src/plugins/tree-star/index.mts
A	src/plugins/tree-star/package.json
```

课程给出的启动对照：

```bash
node dist/src/assembly/command-plugins-main.mjs < doc/transcript/cli-1.txt
node dist/src/main.js --config plugins.config.json < doc/transcript/cli-1.txt
```

Phase 1 §6 基础会话：禁用新增插件时正文 [`cli-1.expected.txt`](./transcript/cli-1.expected.txt) 与 `final` 一致（`tree` 无标签）：

```text
svg (800x600)
├── rect#bg x=0 y=0 w=800 h=600 fill=#ffffff
├── text#title (20,40) "My Diagram"
└── g#markers
    ├── circle#c1 cx=100 cy=100 r=20 fill=red
    └── rect#box x=200 y=80 w=60 h=60 fill=#3366ff
```

装上标签后同一输入的 `tree` 根行变为 `svg (800x600) *`，见 [`cli-1.plugins.expected.txt`](./transcript/cli-1.plugins.expected.txt)。`save demo.svg` 产物：

<img src="../docs/images/demo.svg" alt="Phase 1 基础会话生成的 SVG" width="480">

*图 7.2：`save demo.svg`。源文件 [`doc/transcript/demo.svg`](./transcript/demo.svg)。*

加载失败输出与课程表格一致：`plugin not found`、`no default export`、`manifest mismatch`、`failed to activate`、`duplicate registration`、`invalid plugin config`。测试：`ConfiguredPluginAssembly.test.ts`、`PluginActivationManager.test.ts`。

### 7.6 第 7 节 · 指标

`npm run metrics` 对比 tag `final` 与生成时的 HEAD。当前摘要见 [`docs/metrics/summary.md`](../docs/metrics/summary.md)：

| 类别 | 行数 Δ | 复杂度 Δ |
|---|---|---|
| kernel | +1530 | +157 |
| assembly | +174 | +68 |
| plugin | +328 | +52 |

全文 [`docs/metrics/summary.md`](../docs/metrics/summary.md)，逐文件 [`docs/metrics/files.md`](../docs/metrics/files.md)。数字由 `scripts/generate-metrics.mjs` 从 git 历史生成。

### 7.7 第一部分图 A.1 / A.2

课程文档中的 Explorer `[]` 标记与 Outline 截图属于 VSCode 扩展，不在本 CLI 仓库。A.3 文字分析见上一节。第二部分的图是图 3.1、3.2、7.1、7.2。

---

## 8. 详细文档

| 文档 | 内容 |
|---|---|
| [`extension-points-and-attribute-adr.md`](./extension-points-and-attribute-adr.md) | 扩展点全文与属性 ADR |
| [`architecture-diagrams.md`](./architecture-diagrams.md) | 依赖图说明 |
| [`b-command-plugins.md`](./b-command-plugins.md) | stats / dir 实现与验收 |
| [`d-tree-labels-and-assembly.md`](./d-tree-labels-and-assembly.md) | 树标签与加载器 |
| [`C成员文档.md`](./C成员文档.md) | box 交接契约 |
| [`docs/metrics/summary.md`](../docs/metrics/summary.md) | 生成的行数与复杂度 |
| [`验收清单.md`](./验收清单.md) | 对照小组 README 第 5 节的签收记录 |
| [`课程验收-第二部分.md`](./课程验收-第二部分.md) | 对照课程文档第 1–7 节：交付物、核验命令与实测结果 |
| [`docs/images/`](../docs/images/) | PlantUML 渲染图与会话生成的 SVG |
