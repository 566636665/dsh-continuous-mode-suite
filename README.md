# dsh-continuous-mode-suite

**中文优先** · 非官方社区合仓发行版 · MIT

DeepSeek Harness「持续质量模式」插件 **dsh-continuous-mode** 与其**图形设置页伴生插件 dsh-continuous-mode-settings** 的合并仓库。插件本体代码与上游 v1.13.1 完全一致（零改动）；设置页为本仓库新增作品，补齐上游缺失的图形设置入口。

**仓库地址**：<https://github.com/566636665/dsh-continuous-mode-suite> · 共同维护：[566636665](https://github.com/566636665)（黄智远）与 [gt33a](https://github.com/gt33a)（均具 push 权限）。

## 来源与署名

- **上游原项目**：[KaFuuChino2006/dsh-continuous-mode](https://github.com/KaFuuChino2006/dsh-continuous-mode)，基线 **v1.13.1**（tag `v1.13.1`）。插件本体（根目录 `index.js`、`client.js`、`cordis.patch.yml`、`contrib/` 等）逐字节保持上游原样；上游 README 原文保留于 [`UPSTREAM-README.md`](UPSTREAM-README.md)。
- **本仓库共同作者**：黄智远（[github.com/566636665](https://github.com/566636665)）与 gt33a（[github.com/gt33a](https://github.com/gt33a)）。新增作品为 `settings-page/` 与本仓库文档。
- 许可证：MIT。上游部分版权 © 2026 KaFuuChino2006；新增部分版权 © 2026 黄智远、gt33a。完整声明见 [`LICENSE`](LICENSE)。**再分发时须保留全部版权与许可声明。**

## 目录结构

```
├─ index.js / client.js / cordis.patch.yml / package.json   # 上游插件 v1.13.1，未改动
├─ contrib/                                                  # 上游配套可靠性插件源码（MIT，独立打包，可选）
├─ settings-page/                                            # 新增：伴生图形设置页 @1.0.1
├─ LICENSE / README.md / CHANGELOG.md / UPSTREAM-README.md
├─ upstream-digests.json                                     # 上游 43 文件 sha256 + 官方 tag 包 sha256
├─ scripts/verify-upstream.mjs                               # 上游漂移审计（离线 / --online）
├─ scripts/run-tests.mjs                                     # 运行不依赖宿主的 3 个上游测试
└─ test/ assets/ preview.png                                 # 上游附带测试与素材
```

## 兼容性

- 要求 **DeepSeek Harness ≥ 0.3.0-rc.2**（插件 `engines.dsh`）。已在 0.3.0-rc.2 桌面版实测。
- **0.4.x 未验证**：上游 v1.13.2 要求 ≥0.3.0-rc.4、v1.14.0 要求 ≥0.4.0-alpha.1；本合仓基线为 v1.13.1，请勿宣称兼容更新宿主。

## 安装

两个包分别安装（顺序不限）：

1. **插件本体**：Release 附件 `dsh-continuous-mode-1.13.1.tgz`，或 `dsh plugin add github:<owner>/<repo>`（根目录即插件包），或本地路径 `dsh plugin add <仓库目录>`。
2. **设置页**：Release 附件 `dsh-continuous-mode-settings-1.1.1.tgz`，或本地路径 `dsh plugin add <仓库目录>/settings-page`。

安装后刷新或重开 DSH。设置页仅在宿主提供 `dsh-continuous-mode` 配置时自动出现（`configForms.whileServed` 条件注册），插件被停用时设置页自动撤下。

## 使用

- 模型菜单中的 `∞` 开关与推理强度滑杆：上游原有交互，见 [`UPSTREAM-README.md`](UPSTREAM-README.md)。
- **图形设置（本仓库新增）**，两处入口等价：
  - 设置对话框 →「持续模式」栏；
  - 插件页 → dsh-continuous-mode 行 → 配置箭头。
- 表单 6 项：`autoEnable`（允许 AI 自主选择，默认关）与 5 个复核预算限额（默认 48 / 1440 / 1024 / 3 / 20，带范围校验）。保存即写入 profile 原生配置；`autoEnable` 即时生效，数值限额于插件下次挂载生效。
- **预设（v1.1.0，导出 v1.1.1 改进）**：`恢复默认` 将六值暂存为默认；`导出 JSON` 经宿主只读 `/export` 路由以 `Content-Disposition` 直接下载 `continuous-mode-settings-preset.json`（v1.1.1 起不再用客户端 Blob，修复 Electron 下滞留 `.tmp` 的问题）；`导入 JSON` 读取预设文件（键白名单 + 类型 + 整数范围校验，允许部分键），暂存后仍需保存才写入。
- **实时门控指示（v1.1.0）**：`autoEnable` 旁徽标显示 `continuous_mode_enable` 工具当前是否注册（宿主只读路由 `/continuous-mode-settings/api/gate`，3 秒轮询，需会话鉴权）。注意：上游插件的工具注册态在**下一次提示装配或插件重挂载**时才随配置刷新，故徽标相对配置变更可能有至多一次装配的滞后；徽标始终反映真实注册态。

## 相对上游的变更

- 新增 `settings-page/`（dsh-continuous-mode-settings@1.0.1）：以 DSH 原生 configForms + 插槽机制注册设置页；1.0.1 修复 1.0.0 因 store 方法未绑定导致的设置栏空白。
- `settings-page/` 升级 **1.1.0**：预设（恢复默认 / JSON 导出 / JSON 导入，经 form.mutate 与范围校验）+ autoEnable 实时门控指示（宿主只读 gate 路由）。
- `settings-page/` 升级 **1.1.1**：导出改服务端驱动下载（`/export` + Content-Disposition），下载直接落成正确 `.json` 文件名。
- 根 `README.md` 替换为本文件（上游原文存 `UPSTREAM-README.md`）；新增 `CHANGELOG.md`；`LICENSE` 在上游版权行后叠加共同作者版权行。
- **插件本体代码零改动。**

## 已知上游文档偏差（转发须知）

上游 README 声称「设置 → 插件 → dsh-continuous-mode」存在图形开关，但上游各版本（v1.13.1 / v1.14.0 及常见 fork）客户端代码均未实现设置页。本合仓以 `settings-page/` 补齐该入口；转发本仓库时请保留此说明，避免误导接收者。

## 来源校验（provenance）

- [`upstream-digests.json`](upstream-digests.json) 记录导入时 43 个上游文件的 sha256，以及上游 tag `v1.13.1` 官方源码包整包 sha256（`55a793bf…`，见清单）。
- 校验：`node scripts/verify-upstream.mjs`（离线逐文件比对）；加 `--online` 再下载官方 tag 包比对整包哈希。任一漂移即非零退出。
- **重打包说明**：本仓库 Release 的 `dsh-continuous-mode-1.13.1.tgz` 为 `pnpm pack` 重打包产物（整包大小/哈希随每次重打包变化，以 Release 资产为准），与上游官方 Release 资产（556818 B，sha256 `1ddbc022f6454d978538c696c239bab7fab22aa04732d06d481a902e0ca6adf9`，已记录于清单 `officialReleaseAsset`）整包哈希不同属正常；文件级同一性以上述 digest 清单为准。

## 测试

- 不依赖 DSH 宿主：`node scripts/run-tests.mjs`（client-style / review-gate / task-reliability-advisory 共 3 个文件）。
- 预设校验：`node scripts/test-presets.mjs`（vm 加载 settings-page/client.js 的 `__test.validatePreset`，15 用例，含越界/非整数/字符串数字/未知键/非布尔/空对象/部分键/边界值）。
- 依赖宿主：`test/task-reliability-{autotrack,goal-guard,ownership}.test.mjs` 经 `contrib/dsh-task-reliability/lib/util.js` 引用宿主包 `dsh-shared`，纯 Node 下模块不存在；请在 DSH 运行环境内执行。

## 问题归属

- **本合仓的问题**（设置页、文档、打包、发行）：提到本仓库 Issues。
- **上游插件本体的问题**：提到 [上游仓库](https://github.com/KaFuuChino2006/dsh-continuous-mode)；根 `package.json` 的 repository/homepage/bugs 字段指向上游，系保持上游字节同一性的必然结果，不代表本合仓的issue 入口。

## 声明

- 本仓库为**非官方**社区作品，与 DeepSeek 官方无关；「dsh-」前缀仅作描述性使用，不暗示官方背书。
- 软件按「原样」提供，**无任何担保**；使用风险自负。
- 贡献与再分发请遵循 MIT 声明保留义务，并在修改时注明变更与基线版本。
