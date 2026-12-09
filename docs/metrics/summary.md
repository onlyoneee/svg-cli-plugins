# CLI 指标（由脚本生成）

- 脚本：`scripts/generate-metrics.mjs`
- 基线：`final` (`c355b2bc09bfdcc225dd9e4bf49e5dc32fcdf043`)
- 对比：`HEAD` (`61ab22e01b432c35f8a876e7070ef796f7f3aad9`)
- 排除：`node_modules/`、`dist/`、`docs/metrics/`、`.DS_Store`
- 重新生成：`npm run metrics`

## 内核 / 装配处 / 插件

| 类别 | 文件 final | 文件 HEAD | 行数 final | 行数 HEAD | 行数 Δ | 复杂度 final | 复杂度 HEAD | 复杂度 Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| kernel | 31 | 73 | 1808 | 3338 | 1530 | 333 | 490 | 157 |
| assembly | 1 | 6 | 22 | 196 | 174 | 1 | 69 | 68 |
| plugin | 0 | 19 | 0 | 328 | 328 | 0 | 52 | 52 |
| 合计 | 32 | 98 | 1830 | 3862 | 2032 | 334 | 611 | 277 |

## 不计入三类拆分

| 类别 | 行数 final | 行数 HEAD | 行数 Δ |
| --- | --- | --- | --- |
| test | 350 | 2247 | 1897 |
| doc | 232 | 2598 | 2366 |
| other | 922 | 2581 | 1659 |

圈复杂度是源码决策点的近似值，不是工具链厂商报告。本仓库没有 VSCode 扩展，因此没有单独的扩展增量。
