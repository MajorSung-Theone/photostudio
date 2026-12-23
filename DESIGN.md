# PhotoStudio — Photoshop 风格 macOS 图像编辑器

> 目标：用 Craft Anything 的 Study → Build → Check → Ready 流程，从零重构 Photoshop 2026 的桌面工作台为 macOS 可用的本地图像编辑器。
> 不复制 Adobe 的代码、图标、商标或图片；产品名为 **PhotoStudio**。

## 参照物（Study）

- 来源：Adobe 官方帮助页《Photoshop workspace overview》
  <https://helpx.adobe.com/photoshop/desktop/get-started/learn-the-basics/workspace-overview.html>
- 页面内工作区截图（2400×775）：`study/official_workspace_2400.jpg`
- 裁出应用窗口（1040×615，用于对照）：`study/reference_workspace_1040x615.png`
- 放大参照：`study/reference_workspace_1440x852.png`
- 说明：本机没有安装 Photoshop，adobe.com 直连超时；参照为 Adobe 官方公开截图 + 公开文档，不是对本机二进制的逆向。
- 截图所见的 Photoshop 2026 工作台结构：顶部选项栏（AI Assisted / Pro Editor、选区工具选项、Select and Mask）；文档标签；左侧双列工具栏（20 个工具、前景/背景色）；中央画布；底部悬浮快捷操作条；右侧折叠面板列表（Color / Swatches / Gradients / Patterns / Properties / Adjustments / Libraries / Layers / Channels / Paths）；底部状态栏。

## 交付

- `project/app/`：Electron + 原生 HTML/CSS/JS 的编辑器工程（无外部 CDN / 无网络请求）。
- `project/app/README.md`：运行、快捷键、功能、mock 与限制。
- `PhotoStudio.app`（或 `dist/PhotoStudio.app`）：可双击运行的 macOS 应用。
- 截图、对比图、测试报告与 Craft Anything 报告。
- 演示图：`study/demo_nebula_1600x1000.jpg`（Unsplash 照片，见 `study/DEMO_IMAGE_SOURCE.md`）。

## 范围（已与用户确认）

**推荐档：核心可用的 Photoshop 工作台**

- 界面：Photoshop 2026 深色工作台（菜单、选项栏、双列工具栏、文档标签、右面板、状态栏、快捷操作条）。
- 功能：新建/打开图片、图层、移动、矩形/椭圆选框、套索、画笔、橡皮、填充、文字、形状、裁剪、缩放平移、撤销重做、亮度/对比度、色相/饱和度、反相、模糊、锐化、导出 PNG/JPG、.pstudio 工程。
- 不做：PSD 导入导出（未选加码档）、AI 生成、真实账号/云服务。

## 验收

1. Electron 工程 `npm install && npm run build` 通过；`electron . --screenshot <file.png>` 能保存非空窗口截图并退出 0。
2. 1440×900 与 1040×615 无横向滚动、无文字溢出；布局与官方参照的密度和结构相近。
3. 核心工具/图层/调整/撤销/导出全部有 Playwright 或 Electron 自动化断言。
4. 控制台无 error；无外部网络请求；`prefers-reduced-motion` 有效。
5. 关键控件有 `data-testid`（new-document、open-image、export-png、tool-*、doc-canvas、selection-overlay、layer-list、layer-add、layer-duplicate、layer-delete、layer-opacity、layer-blend、zoom-status、quick-actions、dialog-new、dialog-text、dialog-adjust、toast）。

## 设计方向

- 色调：Photoshop 深灰 UI（#323232 / #3a3a3a / #1e1e1e 级），画布工作区更暗，强调色用 Adobe 蓝（#2680eb 附近）。
- 左侧工具栏 2 列；右侧面板宽约 280–300px（默认展开 Layers / Color / Adjustments / History），面板可折叠。
- 初始演示文档：1600×1000，`app/assets/demo-nebula.jpg` 为背景层 + 一个 "Glow" 图层，缩放到适合窗口。
- 快捷操作条：可本地执行的规则型“Prompt to edit”（如 brighter / contrast / grayscale / blur）与 Adjust colors；其余明确提示为演示，不冒充云端 AI。
