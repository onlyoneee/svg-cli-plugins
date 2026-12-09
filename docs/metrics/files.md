# 文件清单与职责（由脚本生成）

对比 `final` → `HEAD`。职责由路径规则生成，不是手填数字。

| 路径 | 类别 | 变化 | 行数 final | 行数 HEAD | 行数 Δ | 复杂度 Δ | 职责 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `"doc/B\346\210\220\345\221\230\346\226\207\346\241\243.md"` | other | added | 0 | 0 | 0 | 0 | 工程元数据 |
| `"doc/C\346\210\220\345\221\230\346\226\207\346\241\243.md"` | other | added | 0 | 0 | 0 | 0 | 工程元数据 |
| `"doc/D\346\210\220\345\221\230\346\226\207\346\241\243.md"` | other | added | 0 | 0 | 0 | 0 | 工程元数据 |
| `"doc/\350\257\276\347\250\213\351\252\214\346\224\266-\347\254\254\344\272\214\351\203\250\345\210\206.md"` | other | added | 0 | 0 | 0 | 0 | 工程元数据 |
| `"doc/\351\252\214\346\224\266\346\270\205\345\215\225.md"` | other | added | 0 | 0 | 0 | 0 | 工程元数据 |
| `.gitignore` | other | kept | 7 | 8 | 1 | 0 | 工程元数据 |
| `README.md` | doc | kept | 232 | 245 | 13 | 0 | 设计与过程文档 |
| `doc/README.md` | doc | added | 0 | 672 | 672 | 0 | 设计与过程文档 |
| `doc/adr-002-svg-read-fallback.md` | doc | added | 0 | 152 | 152 | 0 | 设计与过程文档 |
| `doc/adr-003-plugin-activation-transaction.md` | doc | added | 0 | 193 | 193 | 0 | 设计与过程文档 |
| `doc/adr-004-box-invariants.md` | doc | added | 0 | 33 | 33 | 0 | 设计与过程文档 |
| `doc/architecture-after.puml` | doc | added | 0 | 126 | 126 | 0 | 设计与过程文档 |
| `doc/architecture-before.puml` | doc | added | 0 | 102 | 102 | 0 | 设计与过程文档 |
| `doc/architecture-diagrams.md` | doc | added | 0 | 104 | 104 | 0 | 设计与过程文档 |
| `doc/b-command-plugins.md` | doc | added | 0 | 181 | 181 | 0 | 设计与过程文档 |
| `doc/d-tree-labels-and-assembly.md` | doc | added | 0 | 31 | 31 | 0 | 设计与过程文档 |
| `doc/extension-points-and-attribute-adr.md` | doc | added | 0 | 403 | 403 | 0 | 设计与过程文档 |
| `doc/transcript/b-commands.expected.txt` | doc | added | 0 | 18 | 18 | 0 | 设计与过程文档 |
| `doc/transcript/b-commands.txt` | doc | added | 0 | 15 | 15 | 0 | 设计与过程文档 |
| `doc/transcript/cli-1-box.expected.txt` | doc | added | 0 | 20 | 20 | 0 | 设计与过程文档 |
| `doc/transcript/cli-1-box.txt` | doc | added | 0 | 13 | 13 | 0 | 设计与过程文档 |
| `doc/transcript/cli-1.expected.txt` | doc | added | 0 | 32 | 32 | 0 | 设计与过程文档 |
| `doc/transcript/cli-1.plugins.expected.txt` | doc | added | 0 | 32 | 32 | 0 | 设计与过程文档 |
| `doc/transcript/cli-1.txt` | doc | added | 0 | 20 | 20 | 0 | 设计与过程文档 |
| `doc/transcript/course-dir-empty.expected.txt` | doc | added | 0 | 2 | 2 | 0 | 设计与过程文档 |
| `doc/transcript/course-dir-empty.txt` | doc | added | 0 | 3 | 3 | 0 | 设计与过程文档 |
| `doc/transcript/course-dir-fail.txt` | doc | added | 0 | 3 | 3 | 0 | 设计与过程文档 |
| `doc/transcript/course-dir.expected.txt` | doc | added | 0 | 4 | 4 | 0 | 设计与过程文档 |
| `doc/transcript/course-dir.txt` | doc | added | 0 | 2 | 2 | 0 | 设计与过程文档 |
| `doc/transcript/course-n1-1-create.txt` | doc | added | 0 | 3 | 3 | 0 | 设计与过程文档 |
| `doc/transcript/course-n1-2-fill.txt` | doc | added | 0 | 4 | 4 | 0 | 设计与过程文档 |
| `doc/transcript/course-n1-3-label.txt` | doc | added | 0 | 5 | 5 | 0 | 设计与过程文档 |
| `doc/transcript/course-n1-4-undo-label.txt` | doc | added | 0 | 6 | 6 | 0 | 设计与过程文档 |
| `doc/transcript/course-n1-5-redo-label.txt` | doc | added | 0 | 7 | 7 | 0 | 设计与过程文档 |
| `doc/transcript/course-n1-6-undo-fill.txt` | doc | added | 0 | 5 | 5 | 0 | 设计与过程文档 |
| `doc/transcript/course-n1.expected.txt` | doc | added | 0 | 29 | 29 | 0 | 设计与过程文档 |
| `doc/transcript/course-n1.txt` | doc | added | 0 | 16 | 16 | 0 | 设计与过程文档 |
| `doc/transcript/course-rect-label.expected.txt` | doc | added | 0 | 9 | 9 | 0 | 设计与过程文档 |
| `doc/transcript/course-rect-label.txt` | doc | added | 0 | 8 | 8 | 0 | 设计与过程文档 |
| `doc/transcript/course-stats.expected.txt` | doc | added | 0 | 22 | 22 | 0 | 设计与过程文档 |
| `doc/transcript/course-stats.txt` | doc | added | 0 | 16 | 16 | 0 | 设计与过程文档 |
| `doc/transcript/course-tree-labels.expected.txt` | doc | added | 0 | 12 | 12 | 0 | 设计与过程文档 |
| `doc/transcript/course-tree-labels.txt` | doc | added | 0 | 8 | 8 | 0 | 设计与过程文档 |
| `doc/transcript/demo.svg` | doc | added | 0 | 9 | 9 | 0 | 设计与过程文档 |
| `doc/transcript/flowchart-box.svg` | doc | added | 0 | 14 | 14 | 0 | 设计与过程文档 |
| `doc/transcript/other.svg` | doc | added | 0 | 11 | 11 | 0 | 设计与过程文档 |
| `doc/transcript/plugins.empty.json` | doc | added | 0 | 3 | 3 | 0 | 设计与过程文档 |
| `docs/README.md` | other | added | 0 | 10 | 10 | 0 | 工程元数据 |
| `docs/images/architecture-after.png` | other | added | 0 | 735 | 735 | 0 | 工程元数据 |
| `docs/images/architecture-after.svg` | other | added | 0 | 1 | 1 | 0 | 工程元数据 |
| `docs/images/architecture-before.png` | other | added | 0 | 273 | 273 | 0 | 工程元数据 |
| `docs/images/architecture-before.svg` | other | added | 0 | 1 | 1 | 0 | 工程元数据 |
| `docs/images/attr-3.4/1-create.svg` | other | added | 0 | 7 | 7 | 0 | 工程元数据 |
| `docs/images/attr-3.4/2-fill.svg` | other | added | 0 | 7 | 7 | 0 | 工程元数据 |
| `docs/images/attr-3.4/3-label.svg` | other | added | 0 | 7 | 7 | 0 | 工程元数据 |
| `docs/images/attr-3.4/4-undo-label.svg` | other | added | 0 | 7 | 7 | 0 | 工程元数据 |
| `docs/images/attr-3.4/5-redo-label.svg` | other | added | 0 | 7 | 7 | 0 | 工程元数据 |
| `docs/images/attr-3.4/6-undo-fill.svg` | other | added | 0 | 7 | 7 | 0 | 工程元数据 |
| `docs/images/b-commands-dir.svg` | other | added | 0 | 16 | 16 | 0 | 工程元数据 |
| `docs/images/b-commands-stats.svg` | other | added | 0 | 17 | 17 | 0 | 工程元数据 |
| `docs/images/course-dir.svg` | other | added | 0 | 14 | 14 | 0 | 工程元数据 |
| `docs/images/course-rect.svg` | other | added | 0 | 4 | 4 | 0 | 工程元数据 |
| `docs/images/course-stats.svg` | other | added | 0 | 13 | 13 | 0 | 工程元数据 |
| `docs/images/course-tree-labels.svg` | other | added | 0 | 10 | 10 | 0 | 工程元数据 |
| `docs/images/demo.svg` | other | added | 0 | 9 | 9 | 0 | 工程元数据 |
| `docs/images/flowchart-box.svg` | other | added | 0 | 14 | 14 | 0 | 工程元数据 |
| `examples/command-plugins.config.json` | assembly | added | 0 | 10 | 10 | 0 | 装配处：插件实例化、配置加载与进程入口 |
| `package-lock.json` | other | kept | 876 | 876 | 0 | 0 | 工程元数据 |
| `package.json` | other | kept | 20 | 25 | 5 | 0 | 工程元数据 |
| `plugins.config.json` | assembly | added | 0 | 9 | 9 | 0 | 装配处：插件实例化、配置加载与进程入口 |
| `scripts/capture-transcripts.mts` | other | added | 0 | 105 | 105 | 11 | 工程元数据 |
| `scripts/generate-metrics.mjs` | other | added | 0 | 301 | 301 | 43 | 工程元数据 |
| `scripts/run-transcripts.mjs` | other | added | 0 | 88 | 88 | 10 | 工程元数据 |
| `src/api/AttributeHandler.ts` | kernel | added | 0 | 24 | 24 | 3 | 插件可依赖的公开接口 |
| `src/api/AttributeHandlerContext.ts` | kernel | added | 0 | 6 | 6 | 0 | 插件可依赖的公开接口 |
| `src/api/AttributeHandlerRegistration.ts` | kernel | added | 0 | 5 | 5 | 0 | 插件可依赖的公开接口 |
| `src/api/Command.ts` | kernel | added | 0 | 9 | 9 | 0 | 插件可依赖的公开接口 |
| `src/api/CommandContext.ts` | kernel | added | 0 | 13 | 13 | 0 | 插件可依赖的公开接口 |
| `src/api/CommandRegistration.ts` | kernel | added | 0 | 5 | 5 | 0 | 插件可依赖的公开接口 |
| `src/api/Plugin.ts` | kernel | added | 0 | 5 | 5 | 1 | 插件可依赖的公开接口 |
| `src/api/PluginContext.ts` | kernel | added | 0 | 11 | 11 | 0 | 插件可依赖的公开接口 |
| `src/api/PluginManifest.ts` | kernel | added | 0 | 11 | 11 | 5 | 插件可依赖的公开接口 |
| `src/api/ReadonlyDocument.ts` | kernel | added | 0 | 16 | 16 | 1 | 插件可依赖的公开接口 |
| `src/api/ReadonlyShape.ts` | kernel | added | 0 | 10 | 10 | 0 | 插件可依赖的公开接口 |
| `src/api/ShapeProvider.ts` | kernel | added | 0 | 30 | 30 | 2 | 插件可依赖的公开接口 |
| `src/api/ShapeProviderContext.ts` | kernel | added | 0 | 5 | 5 | 0 | 插件可依赖的公开接口 |
| `src/api/ShapeProviderRegistration.ts` | kernel | added | 0 | 5 | 5 | 0 | 插件可依赖的公开接口 |
| `src/api/TreeDecorationContext.ts` | kernel | added | 0 | 5 | 5 | 0 | 插件可依赖的公开接口 |
| `src/api/TreeDecorator.ts` | kernel | added | 0 | 8 | 8 | 0 | 插件可依赖的公开接口 |
| `src/api/TreeDecoratorRegistration.ts` | kernel | added | 0 | 5 | 5 | 0 | 插件可依赖的公开接口 |
| `src/api/TreeNodeView.ts` | kernel | added | 0 | 7 | 7 | 0 | 插件可依赖的公开接口 |
| `src/api/UndoableOperation.ts` | kernel | added | 0 | 7 | 7 | 0 | 插件可依赖的公开接口 |
| `src/api/index.ts` | kernel | added | 0 | 36 | 36 | 0 | 插件可依赖的公开接口 |
| `src/assembly/command-plugins-main.mts` | assembly | added | 0 | 17 | 17 | 0 | 代码装配与配置加载器 |
| `src/assembly/configuredPlugins.ts` | assembly | added | 0 | 125 | 125 | 58 | 代码装配与配置加载器 |
| `src/assembly/startCli.ts` | assembly | added | 0 | 32 | 32 | 11 | 代码装配与配置加载器 |
| `src/builtins/BuiltinCommandsPlugin.ts` | kernel | added | 0 | 67 | 67 | 1 | Phase 1 内置命令与六种图形的默认装配 |
| `src/builtins/BuiltinShapeProvidersPlugin.ts` | kernel | added | 0 | 21 | 21 | 1 | Phase 1 内置命令与六种图形的默认装配 |
| `src/builtins/commands/BuiltinCliCommands.ts` | kernel | added | 0 | 321 | 321 | 77 | Phase 1 内置命令与六种图形的默认装配 |
| `src/builtins/commands/index.ts` | kernel | added | 0 | 1 | 1 | 0 | Phase 1 内置命令与六种图形的默认装配 |
| `src/builtins/index.ts` | kernel | added | 0 | 4 | 4 | 0 | Phase 1 内置命令与六种图形的默认装配 |
| `src/builtins/shapes/BuiltinShapeProviders.ts` | kernel | added | 0 | 239 | 239 | 24 | Phase 1 内置命令与六种图形的默认装配 |
| `src/builtins/shapes/index.ts` | kernel | added | 0 | 1 | 1 | 0 | Phase 1 内置命令与六种图形的默认装配 |
| `src/cli/CliApplication.ts` | kernel | kept | 233 | 89 | -144 | -58 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/cli/CommandTokenizer.ts` | kernel | kept | 25 | 25 | 0 | 0 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/commands/AddToCommand.ts` | kernel | kept | 36 | 36 | 0 | 0 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/commands/BackCommand.ts` | kernel | kept | 34 | 34 | 0 | 0 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/commands/Command.ts` | kernel | deleted | 7 | 0 | -7 | 0 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/commands/CommandHistory.ts` | kernel | kept | 51 | 51 | 0 | 0 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/commands/CreateCommand.ts` | kernel | kept | 41 | 42 | 1 | 0 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/commands/DeleteCommand.ts` | kernel | kept | 30 | 30 | 0 | 0 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/commands/EditingCommand.ts` | kernel | deleted | 33 | 0 | -33 | -3 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/commands/EditingOperation.ts` | kernel | added | 0 | 33 | 33 | 3 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/commands/FrontCommand.ts` | kernel | kept | 34 | 34 | 0 | 0 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/commands/GroupCommand.ts` | kernel | kept | 42 | 42 | 0 | 0 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/commands/MoveCommand.ts` | kernel | kept | 43 | 43 | 0 | 0 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/commands/ScaleCommand.ts` | kernel | kept | 31 | 31 | 0 | 0 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/commands/SetCommand.ts` | kernel | kept | 33 | 69 | 36 | 19 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/commands/UngroupCommand.ts` | kernel | kept | 38 | 38 | 0 | 0 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/core/attributes/AttributeTransaction.ts` | kernel | added | 0 | 102 | 102 | 14 | 扩展点调用机制与插件激活事务 |
| `src/core/attributes/index.ts` | kernel | added | 0 | 2 | 2 | 0 | 扩展点调用机制与插件激活事务 |
| `src/core/commands/CommandDispatcher.ts` | kernel | added | 0 | 17 | 17 | 3 | 扩展点调用机制与插件激活事务 |
| `src/core/commands/DefaultCommandContext.ts` | kernel | added | 0 | 47 | 47 | 2 | 扩展点调用机制与插件激活事务 |
| `src/core/commands/index.ts` | kernel | added | 0 | 2 | 2 | 0 | 扩展点调用机制与插件激活事务 |
| `src/core/plugins/DefaultPluginContext.ts` | kernel | added | 0 | 14 | 14 | 1 | 扩展点调用机制与插件激活事务 |
| `src/core/plugins/PluginActivationManager.ts` | kernel | added | 0 | 217 | 217 | 41 | 扩展点调用机制与插件激活事务 |
| `src/core/plugins/index.ts` | kernel | added | 0 | 8 | 8 | 0 | 扩展点调用机制与插件激活事务 |
| `src/core/registries/AttributeHandlerRegistry.ts` | kernel | added | 0 | 51 | 51 | 4 | 扩展点调用机制与插件激活事务 |
| `src/core/registries/CommandRegistry.ts` | kernel | added | 0 | 49 | 49 | 6 | 扩展点调用机制与插件激活事务 |
| `src/core/registries/ShapeProviderRegistry.ts` | kernel | added | 0 | 116 | 116 | 11 | 扩展点调用机制与插件激活事务 |
| `src/core/registries/TreeDecoratorRegistry.ts` | kernel | added | 0 | 46 | 46 | 4 | 扩展点调用机制与插件激活事务 |
| `src/core/registries/index.ts` | kernel | added | 0 | 7 | 7 | 0 | 扩展点调用机制与插件激活事务 |
| `src/core/trees/TreeRenderer.ts` | kernel | added | 0 | 61 | 61 | 9 | 扩展点调用机制与插件激活事务 |
| `src/core/trees/index.ts` | kernel | added | 0 | 1 | 1 | 0 | 扩展点调用机制与插件激活事务 |
| `src/doc/README.md` | doc | added | 0 | 5 | 5 | 0 | 设计与过程文档 |
| `src/errors/EditorError.ts` | kernel | kept | 6 | 6 | 0 | 0 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/main.ts` | assembly | kept | 22 | 3 | -19 | -1 | 装配处：插件实例化、配置加载与进程入口 |
| `src/model/DocumentSavepoint.ts` | kernel | added | 0 | 34 | 34 | 2 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/model/ShapeFactory.ts` | kernel | kept | 103 | 45 | -58 | -19 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/model/ShapePlacement.ts` | kernel | kept | 7 | 7 | 0 | 0 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/model/SvgDocument.ts` | kernel | kept | 277 | 304 | 27 | 2 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/model/shapes/CircleShape.ts` | kernel | kept | 61 | 61 | 0 | 0 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/model/shapes/EllipseShape.ts` | kernel | kept | 67 | 67 | 0 | 0 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/model/shapes/GroupShape.ts` | kernel | kept | 71 | 82 | 11 | 0 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/model/shapes/LineShape.ts` | kernel | kept | 61 | 61 | 0 | 0 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/model/shapes/RectShape.ts` | kernel | kept | 69 | 69 | 0 | 0 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/model/shapes/Shape.ts` | kernel | kept | 111 | 131 | 20 | 4 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/model/shapes/TextShape.ts` | kernel | kept | 62 | 62 | 0 | 0 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/persistence/SimpleXmlParser.ts` | kernel | kept | 74 | 74 | 0 | 0 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/persistence/SvgReadResult.ts` | kernel | kept | 6 | 6 | 0 | 0 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/persistence/SvgReader.ts` | kernel | kept | 97 | 90 | -7 | -3 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/persistence/SvgWriter.ts` | kernel | kept | 19 | 19 | 0 | 0 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/persistence/XmlElement.ts` | kernel | kept | 6 | 6 | 0 | 0 | CLI 内核：扩展点、注册表、分发、事务、领域模型与内置默认实现 |
| `src/plugins/box/BoxAttributeHandlers.ts` | plugin | added | 0 | 38 | 38 | 4 | box 图形与 fill/label 属性插件 |
| `src/plugins/box/BoxShape.ts` | plugin | added | 0 | 30 | 30 | 6 | box 图形与 fill/label 属性插件 |
| `src/plugins/box/BoxShapeProvider.ts` | plugin | added | 0 | 46 | 46 | 8 | box 图形与 fill/label 属性插件 |
| `src/plugins/box/index.mts` | plugin | added | 0 | 18 | 18 | 0 | box 图形与 fill/label 属性插件 |
| `src/plugins/box/package.json` | plugin | added | 0 | 10 | 10 | 0 | box 图形与 fill/label 属性插件 |
| `src/plugins/command-dir/DirCommand.ts` | plugin | added | 0 | 30 | 30 | 8 | dir 命令插件与目录适配器 |
| `src/plugins/command-dir/DirPlugin.ts` | plugin | added | 0 | 12 | 12 | 1 | dir 命令插件与目录适配器 |
| `src/plugins/command-dir/DirectoryReader.ts` | plugin | added | 0 | 9 | 9 | 0 | dir 命令插件与目录适配器 |
| `src/plugins/command-dir/NodeDirectoryReader.ts` | plugin | added | 0 | 12 | 12 | 3 | dir 命令插件与目录适配器 |
| `src/plugins/command-dir/index.mts` | plugin | added | 0 | 6 | 6 | 0 | dir 命令插件与目录适配器 |
| `src/plugins/command-dir/package.json` | plugin | added | 0 | 11 | 11 | 0 | dir 命令插件与目录适配器 |
| `src/plugins/command-stats/StatsCommand.ts` | plugin | added | 0 | 29 | 29 | 9 | stats 命令插件 |
| `src/plugins/command-stats/StatsPlugin.ts` | plugin | added | 0 | 8 | 8 | 1 | stats 命令插件 |
| `src/plugins/command-stats/index.mts` | plugin | added | 0 | 4 | 4 | 0 | stats 命令插件 |
| `src/plugins/command-stats/package.json` | plugin | added | 0 | 11 | 11 | 0 | stats 命令插件 |
| `src/plugins/tree-box-label/index.mts` | plugin | added | 0 | 17 | 17 | 4 | 树标签 (box) |
| `src/plugins/tree-box-label/package.json` | plugin | added | 0 | 7 | 7 | 0 | 树标签 (box) |
| `src/plugins/tree-star/index.mts` | plugin | added | 0 | 23 | 23 | 8 | 树标签 modified-star |
| `src/plugins/tree-star/package.json` | plugin | added | 0 | 7 | 7 | 0 | 树标签 modified-star |
| `tests/AttributeHandlerIntegration.test.ts` | test | added | 0 | 145 | 145 | 37 | 测试 |
| `tests/BoxPlugin.test.ts` | test | added | 0 | 191 | 191 | 7 | 测试 |
| `tests/CliApplication.test.ts` | test | kept | 137 | 137 | 0 | 0 | 测试 |
| `tests/CommandAssembly.test.ts` | test | added | 0 | 90 | 90 | 8 | 测试 |
| `tests/CommandDispatch.test.ts` | test | added | 0 | 38 | 38 | 5 | 测试 |
| `tests/CommandPlugins.test.ts` | test | added | 0 | 129 | 129 | 21 | 测试 |
| `tests/ConfiguredPluginAssembly.test.ts` | test | added | 0 | 106 | 106 | 8 | 测试 |
| `tests/DirCommand.test.ts` | test | added | 0 | 88 | 88 | 11 | 测试 |
| `tests/ETranscripts.test.ts` | test | added | 0 | 192 | 192 | 11 | 测试 |
| `tests/ExtensionRegistries.test.ts` | test | added | 0 | 187 | 187 | 5 | 测试 |
| `tests/Phase1Regression.test.ts` | test | added | 0 | 95 | 95 | 0 | 测试 |
| `tests/PluginActivationManager.test.ts` | test | added | 0 | 281 | 281 | 10 | 测试 |
| `tests/ShapeProviderIntegration.test.ts` | test | added | 0 | 78 | 78 | 8 | 测试 |
| `tests/StatsCommand.test.ts` | test | added | 0 | 37 | 37 | 0 | 测试 |
| `tests/SvgPersistence.test.ts` | test | kept | 80 | 80 | 0 | 0 | 测试 |
| `tests/TraditionalUndoRedo.test.ts` | test | kept | 133 | 133 | 0 | 0 | 测试 |
| `tests/TreeDecoratorIntegration.test.ts` | test | added | 0 | 90 | 90 | 13 | 测试 |
| `tests/TreeLabelPlugins.test.ts` | test | added | 0 | 70 | 70 | 4 | 测试 |
| `tests/helpers/commandDoubles.ts` | test | added | 0 | 31 | 31 | 4 | 测试 |
| `tests/helpers/commandSession.ts` | test | added | 0 | 49 | 49 | 11 | 测试 |
| `tsconfig.json` | other | kept | 19 | 19 | 0 | 0 | 工程元数据 |
