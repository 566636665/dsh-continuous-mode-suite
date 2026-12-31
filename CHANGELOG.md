# Changelog

## suite-v1.1.1 — 2026-12-31

作者：黄智远（566636665）、gt33a（共同制作）。

### 修复（settings-page 1.1.0 → 1.1.1）

- **导出文件名**：1.1.0 的客户端 Blob + 提前 revoke 在 Electron 下使下载滞留为 `<guid>.tmp`。改为宿主只读 `/continuous-mode-settings/api/export` 路由，值取自原生 settings 镜像，`Content-Disposition: attachment; filename="continuous-mode-settings-preset.json"`；客户端仅触发同源下载，不再创建 Blob。
- 实测：点击导出后下载目录直接出现 `continuous-mode-settings-preset.json`（156 B，六值内容正确），无新增 `.tmp`。字节核算：`JSON.stringify(v,null,2)`=155 B + 末尾换行 1 B = 156 B，与下载实测一致；PowerShell `ConvertTo-Json` fixture 为 4 空格缩进 + UTF-8 BOM(3 B) 共 185 B，二者不同属正常。
- 预设校验改为可复跑：`scripts/test-presets.mjs`（15 用例，vm 加载 `__test.validatePreset`）。

### 发行

- 标签 `suite-v1.1.1`（附注）；Release 附 `dsh-continuous-mode-1.13.1.tgz` 与 `dsh-continuous-mode-settings-1.1.1.tgz`。
- **发行修正（独立复核 REVISE 后整改）**：初版根 tgz 误用 README 修订前的树打包（内附旧 README）。已改为「先提交文档/测试修订、再从 HEAD 重打包」，替换 Release 双资产并将附注标签移至修正提交；README 不再硬编码本仓重打包字节数（随重打包变化，以 Release 资产为准）。
- 插件本体代码仍与上游 v1.13.1 逐字节一致。

## suite-v1.1.0 — 2026-12-31

作者：黄智远（566636665）、gt33a（共同制作）。

### 新增（settings-page 1.0.1 → 1.1.0）

- **设置预设**：恢复默认按钮；导出当前六值为 JSON 预设文件；导入 JSON 预设（键白名单、布尔类型、整数范围校验，允许部分键），暂存后经保存写入原生配置。
- **实时门控指示**：autoEnable 旁徽标反映 `continuous_mode_enable` 工具当前注册态；宿主新增只读路由 `/continuous-mode-settings/api/gate`（需会话鉴权），客户端 3 秒轮询。
- 语义说明：上游工具注册态在下一次提示装配/插件重挂载时随配置刷新，徽标相对配置变更至多滞后一次装配，始终反映真实注册态。

### 验证（DSH 0.3.0-rc.2 桌面版实测）

- 预设校验纯函数 9 用例全过（越界/非整数/未知键/非布尔/空对象/部分键/默认值一致）。
- GUI 端到端：改值保存→恢复默认保存（落盘核对）；导出文件内容核对；导入 77 暂存+保存→恢复 48（落盘核对）。
- 门控双向：配置 false+重挂载→徽标「未注册」且工具移除；配置 true+重挂载→徽标「已注册」且工具添加（宿主日志佐证）。

### 发行

- 标签 `suite-v1.1.0`（附注）；Release 附 `dsh-continuous-mode-1.13.1.tgz`（根 README 更新后重打包）与 `dsh-continuous-mode-settings-1.1.0.tgz`。
- 插件本体代码仍与上游 v1.13.1 逐字节一致。

## suite-v1.0.0 — 2026-12-31

作者：黄智远（566636665）、gt33a（共同制作）。

### 基线

- 导入上游 [KaFuuChino2006/dsh-continuous-mode](https://github.com/KaFuuChino2006/dsh-continuous-mode) **v1.13.1**（tag `v1.13.1`）全部源码与素材；**插件本体代码零改动**。
- 上游 README 原文保留为 `UPSTREAM-README.md`。

### 新增

- `settings-page/`：**dsh-continuous-mode-settings@1.0.1** 伴生图形设置页。
  - 以 DSH 原生 `configForms` + `plugins.row.config` / `settings.section` 插槽注册两个等价设置入口；`whileServed` 条件注册，宿主不提供服务时自动撤下。
  - 表单 6 项：`autoEnable` + 5 个复核预算限额（范围校验、保存/放弃、写入原生 profile 配置）。
  - 1.0.0 → 1.0.1：修复 `useSyncExternalStore` 传入未绑定 store 方法导致设置栏渲染空白的问题。
- 文档：本 `CHANGELOG.md`、替换版 `README.md`、叠加共同作者版权行的 `LICENSE`、`settings-page/LICENSE`。
- `upstream-digests.json`：43 个上游文件 sha256 + 上游 tag v1.13.1 官方源码包整包 sha256（provenance 锚点）。
- `scripts/verify-upstream.mjs`：上游漂移审计（离线逐文件；`--online` 校验官方 tag 包整包哈希）。
- `scripts/run-tests.mjs`：运行 3 个不依赖 DSH 宿主的上游测试；README 注明其余 3 个需宿主环境。
- README 增补：仓库地址与共同维护者、来源校验、测试、问题归属（本仓 vs 上游）、重打包说明。

### 验证（2026-12-31，DSH 0.3.0-rc.2 桌面版实测）

- 两入口屏上渲染 6 项设置，默认值与范围提示正确。
- 双向写入：勾选 `autoEnable` 保存 → profile 补丁落盘 `true` 且 `continuous_mode_enable` 工具出现；取消保存 → 落盘 `false` 且工具消失。
- 设置页停用/插件停用时入口自动撤下（条件注册机制）。

### 发行

- 远程仓库：<https://github.com/566636665/dsh-continuous-mode-suite>（公开）。
- 共同维护：566636665（owner）与 gt33a（push 协作者，邀请已接受）。
- 标签 `suite-v1.0.0`（附注标签）；Release `suite-v1.0.0` 附 `dsh-continuous-mode-1.13.1.tgz` 与 `dsh-continuous-mode-settings-1.0.1.tgz`。

### 许可

- MIT。上游部分 © 2026 KaFuuChino2006；新增部分 © 2026 黄智远、gt33a。再分发须保留全部声明。
