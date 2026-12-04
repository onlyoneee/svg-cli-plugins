# D · 树标签与插件装配

先运行 npm ci 和 npm run build。两个入口共享同一 CLI 和插件激活事务。

| 启动命令 | 装配方式 |
| --- | --- |
| node dist/src/main.js | 仅 Phase 1 内置功能 |
| node dist/src/assembly/command-plugins-main.mjs | 代码装配 |
| node dist/src/main.js --config plugins.config.json | 配置装配 |

根目录的配置和代码入口均依次装入 stats、dir、box-type-label、modified-star。C 的 box 图形插件接入后，分别在代码入口和配置中追加同一个插件，即可使用 create box。box 插件应提供与自身贡献一致的 package.json，声明 shapes 为 box、attributes 为 box-fill 和 box-label。box 类型标签可以独立安装，它通过公开 kind 识别节点。

配置文件必须包含 plugins 数组。每项的 module 是非空字符串，enabled 可选且必须是布尔值，options 可选且以 JSON 值原样传给 activate(context, options)。加载器以配置文件为锚点，用 Node 的 createRequire.resolve 查找包名或路径，再动态导入解析到的入口。相对路径因此以配置所在目录为基准。包可通过 package.json 的 main 指定入口，也可提供兼容 require 解析条件的 exports。模块须默认导出具有 activate 方法的插件实例。

## ADR · 按保存点内容标记修改

init 建立空画布基准，read 和 save 成功后建立新的基准，失败保留旧基准。新增节点立即标星。每次渲染将当前内容与基准比较，undo 回到保存点时清星，redo 重新造成差异时恢复。区分保存点和历史屏障，canvas 调整尺寸仍会形成历史屏障，也会在尺寸发生变化时标星。

文档保存的是每个节点和画布的 SHA-256 指纹。节点指纹考虑自身 SVG 内容、父节点和有序子节点，因此编辑会向祖先传播。删除和重排通过容器子节点序列体现。树装饰器从公开只读接口获取变化集合，每次渲染只查询一次。插件实例各自缓存本次渲染的结果。标签按注册顺序拼接，默认显示为 (box) *。

## ADR · 注册后验证清单，验证后提交

配置解析先验证全部条目，再按配置顺序逐个解析、导入和激活，enabled 为 false 时跳过。装配层检查包清单格式，激活管理器在暂存上下文执行 activate，对比四类已注册名称集合与 contributes，缺省类别为空。提交产生冲突时恢复注册表，保留先前已成功的插件。错误写入 stderr，并继续处理后续插件。目标模块解析和模块求值分开，依赖错误按加载失败报告。

## 验收

- npm test 覆盖 Phase 1 基线、标签状态机、错误分类、异步激活、options、启停、回滚、加载顺序和真实 CLI 的双装配输出。
- 代码装配差异见 0b6a643，运行代码为新增 box 标签插件及一个组合根文件。
- 配置装配差异见 9186e5e，新增星号插件及修改根配置。

已在独立工作树验证 C 分支 0b288bf。按上述约定补齐 box 包清单并装入两种入口后，合计 78 项测试通过。Phase 1 §6 基础会话（19 条命令）及 §6.1 版本 B 的真实 box 会话（12 条命令）在两种入口的输出逐字节一致。
