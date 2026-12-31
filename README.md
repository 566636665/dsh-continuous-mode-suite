# dsh-continuous-mode-suite

**中文优先** · 非官方社区合仓发行版 · MIT

DeepSeek Harness「持续质量模式」插件 **dsh-continuous-mode** 与其**图形设置页伴生插件 dsh-continuous-mode-settings** 的合并仓库。插件本体代码与上游 v1.13.1 完全一致（零改动）；设置页为本仓库新增作品，补齐上游缺失的图形设置入口。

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
└─ test/ assets/ preview.png                                 # 上游附带测试与素材
```

## 兼容性

- 要求 **DeepSeek Harness ≥ 0.3.0-rc.2**（插件 `engines.dsh`）。已在 0.3.0-rc.2 桌面版实测。
- **0.4.x 未验证**：上游 v1.13.2 要求 ≥0.3.0-rc.4、v1.14.0 要求 ≥0.4.0-alpha.1；本合仓基线为 v1.13.1，请勿宣称兼容更新宿主。

## 安装

两个包分别安装（顺序不限）：

1. **插件本体**：Release 附件 `dsh-continuous-mode-1.13.1.tgz`，或 `dsh plugin add github:<owner>/<repo>`（根目录即插件包），或本地路径 `dsh plugin add <仓库目录>`。
2. **设置页**：Release 附件 `dsh-continuous-mode-settings-1.0.1.tgz`，或本地路径 `dsh plugin add <仓库目录>/settings-page`。

安装后刷新或重开 DSH。设置页仅在宿主提供 `dsh-continuous-mode` 配置时自动出现（`configForms.whileServed` 条件注册），插件被停用时设置页自动撤下。

## 使用

- 模型菜单中的 `∞` 开关与推理强度滑杆：上游原有交互，见 [`UPSTREAM-README.md`](UPSTREAM-README.md)。
- **图形设置（本仓库新增）**，两处入口等价：
  - 设置对话框 →「持续模式」栏；
  - 插件页 → dsh-continuous-mode 行 → 配置箭头。
- 表单 6 项：`autoEnable`（允许 AI 自主选择，默认关）与 5 个复核预算限额（默认 48 / 1440 / 1024 / 3 / 20，带范围校验）。保存即写入 profile 原生配置；`autoEnable` 即时生效，数值限额于插件下次挂载生效。

## 相对上游的变更

- 新增 `settings-page/`（dsh-continuous-mode-settings@1.0.1）：以 DSH 原生 configForms + 插槽机制注册设置页；1.0.1 修复 1.0.0 因 store 方法未绑定导致的设置栏空白。
- 根 `README.md` 替换为本文件（上游原文存 `UPSTREAM-README.md`）；新增 `CHANGELOG.md`；`LICENSE` 在上游版权行后叠加共同作者版权行。
- **插件本体代码零改动。**

## 已知上游文档偏差（转发须知）

上游 README 声称「设置 → 插件 → dsh-continuous-mode」存在图形开关，但上游各版本（v1.13.1 / v1.14.0 及常见 fork）客户端代码均未实现设置页。本合仓以 `settings-page/` 补齐该入口；转发本仓库时请保留此说明，避免误导接收者。

## 声明

- 本仓库为**非官方**社区作品，与 DeepSeek 官方无关；「dsh-」前缀仅作描述性使用，不暗示官方背书。
- 软件按「原样」提供，**无任何担保**；使用风险自负。
- 贡献与再分发请遵循 MIT 声明保留义务，并在修改时注明变更与基线版本。
