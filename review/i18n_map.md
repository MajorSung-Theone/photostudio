# PhotoStudio 中文本地化地图（i18n_map）

**审计范围（只读）**：app/index.html、app/js/app.js、app/js/engine.js、app/main.js、app/preload.js（按任务要求，未审 selftest/测试文件）。本报告是本次审计唯一写入的文件；未改动任何应用文件。

**快照**：2026-12-22 21:47 CST —— index.html 575 行；app.js 5692 行（21:50 又增至 5967 行，新增附件事件接线与红框换图工具）；engine.js 568 行；main.js 512 行；preload.js 33 行。
> ⚠️ 审计期间 index.html 与 app.js 在并发修改（21:45 附件 UI；21:47 红框换图工具；21:50 附件事件接线）。**行号是近似值，原文是最可靠的键**：请用原文搜索定位，例如：`grep -nF "Nothing to undo." app/js/app.js`。21:50 最新 app.js 的 AI 区段行号约比本表大 30–200 行（例：aiRenderChat 5007→5205）。
> 本表行号沿用 21:47 快照；已在 21:50 后新增且没有变化的字面量不受影响。

> **状态更新（21:55）**：lead 已开始把译文落到 index.html（21:53 起，行数不变、行号仍对齐；部分用词与本表建议略有出入，如“图片”对“图像”、“步数预算”对“步数上限”——按项目最终统一术语即可）。app.js 21:55 仍有小改动，行数 5967 未变。

**计数**：共 **940 条映射**（按映射表行 / 出现位置计）——index.html **226**、app.js **623**、engine.js **16**、main.js **75**。按原文去重后 **761** 条。另有 index.html 已中文化 12 行（附件 UI，保持即可）与 10 条保留不译项（PhotoStudio、px、RGB/8 等），未计入 940。

**本表怎么用**
1. §0 是术语与写法约定；先统一用词。
2. §1 是 index.html 的静态文案；每行给出 `行 | 属性/位置 | 原文 | 建议中文`。
3. §2 是 app.js 的动态文案，按区域分组，带行号；`toast 模板` 等条目保留 `${...}` 占位符，直接替换字面文字即可。
4. §3 是 engine.js 的 16 个混合模式标签和 main.js 的原生菜单/对话框文案。
5. §4 是**不要翻译**的协议/内部字符串；§5 是**同一字面量既当 UI 文案又参与逻辑比较**的地雷清单——改文案前先读 §5。
6. 建议实现顺序：先改 §5 的常量/比较，再替换 §1–§3 的文案，最后跑一遍现有 selftest 看断言（见 §6）。

---

## 0. 术语与写法约定

### 0.1 指定术语（必须沿用）

| English | 中文 |
|---|---|
| Agent（tab） | AI 助手 |
| Panels | 面板 |
| Layers | 图层 |
| History | 历史记录 |
| Adjustments | 调整 |
| Properties | 属性 |
| Color | 颜色 |
| opacity | 不透明度 |
| blend mode | 混合模式 |
| stroke | 描边 |
| feather | 羽化 |
| marquee | 选框 |
| eraser | 橡皮擦 |
| bucket | 油漆桶 |
| eyedropper | 吸管 |
| crop | 裁剪 |
| undo | 撤销 |
| redo | 重做 |

### 0.2 补充固定译名

| English | 中文 | 说明 |
|---|---|---|
| AI Assisted | AI 辅助 | 工作区模式名（不是 AI 助手） |
| Pro Editor | 专业编辑 | 工作区模式名 |
| AI Assistant | AI 助手 | 与 Agent 标签统一 |
| Prompt to edit | 指令编辑 | 本地规则功能名；不是 AI 助手 |
| selection | 选区 | 不是“选择” |
| active layer | 当前图层 | 不用“活动图层” |
| current layer | 当前图层 | |
| document | 文档 | |
| canvas | 画布 | |
| screen / display | 屏幕 | |
| toast | 提示 | 实现细节，不显示 |
| Apply | 应用 | |
| Cancel | 取消 | |
| Done | 完成 | |
| Deny / Allow | 拒绝 / 允许 | 审批对话框 |
| demo placeholder | 演示占位 | 不要译成“演示版” |
| AI request | AI 请求 | |
| context | 上下文 | 不是“语境” |
| step budget | 步数上限 | |
| chat | 对话 | 不用“聊天”作名词；聊天记录 = chat history |
| new chat | 新对话 | |
| tool activity | 工具活动 | |
| attachment | 附件 | 新功能 |

### 0.3 快捷键写法

- **菜单快捷键**：保留现有符号：`⌘N`、`⇧⌘S`、`⌘]`、`⌘[`、`⇧⌘E`、`⌘Z`、`⇧⌘Z` 等，不动。
- **tooltip / aria-label**：把 `Cmd+` 改 `⌘`，`Shift+Cmd+` 改 `⇧⌘`，`Shift+` 改 `⇧`；如 `Undo (Cmd+Z)` → `撤销（⌘Z）`。
- **句子里的按键**：保留 `Shift`、`Alt`、`Space`、`Enter`、`Esc` 原词（例：`按住 Shift`、`按 Enter 应用`、`Esc 取消`）。
- 全角中文括号（ ）包快捷键：`撤销（⌘Z）`；快捷键表里保留原样 `⌘Z / ⇧⌘Z`。

### 0.4 标点与格式

- 中文使用全角标点：，。：；！？；引号用 “ ”（与现有中文一致）。
- 动态名称沿用现有中文引号：`“${name}”`；模板串保留 ` · ` 间隔和占位符。
- 中英文/数字之间留一个空格：`导出为 PNG`、`1 到 8000 px`、`按 ⌘Z 撤销`。
- 保留不译：`PhotoStudio`、`Magpie`、`.pstudio`、`PNG` / `JPG`、`RGB/8`、`sRGB IEC61966-2.1`、`px`、`ppi`、`%`、`1:1`、`100%`。
- 去掉句末英文句点，改中文句号；toast 可保留或不加句号，本表统一加中文句号。
- 数字范围：`1–8000 px` 或 `1 到 8000 px` 均可；本表采用“1 到 8000 px”。
- 全表使用 **“”** 引号，不用英文引号。

---

## 1. index.html 静态 UI 文案

> 覆盖：所有 text node、aria-label、title、placeholder，以及会显示在界面上的默认值。行号=21:45 快照。
> 已中文化的附件 UI 行（366–410 局部）见 §1.10，不重复计。

### 1.1 顶栏、模式切换、文档标签、左侧工具栏（76–152）

| 行 | 属性/位置 | 原文 | 建议中文 |
|---|---|---|---|
| 76 | brand title | PhotoStudio — local offline image editor | PhotoStudio — 本地离线图像编辑器 |
| 80 | nav aria-label | Application menu | 应用菜单 |
| 81 | 菜单 | File | 文件 |
| 82 | 菜单 | Edit | 编辑 |
| 83 | 菜单 | Image | 图像 |
| 84 | 菜单 | Layer | 图层 |
| 85 | 菜单 | Select | 选择 |
| 86 | 菜单 | Filter | 滤镜 |
| 87 | 菜单 | View | 视图 |
| 88 | 菜单 | Help | 帮助 |
| 91 | aria-label | Open image or project (Cmd+O) | 打开图像或项目（⌘O） |
| 91 | title | Open image or .pstudio project (Cmd+O) | 打开图像或 .pstudio 项目（⌘O） |
| 94 | aria-label | Save project (Cmd+S) | 保存项目（⌘S） |
| 94 | title | Save project (Cmd+S) | 保存项目（⌘S） |
| 97 | aria-label | Export PNG | 导出 PNG |
| 97 | title | Export visible layers as PNG (Shift+Cmd+E) | 将可见图层导出为 PNG（⇧⌘E） |
| 99 | 文本 | Export PNG | 导出 PNG |
| 101 | title（离线徽章） | The app makes no network requests on its own — only the AI Assistant sends your prompt and a canvas screenshot to the local Magpie gateway, and only when you send it a message | 应用本身不会发起任何网络请求 — 只有 AI 助手会在你发送消息时，把你的指令和画布截图发送到本地 Magpie 网关。 |
| 102 | 文本 | Offline | 离线 |
| 109 | aria-label | Tool options | 工具选项 |
| 110 | aria-label | Workspace mode | 工作区模式 |
| 111 | title（AI 辅助） | AI Assisted workspace — local rule-based helpers only, nothing is sent over the network. Model-driven edits live in AI Assistant: only when you send it a message are your prompt and a canvas screenshot sent through the local Magpie gateway to the chosen model. | AI 辅助工作区 — 仅提供本地规则辅助，不会通过网络发送任何内容。模型驱动的编辑在 AI 助手中：只有你发送消息时，指令和画布截图才会经本地 Magpie 网关发送给所选模型。 |
| 112 | 文本 | AI Assisted | AI 辅助 |
| 114 | title（专业编辑） | Pro Editor workspace | 专业编辑工作区 |
| 115 | 文本 | Pro Editor | 专业编辑 |
| 123 | aria-label | Open documents | 已打开的文档 |
| 125 | aria-label | New document (Cmd+N) | 新建文档（⌘N） |
| 125 | title | New Document (Cmd+N) | 新建文档（⌘N） |
| 134 | aria-label | Tools | 工具 |
| 135 | aria-label | Editing tools | 编辑工具 |
| 137 | aria-label | Foreground and background colors | 前景色和背景色 |
| 138 | aria-label | Foreground color | 前景色 |
| 138 | title | Foreground color — click to edit | 前景色 — 点击编辑 |
| 139 | aria-label | Background color | 背景色 |
| 139 | title | Background color — click to edit | 背景色 — 点击编辑 |
| 140 | aria-label | Swap foreground and background colors (X) | 交换前景色和背景色（X） |
| 140 | title | Swap foreground and background colors (X) | 交换前景色和背景色（X） |
| 143 | aria-label | Reset to default black and white colors (D) | 恢复默认黑白颜色（D） |
| 143 | title | Default foreground and background colors (D) | 默认前景色和背景色（D） |
| 149 | aria-label | Fit on screen (0) | 适合屏幕（0） |
| 149 | title | Fit on Screen (0) | 适合屏幕（0） |
| 152 | aria-label | Actual pixels 100% (1) | 实际像素 100%（1） |
| 152 | title | Actual Pixels 100% (1) | 实际像素 100%（1） |

### 1.2 画布空状态、快捷操作、指令编辑浮层（156–224）

| 行 | 属性/位置 | 原文 | 建议中文 |
|---|---|---|---|
| 156 | aria-label | Canvas workspace | 画布工作区 |
| 159 | aria-label | Document canvas | 文档画布 |
| 173 | h2 | No open documents | 没有打开的文档 |
| 174 | p | Create a new document or open an image to start editing locally. | 新建文档或打开图像，即可开始在本地编辑。 |
| 176 | 按钮 | New Document | 新建文档 |
| 177 | 按钮 | Open Image… | 打开图像… |
| 183 | aria-label | Quick actions | 快捷操作 |
| 184 | title | Describe a local rule-based edit | 描述要执行的本地规则编辑 |
| 185 | 文本 | Prompt to edit | 指令编辑 |
| 188 | title | Remove background (local demo) | 移除背景（本地演示） |
| 189 | 文本 | Remove background | 移除背景 |
| 192 | title | Adjust colors — open Brightness/Contrast | 调整颜色 — 打开亮度/对比度 |
| 193 | 文本 | Adjust colors | 调整颜色 |
| 196 | aria-label | Undo | 撤销 |
| 196 | title | Undo (Cmd+Z) | 撤销（⌘Z） |
| 199 | aria-label | Redo | 重做 |
| 199 | title | Redo (Shift+Cmd+Z) | 重做（⇧⌘Z） |
| 202 | aria-label | Export PNG | 导出 PNG |
| 202 | title | Export PNG | 导出 PNG |
| 206 | title | More local actions | 更多本地操作 |
| 207 | 文本 | More | 更多 |
| 211 | aria-label | Prompt to edit | 指令编辑 |
| 214 | 文本 | Prompt to edit | 指令编辑 |
| 215 | 文本 | Local rules · offline | 本地规则 · 离线 |
| 218 | placeholder | e.g. brighter, contrast, grayscale, blur 6… | 例如：brighter、contrast、grayscale、blur 6…（仅支持英文指令） |
| 218 | aria-label | Local edit prompt | 本地编辑指令 |
| 219 | 按钮 | Apply | 应用 |
| 221 | aria-label | Suggested local prompts | 建议的本地指令 |
| 224 | aria-label | More actions | 更多操作 |

### 1.3 右侧标签、紧凑栏、颜色 / 属性 / 调整 / 图层 / 历史面板（229–327）

| 行 | 属性/位置 | 原文 | 建议中文 |
|---|---|---|---|
| 229 | aria-label | Panels | 面板 |
| 230 | aria-label | Sidebar view | 侧边栏视图 |
| 231 | title（AI 助手 tab） | Agent — describe an edit; the model uses PhotoStudio tools (Shift+Cmd+A) | AI 助手 — 描述要做的编辑，模型会使用 PhotoStudio 工具（⇧⌘A） |
| 232 | 文本 | Agent | AI 助手 |
| 234 | title（面板 tab） | Color, Properties, Adjustments, Layers, History | 颜色、属性、调整、图层、历史记录 |
| 235 | 文本 | Panels | 面板 |
| 239 | aria-label | Panel list | 面板列表 |
| 240 | 文本 | Panels | 面板 |
| 241 | aria-label | Open Agent | 打开 AI 助手 |
| 241 | title | Agent | AI 助手 |
| 242 | 文本 | Agent | AI 助手 |
| 244 | aria-label | Open Color panel | 打开颜色面板 |
| 244 | 文本 | Color | 颜色 |
| 245 | aria-label | Open Properties panel | 打开属性面板 |
| 245 | 文本 | Properties | 属性 |
| 246 | aria-label | Open Adjustments panel | 打开调整面板 |
| 246 | 文本 | Adjustments | 调整 |
| 247 | aria-label | Open Layers panel | 打开图层面板 |
| 247 | 文本 | Layers | 图层 |
| 248 | aria-label | Open History panel | 打开历史记录面板 |
| 248 | 文本 | History | 历史记录 |
| 250 | title | All editing happens on this Mac | 所有编辑都在本机完成 |
| 251 | 文本 | Local | 本地 |
| 256 | aria-label | Color panel | 颜色面板 |
| 258 | title | Collapse or expand Color | 折叠或展开颜色 |
| 258 | 文本 | Color | 颜色 |
| 259 | 文本（颜色目标） | → FG | → 前景色 |
| 264 | aria-label | Edit foreground color | 编辑前景色 |
| 264 | title | Foreground color — click to edit | 前景色 — 点击编辑 |
| 265 | 文本 | Foreground | 前景色 |
| 267 | aria-label | Swap foreground and background colors | 交换前景色和背景色 |
| 267 | title | Swap colors | 交换颜色 |
| 269 | aria-label | Edit background color | 编辑背景色 |
| 269 | title | Background color — click to edit | 背景色 — 点击编辑 |
| 270 | 文本 | Background | 背景色 |
| 273 | aria-label | Color palette | 调色板 |
| 277 | aria-label | Properties panel | 属性面板 |
| 279 | title | Collapse or expand Properties | 折叠或展开属性 |
| 279 | 文本 | Properties | 属性 |
| 280 | 文本（徽章） | Layer | 图层 |
| 285 | aria-label | Adjustments panel | 调整面板 |
| 287 | title | Collapse or expand Adjustments | 折叠或展开调整 |
| 287 | 文本 | Adjustments | 调整 |
| 288 | 文本 | Non-destructive preview | 无损预览 |
| 291 | aria-label | Image adjustments | 图像调整 |
| 295 | aria-label | Layers panel | 图层面板 |
| 297 | title | Collapse or expand Layers | 折叠或展开图层 |
| 297 | 文本 | Layers | 图层 |
| 298 | 文本 | 2 layers | 2 个图层 |
| 302 | aria-label | Layer blend mode | 图层混合模式 |
| 302 | title | Blend mode | 混合模式 |
| 304 | label | Opacity | 不透明度 |
| 305 | aria-label | Layer opacity | 图层不透明度 |
| 309 | aria-label | Layers | 图层 |
| 311 | aria-label | Move layer up | 上移图层 |
| 311 | title | Bring layer forward (Cmd+]) | 将图层上移一层（⌘]） |
| 312 | aria-label | Move layer down | 下移图层 |
| 312 | title | Send layer backward (Cmd+[) | 将图层下移一层（⌘[） |
| 314 | aria-label | New layer | 新建图层 |
| 314 | title | New layer (Shift+Cmd+N) | 新建图层（⇧⌘N） |
| 315 | aria-label | Duplicate layer | 复制图层 |
| 315 | title | Duplicate layer (Cmd+J) | 复制图层（⌘J） |
| 316 | aria-label | Delete layer | 删除图层 |
| 316 | title | Delete layer | 删除图层 |
| 321 | aria-label | History panel | 历史记录面板 |
| 323 | title | Collapse or expand History | 折叠或展开历史记录 |
| 323 | 文本 | History | 历史记录 |
| 324 | 文本 | 1 state | 1 个状态 |
| 327 | aria-label | History states | 历史记录状态 |

### 1.4 AI 助手面板（332–410，尚未翻译的英文部分）

| 行 | 属性/位置 | 原文 | 建议中文 |
|---|---|---|---|
| 332 | aria-label | AI Agent | AI 助手 |
| 334 | title | Chat history | 聊天记录 |
| 335 | 文本 | New chat | 新对话 |
| 338 | aria-label | Checking Magpie connection | 正在检查 Magpie 连接 |
| 338 | title | Checking Magpie connection | 正在检查 Magpie 连接 |
| 340 | aria-label | New chat | 新对话 |
| 340 | title | New chat | 新对话 |
| 343 | aria-label | Chat history | 聊天记录 |
| 343 | title | Chat history | 聊天记录 |
| 347 | aria-label | Full screen chat | 全屏聊天 |
| 347 | title | Full screen chat | 全屏聊天 |
| 350 | aria-label | Back to panels | 返回面板 |
| 350 | title | Back to panels | 返回面板 |
| 355 | aria-label | Past chats | 历史对话 |
| 360 | 文本（重试按钮） | Retry | 重试 |
| 363 | aria-label | Chat messages | 聊天消息 |
| 394 | aria-label | Run settings | 运行设置 |
| 396 | 文本 | Run settings | 运行设置 |
| 397 | title | Refresh models from Magpie | 从 Magpie 刷新模型 |
| 397 | 文本 | Refresh models | 刷新模型 |
| 400 | 文本 | Step budget | 步数上限 |
| 402 | option | 4 steps | 4 步 |
| 402 | option | 8 steps | 8 步 |
| 402 | option | 16 steps | 16 步 |
| 402 | option | 24 steps | 24 步 |
| 405 | 文本 | Context | 上下文 |
| 406 | 文本 | Auto-compact long chats | 自动压缩长对话 |
| 407 | 文本 | Compact context now | 立即压缩上下文 |
| 408 | 文本 | Older turns are summarized through Magpie. The canvas screenshot is only attached to the latest message. | 较早的对话轮次会经 Magpie 总结。画布截图只附带在最新一条消息中。 |

### 1.5 状态栏（417–426）

| 行 | 属性/位置 | 原文 | 建议中文 |
|---|---|---|---|
| 417 | aria-label | Document status | 文档状态 |
| 418 | title | Zoom level | 缩放级别 |
| 420 | title | Document dimensions | 文档尺寸 |
| 422 | title | Resolution | 分辨率 |
| 424 | title | Color mode | 颜色模式 |
| 426 | 文本 | Ready | 就绪 |

### 1.6 新建文档对话框（433–467）

| 行 | 属性/位置 | 原文 | 建议中文 |
|---|---|---|---|
| 436 | h2 | New Document | 新建文档 |
| 437 | aria-label | Close new document dialog | 关闭新建文档对话框 |
| 442 | label | Name | 名称 |
| 442 | value（默认名） | Untitled-1 | 未命名-1 |
| 444 | label | Width | 宽度 |
| 445 | label | Height | 高度 |
| 448 | label | Background | 背景 |
| 449 | aria-label | Background contents | 背景内容 |
| 450 | radio 标签 | White | 白色 |
| 451 | radio 标签 | Transparent | 透明 |
| 454 | field-note | New documents open with one layer, RGB/8 color and fit-to-window zoom. | 新文档默认包含一个图层，使用 RGB/8 颜色模式，并自动适合窗口缩放。 |
| 457 | side-title | Presets | 预设 |
| 462 | 按钮 | Cancel | 取消 |
| 463 | 按钮 | Create | 创建 |

### 1.7 文字对话框（470–508）

| 行 | 属性/位置 | 原文 | 建议中文 |
|---|---|---|---|
| 473 | h2 | Add Text | 添加文字 |
| 474 | aria-label | Close text dialog | 关闭文字对话框 |
| 478 | label | Text | 文字 |
| 478 | placeholder | Type your text… | 输入文字… |
| 480 | label | Font | 字体 |
| 481 | label | Size | 字号 |
| 483 | label | Style | 样式 |
| 485 | aria-label | Bold | 加粗 |
| 485 | title | Bold | 加粗 |
| 486 | aria-label | Italic | 斜体 |
| 486 | title | Italic | 斜体 |
| 491 | label | Color | 颜色 |
| 492 | label | Alignment | 对齐 |
| 494 | option | Left | 左对齐 |
| 495 | option | Center | 居中 |
| 496 | option | Right | 右对齐 |
| 500 | field-note | Text is rendered on its own editable layer. Double-click the layer thumbnail (or press Edit Text in Properties) to change it later. | 文字会渲染在独立、可编辑的图层上。之后可双击图层缩略图（或在属性中点击“编辑文字”）进行修改。 |
| 503 | 按钮 | Cancel | 取消 |
| 504 | 按钮 | Add Text Layer | 添加文字图层 |

### 1.8 调整对话框（511–533）

| 行 | 属性/位置 | 原文 | 建议中文 |
|---|---|---|---|
| 514 | h2 | Brightness/Contrast | 亮度/对比度 |
| 515 | aria-label | Close adjustment dialog | 关闭调整对话框 |
| 519 | field-label | Apply to | 应用于 |
| 520 | aria-label | Adjustment scope | 调整范围 |
| 521 | radio 标签 | Current Layer | 当前图层 |
| 522 | radio 标签 | All Layers | 所有图层 |
| 526 | field-note | Live preview is shown on the canvas. Cancel restores the original pixels. | 画布上会实时预览。取消可恢复原始像素。 |
| 529 | 按钮 | Cancel | 取消 |
| 530 | 按钮 | Apply | 应用 |
| 540 | aria-label | Close info dialog | 关闭信息对话框 |
| 544 | 按钮 | Done | 完成 |
| 553 | h2 | Allow this edit? | 允许此编辑吗？ |

### 1.9 信息对话框 / AI 审批对话框（536–567）

| 行 | 属性/位置 | 原文 | 建议中文 |
|---|---|---|---|
| 554 | aria-label | Deny and close | 拒绝并关闭 |
| 558 | 文本 | Tool | 工具 |
| 560 | 说明 | You can undo this change afterward from History or the message’s Undo button. | 之后可在历史记录中，或使用该消息的“撤销本轮”按钮撤销此更改。 |
| 563 | 按钮 | Deny | 拒绝 |
| 564 | 按钮 | Allow | 允许 |

### 1.10 index.html 已中文化的附件 UI（21:45 快照，保持即可，不计入 940）

- 366: title 随每条消息发送的上下文；文本 没有文档
- 367: aria-label 待发送的附件
- 368: placeholder 描述修改，或添加图片/文件…；aria-label 描述修改
- 371: aria-label 上传图片或文件；title 上传图片或文件（也可拖入或粘贴）
- 374: title 随每条消息发送当前画布的 JPEG 截图（经本机 Magpie 发给所选模型）
- 377: 文本 截图
- 379: aria-label / title 运行设置
- 383: aria-label AI 模型
- 384: aria-label 发送；title 发送 (Enter)
- 387: aria-label 停止生成；title 停止 — 已做的修改会保留
- 391: Magpie 127.0.0.1:3425 · 本地网关
- 410: 松开即可添加图片或文件

### 1.11 index.html 保留不译 / 技术串（不计入 940）

- 7、78、539：PhotoStudio（产品名，保留）
- 129：RGB/8 · sRGB IEC61966-2.1（色彩配置串，保留）
- 420：1600 × 1000 px；422：300 ppi；424：RGB/8；444 / 445 / 481：px（数字与单位，保留）
- 152：1:1；306：100%（保留）
- 2：`<html lang="en">` → 建议改为 `lang="zh-CN"`（不是文案，但本地化必须改）
- 其余 data-testid / data-* / id / class 等见 §4。



---

## 2. app.js 动态文案

> 行号是 21:47 快照；21:50 后 AI 区段有位移，请以原文搜索为准。
> `toast 模板` 里的 ${...} 是 JS 模板占位符，保留原样；`建议中文` 列可直接作为替换文本。

### 2.1 工具名与 tooltip：TOOLS（17–32）

`name` 用于内部名称（目前未直接渲染），`tip` 同时用于 `data-tip` 和 `aria-label`（renderToolbar，1031）。

| 行 | 原文 | 建议中文 |
|---|---|---|
| 18 | Move Tool | 移动工具 |
| 18 | Move Tool (V) | 移动工具 (V) |
| 19 | Rectangular Marquee Tool | 矩形选框工具 |
| 19 | Rectangular Marquee (M) | 矩形选框 (M) |
| 20 | Elliptical Marquee Tool | 椭圆选框工具 |
| 20 | Elliptical Marquee (Shift+M) | 椭圆选框 (⇧M) |
| 21 | Lasso Tool | 套索工具 |
| 21 | Lasso Tool (L) | 套索工具 (L) |
| 22 | Crop Tool | 裁剪工具 |
| 22 | Crop Tool (C) — Enter applies | 裁剪工具 (C) — 按 Enter 应用 |
| 23 | Eyedropper Tool | 吸管工具 |
| 23 | Eyedropper Tool (I) | 吸管工具 (I) |
| 24 | Brush Tool | 画笔工具 |
| 24 | Brush Tool (B) | 画笔工具 (B) |
| 25 | Eraser Tool | 橡皮擦工具 |
| 25 | Eraser Tool (E) | 橡皮擦工具 (E) |
| 26 | Paint Bucket Tool | 油漆桶工具 |
| 26 | Paint Bucket Tool (G) | 油漆桶工具 (G) |
| 27 | Type Tool | 文字工具 |
| 27 | Type Tool (T) | 文字工具 (T) |
| 28 | Rectangle Tool | 矩形工具 |
| 28 | Rectangle Tool (U) | 矩形工具 (U) |
| 29 | Ellipse Tool | 椭圆工具 |
| 29 | Ellipse Tool (Shift+U) | 椭圆工具 (⇧U) |
| 30 | Hand Tool | 抓手工具 |
| 30 | Hand Tool (H) — or hold Space | 抓手工具 (H) — 或按住 Space |
| 31 | Zoom Tool | 缩放工具 |
| 31 | Zoom Tool (Z) — Alt-click to zoom out | 缩放工具 (Z) — 按住 Alt 点击缩小 |

### 2.2 新建文档预设：PRESETS（41–48）

| 行 | 原文 | 建议中文 |
|---|---|---|
| 42 | Photo 3:2 | 照片 3:2 |
| 43 | Full HD | 全高清 |
| 44 | Square | 正方形 |
| 45 | Portrait 4:5 | 竖版 4:5 |
| 46 | Print A4 · 300 ppi | 打印 A4 · 300 ppi |
| 47 | Web Card | 网页卡片 |

### 2.3 调整定义：ADJUSTMENTS（50–82）

`title` 同时用作调整对话框标题、历史记录标签、AI 历史标签的一部分；`short` 是调整面板按钮；`fields[].label` 是滑杆标签。

| 行 | 原文 | 建议中文 |
|---|---|---|
| 52 | Brightness/Contrast | 亮度/对比度 |
| 52 | Brightness | 亮度 |
| 54 | Brightness | 亮度 |
| 55 | Contrast | 对比度 |
| 59 | Hue/Saturation | 色相/饱和度 |
| 59 | Hue/Sat | 色相/饱和 |
| 61 | Hue | 色相 |
| 62 | Saturation | 饱和度 |
| 63 | Lightness | 明度 |
| 67 | Invert | 反相 |
| 67 | Invert | 反相 |
| 68 | Amount | 数量 |
| 71 | Black & White | 黑白 |
| 72 | B&W | 黑白 |
| 72 | Amount | 数量 |
| 75 | Gaussian Blur | 高斯模糊 |
| 75 | Blur | 模糊 |
| 76 | Radius | 半径 |
| 79 | Sharpen | 锐化 |
| 79 | Sharpen | 锐化 |
| 80 | Amount | 数量 |

### 2.4 菜单：MENUS（92–162）与 MORE_ITEMS（164–173）

顶部一级菜单在 index.html；这里只列下拉项。`note: 'Demo'` 的 5 处统一译“演示”。

| 行 | 原文 | 建议中文 |
|---|---|---|
| 94 | File › New… | 新建… |
| 95 | File › Open… | 打开… |
| 97 | File › Save Project | 保存项目 |
| 98 | File › Save Project As… | 项目另存为… |
| 100 | File › Export as PNG… | 导出为 PNG… |
| 101 | File › Export as JPG… | 导出为 JPG… |
| 103 | File › Close Tab | 关闭标签页 |
| 106 | Edit › Undo | 撤销 |
| 107 | Edit › Redo | 重做 |
| 109 | Edit › Select All | 全选 |
| 110 | Edit › Deselect | 取消选择 |
| 111 | Edit › Inverse Selection | 反选 |
| 113 | Edit › Clear Selected Pixels | 清除选区像素 |
| 116 | Image › Brightness/Contrast… | 亮度/对比度… |
| 117 | Image › Hue/Saturation… | 色相/饱和度… |
| 119 | Image › Invert… | 反相… |
| 120 | Image › Black & White… | 黑白… |
| 122 | Image › Gaussian Blur… | 高斯模糊… |
| 123 | Image › Sharpen… | 锐化… |
| 125 | Image › Crop to Selection | 裁剪到选区 |
| 126 | Image › Trim Transparent Edges | 裁掉透明边缘 |
| 129 | Layer › New Layer | 新建图层 |
| 130 | Layer › Duplicate Layer | 复制图层 |
| 131 | Layer › Delete Layer | 删除图层 |
| 133 | Layer › Bring Forward | 上移一层 |
| 134 | Layer › Send Backward | 下移一层 |
| 136 | Layer › Rename Layer | 重命名图层 |
| 139 | Select › All | 全部 |
| 140 | Select › Deselect | 取消选择 |
| 141 | Select › Inverse | 反选 |
| 144 | Filter › Gaussian Blur… | 高斯模糊… |
| 145 | Filter › Sharpen… | 锐化… |
| 147 | Filter › Filter Gallery… | 滤镜库… |
| 148 | Filter › Neural Filters… | 神经网络滤镜… |
| 151 | View › Fit on Screen | 适合屏幕 |
| 152 | View › 100% | 100%（保留） |
| 153 | View › Zoom In | 放大 |
| 154 | View › Zoom Out | 缩小 |
| 156 | View › Hide / Show Panels | 隐藏/显示面板 |
| 159 | Help › Keyboard Shortcuts | 键盘快捷键 |
| 160 | Help › About PhotoStudio | 关于 PhotoStudio |
| 165 | More › Fit on Screen | 适合屏幕 |
| 166 | More › Actual Pixels (100%) | 实际像素 (100%) |
| 167 | More › Export PNG… | 导出 PNG… |
| 168 | More › Save Project | 保存项目 |
| 170 | More › Generative Fill | 生成式填充 |
| 171 | More › Neural Filters | 神经网络滤镜 |
| 172 | More › Sky Replacement | 天空替换 |
| 147,148,170,171,172 | 菜单 note: Demo | 演示 |

### 2.5 本地指令词：PROMPT_CHIPS（175）——不要直接译

这 8 个词既是按钮文字，也是 `parseLocalPrompt()` 的匹配输入（`data-prompt`）。**必须保留英文**；若想给中文提示，请另加 title 或改用“显示中文标签 + data-prompt 仍为英文”的方案。

| 行 | 原文 | 含义 | 处理 |
|---|---|---|---|
| 175 | brighter | 更亮 | 保留英文 |
| 175 | more contrast | 提高对比度 | 保留英文 |
| 175 | grayscale | 灰度 | 保留英文 |
| 175 | blur 6 | 模糊 6 | 保留英文 |
| 175 | sharpen | 锐化 | 保留英文 |
| 175 | invert | 反相 | 保留英文 |
| 175 | warmer | 更暖 | 保留英文 |
| 175 | vivid | 鲜艳 | 保留英文 |

### 2.6 通用标签、标签页、图层 / 历史 / 属性、状态栏（326–981）

| 行 | 位置 | 原文 | 建议中文 |
|---|---|---|---|
| 328 | blendLabel fallback | Normal | 正常 |
| 332 | typeLabel | Layer | 图层 |
| 333 | typeLabel | Text | 文字 |
| 334 | typeLabel | Ellipse | 椭圆 |
| 334 | typeLabel | Rectangle | 矩形 |
| 335 | typeLabel | Effect | 效果 |
| 336 | typeLabel | Image | 图像 |
| 337 | typeLabel fallback | Layer | 图层 |
| 357 | createLayer 默认名 | Layer | 图层 |
| 372 | loadImage 错误 | Image could not be decoded. | 无法解码图像。 |
| 547 | closeDoc toast | Closed “${doc.name}” | 已关闭“${doc.name}” |
| 610 | undo toast | Nothing to undo. | 没有可撤销的操作。 |
| 620 | redo toast | Nothing to redo. | 没有可重做的操作。 |
| 805 | 裁剪浮层提示 | ${w} × ${h} px · Enter to apply · Esc to cancel | ${w} × ${h} px · 按 Enter 应用 · Esc 取消 |
| 824 | tab 关闭 aria-label | Close ${d.name} | 关闭 ${d.name} |
| 824 | tab 关闭 title | Close tab (Cmd+W) | 关闭标签页（⌘W） |
| 847 | 图层数为 0 | 0 layers | 0 个图层 |
| 860 | 图层数 | ${n} layer${n === 1 ? "" : "s"} | ${n} 个图层 |
| 870 | 图层眼睛 aria-label | ${l.visible ? "Hide" : "Show"} layer ${l.name} | ${l.visible ? "隐藏" : "显示"}图层 ${l.name} |
| 870 | 图层眼睛 title | Hide layer / Show layer | 隐藏图层 / 显示图层 |
| 873 | 图层名 title | Double-click to rename | 双击重命名 |
| 889 | 历史数为 0 | 0 states | 0 个状态 |
| 892 | 历史数 | ${n} state${n === 1 ? "" : "s"} | ${n} 个状态 |
| 913 | 属性空态 | No document open. | 没有打开的文档。 |
| 914 | 属性徽章 | Document | 文档 |
| 919 | 属性行 | Layer | 图层 |
| 920 | 属性行 | Kind | 类型 |
| 921 | 属性行 | Opacity | 不透明度 |
| 922 | 属性行 | Blend | 混合模式 |
| 925 | 属性行 | Text | 文字 |
| 930 | 属性行 | Selection | 选区 |
| 934 | 属性按钮 | Edit Text… | 编辑文字… |
| 936 | 属性空态 | No layer selected. | 未选择图层。 |
| 937 | 属性徽章 | Document | 文档 |
| 961 | 无文档状态 | No document | 无文档 |
| 964 | 无文档提示 | Open or create a document to start editing locally | 打开或新建文档，即可开始在本地编辑 |
| 981 | 颜色目标提示 | → FG | → 前景色 |
| 981 | 颜色目标提示 | → BG | → 背景色 |
| 3229 | 调色板 aria-label | Set color ${c} | 设置颜色 ${c} |
| 3270 | 演示文档名 | Nebula Demo | 星云演示 |
| 3273 | 演示图层名 | Background | 背景 |
| 3274 | 演示图层名 | Glow | 光晕 |
| 3277 | 演示历史 | Open Demo | 打开演示 |

#### 2.6.1 状态提示：statusHintForTool（942–954）

| 行 | 原文 | 建议中文 |
|---|---|---|
| 942 | Drag to move the active layer · Space + drag to pan | 拖动以移动当前图层 · 按住 Space 拖动平移 |
| 943 | Drag to select · Shift constrains · Cmd+D deselects | 拖动创建选区 · 按住 Shift 约束比例 · ⌘D 取消选择 |
| 944 | Drag a freehand loop to select · Cmd+D deselects | 拖动绘制自由套索选区 · ⌘D 取消选择 |
| 945 | Drag a crop box, then press Enter to apply · Esc cancels | 拖出裁剪框，按 Enter 应用 · Esc 取消 |
| 946 | Click the canvas to sample a foreground color | 点击画布取样前景色 |
| 947 | Drag to paint on the active layer · [ and ] change size | 拖动在当前图层上绘制 · [ 和 ] 调整大小 |
| 948 | Drag to erase on the active layer · [ and ] change size | 拖动在当前图层上擦除 · [ 和 ] 调整大小 |
| 949 | Click to fill a contiguous color region | 点击填充连续的颜色区域 |
| 950 | Click the canvas to add text or edit an existing text layer | 点击画布添加文字，或编辑已有文字图层 |
| 951 | Drag to draw a shape layer · Shift constrains proportions | 拖动绘制形状图层 · 按住 Shift 约束比例 |
| 952 | Drag to pan the canvas | 拖动平移画布 |
| 953 | Click to zoom in · Alt-click to zoom out · 0 fits, 1 is 100% | 点击放大 · 按住 Alt 点击缩小 · 0 适合屏幕，1 为 100% |
| 954 | Ready | 就绪 |

### 2.7 工具选项栏：renderOptions（1039–1102）

这一区的字符串都在模板字符串里，`title` / `aria-label` 也是用户可见/读屏可见文案。

| 行 | 位置 | 原文 | 建议中文 |
|---|---|---|---|
| 1039 | slider aria-label 后缀 | ${label} value | ${label} 数值 |
| 1050 | Move 选项 | Auto-Select: Layer | 自动选择：图层 |
| 1051 | Move 选项 | Show Transform Controls | 显示变换控件 |
| 1052 | Move 提示 | Drag to move the active layer · hold Space to pan | 拖动以移动当前图层 · 按住 Space 平移 |
| 1060 | 选区模式 | New selection | 新建选区 |
| 1060 | 选区模式 | Add to selection | 添加到选区 |
| 1060 | 选区模式 | Subtract from selection | 从选区减去 |
| 1060 | 选区模式 | Intersect with selection | 与选区交叉 |
| 1061 | 选项标签 | Mode | 模式 |
| 1061 | aria-label | Selection mode | 选区模式 |
| 1062 | 选项标签 + aria-label | Feather | 羽化 |
| 1063 | 复选项 | Anti-alias | 抗锯齿 |
| 1065 | 按钮 | Select and Mask… | 选择并遮住… |
| 1065 | title | Select and Mask (demo placeholder) | 选择并遮住（演示占位） |
| 1067 | 裁剪提示 | Drag a crop box, then press Enter to apply · Esc cancels | 拖出裁剪框，然后按 Enter 应用 · Esc 取消 |
| 1069 | 按钮 | Apply Crop | 应用裁剪 |
| 1070 | 按钮 | Cancel | 取消 |
| 1072 | 选项标签 | Sample Size | 取样大小 |
| 1072 | aria-label | Sample size | 取样大小 |
| 1073 | option | Point Sample | 单点取样 |
| 1074 | option | 3 by 3 Average | 3×3 平均 |
| 1075 | option | 5 by 5 Average | 5×5 平均 |
| 1076 | 提示 | Click the canvas to pick a foreground color | 点击画布选取前景色 |
| 1078 | 画笔选项 | Size | 大小 |
| 1078 | 画笔选项 | Hardness | 硬度 |
| 1078 | 画笔选项 | Opacity | 不透明度 |
| 1078 | 画笔选项 | Color | 颜色 |
| 1078 | aria-label | Brush color | 画笔颜色 |
| 1080 | 橡皮擦选项 | Size | 大小 |
| 1080 | 橡皮擦选项 | Hardness | 硬度 |
| 1080 | 橡皮擦选项 | Opacity | 不透明度 |
| 1080 | 提示 | Erases pixels on the active layer | 擦除当前图层上的像素 |
| 1082 | 油漆桶选项 | Tolerance | 容差 |
| 1082 | 油漆桶选项 | Opacity | 不透明度 |
| 1082 | 复选项 | Contiguous | 连续 |
| 1082 | 油漆桶选项 | Color | 颜色 |
| 1082 | aria-label | Fill color | 填充颜色 |
| 1084 | 文字选项 | Font | 字体 |
| 1084 | aria-label | Font family | 字体系列 |
| 1085 | 文字选项 | Size | 字号 |
| 1085 | aria-label | Font size | 字号 |
| 1086 | aria-label | Font style | 字形 |
| 1086 | title | Bold | 加粗 |
| 1086 | title | Italic | 斜体 |
| 1087 | 文字选项 | Color | 颜色 |
| 1087 | aria-label | Text color | 文字颜色 |
| 1088 | 提示 | Click the canvas to add or edit text | 点击画布添加或编辑文字 |
| 1091 | aria-label | Shape kind | 形状类型 |
| 1092 | 形状按钮 | Rectangle | 矩形 |
| 1093 | 形状按钮 | Ellipse | 椭圆 |
| 1095 | 选项标签 | Fill | 填充 |
| 1095 | aria-label | Shape fill color | 形状填充色 |
| 1096 | 选项标签 | Stroke | 描边 |
| 1096 | aria-label | Shape stroke color | 形状描边色 |
| 1097 | slider | Width | 宽度 |
| 1097 | slider | Radius | 圆角 |
| 1099 | 抓手提示 | Drag to pan the canvas · hold Space with any tool | 拖动平移画布 · 任意工具下按住 Space 也可平移 |
| 1099 | 按钮 | Fit on Screen | 适合屏幕 |
| 1101 | 缩放按钮 title | Zoom out | 缩小 |
| 1101 | 缩放按钮 title | Zoom in | 放大 |
| 1101 | 缩放按钮 | Fit Screen | 适合屏幕 |
| 1101 | 提示 | Alt-click the canvas to zoom out | 按住 Alt 点击画布缩小 |

### 2.8 图层 / 选区 / 裁剪 / 取色等操作 toast（1195–2654）

| 行 | 位置 | 原文 | 建议中文 |
|---|---|---|---|
| 1195 | 重命名输入 aria-label | Layer name | 图层名称 |
| 1223 | toast | Open a document first. | 请先打开一个文档。 |
| 1233 | toast 模板 | Added “${layer.name}” above ${active ? '“' + active.name + '”' : 'the stack'} | 已将“${layer.name}”添加到${active ? '“' + active.name + '”' : '图层堆栈'}上方 |
| 1239 | toast | No layer to duplicate. | 没有可复制的图层。 |
| 1242 | 复制图层名后缀 |  copy |  副本 |
| 1257 | toast 模板 | Duplicated as “${copy.name}” | 已复制为“${copy.name}” |
| 1265 | toast | At least one layer is required. Add a new layer first. | 至少需要保留一个图层。请先新建图层。 |
| 1275 | toast 模板 | Deleted “${layer.name}” | 已删除“${layer.name}” |
| 1307 | toast 模板 | Nothing to ${mode} — make a selection first. | 没有可${mode}的选区 — 请先创建选区。（建议按 mode 映射：subtract→减去 / intersect→交叉） |
| 1343 | toast | Nothing is selected. | 当前没有选区。 |
| 1353 | toast | Make a selection first, then invert it. | 请先创建选区，再反选。 |
| 1364 | toast | Make a selection first. | 请先创建选区。 |
| 1387 | toast | Crop covers the whole canvas — nothing changed. | 裁剪范围覆盖整个画布 — 未做更改。 |
| 1415 | toast 模板 | Cropped to ${w} × ${h} px | 已裁剪为 ${w} × ${h} px |
| 1424 | toast | Drag a crop box on the canvas first. | 请先在画布上拖出裁剪框。 |
| 1440 | toast | Make a selection first. | 请先创建选区。 |
| 1461 | toast | Nothing to trim — the image is fully transparent. | 没有可裁剪的内容 — 图像完全透明。 |
| 1463 | toast | Nothing to trim — content already fills the canvas. | 没有可裁剪的内容 — 内容已填满画布。 |
| 2088 | toast | No layer to rename. | 没有可重命名的图层。 |
| 2108 | toast（移除背景） | Remove background is a local demo — automatic subject cutout needs cloud AI. The app itself makes no network requests; only the AI Assistant sends anything, and only when you send it a message. Use the Eraser or Lasso to cut it out locally. | 移除背景是本地演示 — 自动抠图需要云端 AI。应用本身不发起任何网络请求；只有 AI 助手会在你发送消息时发送内容。请用橡皮擦或套索在本地抠图。 |
| 2377 | toast | No pixels filled — click inside the selection or raise Tolerance. | 未填充任何像素 — 请点击选区内部，或提高容差。 |
| 2459 | toast | Those pixels are transparent. | 这些像素是透明的。 |
| 2462 | toast 模板 | Picked ${hex} as foreground color | 已选取 ${hex} 作为前景色 |
| 2654 | toast | Crop box ready — press Enter to apply or Esc to cancel. | 裁剪框已就绪 — 按 Enter 应用，或按 Esc 取消。 |

### 2.9 对话框：新建 / 文字 / 调整 / 快捷键 / 关于（1534–1759）

| 行 | 位置 | 原文 | 建议中文 |
|---|---|---|---|
| 1534 | 新建文档默认名 | Untitled-${state.nextDocNum} | 未命名-${state.nextDocNum} |
| 1565 | toast | Width and height must be between 1 and 8000 px. | 宽度和高度必须在 1 到 8000 px 之间。 |
| 1568 | 新建文档默认名（回退） | Untitled-${state.nextDocNum} | 未命名-${state.nextDocNum} |
| 1574 | toast 模板 | Created “${name}” · ${w} × ${h} px · ${bg === "white" ? "White" : "Transparent"} background | 已创建“${name}” · ${w} × ${h} px · ${bg === "white" ? "白色" : "透明"}背景 |
| 1581 | 文字对话框标题 | Add Text | 添加文字 |
| 1582 | 文字对话框提交 | Add Text Layer | 添加文字图层 |
| 1600 | 文字对话框标题（编辑） | Edit Text | 编辑文字 |
| 1601 | 文字对话框提交（编辑） | Update Text | 更新文字 |
| 1622 | toast | Type some text first. | 请先输入文字。 |
| 1656 | 文字图层默认名 | Text | 文字 |
| 1674 | toast | Text layer updated — double-click its thumbnail to edit again. | 文字图层已更新 — 双击缩略图可再次编辑。 |
| 1674 | toast | Text layer added — double-click its thumbnail to edit again. | 已添加文字图层 — 双击缩略图可再次编辑。 |
| 1681 | toast | Open a document first. | 请先打开一个文档。 |
| 1682 | toast | Select a layer first. | 请先选择图层。 |
| 1689 | 调整说明（模糊） | Live preview is shown on the canvas. Radius 0 leaves pixels unchanged. Cancel restores the original. | 画布上会实时预览。半径设为 0 时像素保持不变。取消可恢复原始图像。 |
| 1690 | 调整说明（其他） | Live preview is shown on the canvas. Cancel restores the original pixels. | 画布上会实时预览。取消可恢复原始像素。 |
| 1691 | 调整数值 aria-label 后缀 | ${label} value | ${label} 数值 |
| 1715 | toast | No layer to adjust. | 没有可调整的图层。 |
| 1729 | toast 模板 | Applied ${def.title} to ${targets.length} layer${targets.length === 1 ? "" : "s"} · Undo with Cmd+Z | 已将${def.title}应用于 ${targets.length} 个图层 · 按 ⌘Z 撤销 |
| 1741 | 快捷键面板标题 | Keyboard Shortcuts | 键盘快捷键 |
| 1742 | 快捷键脚注 | Cmd = ⌘ on macOS (Ctrl works on other platforms). Shortcuts are ignored while typing in a field or dialog. | 在 macOS 上 Cmd 即 ⌘（其他平台使用 Ctrl）。在输入框或对话框中输入时，快捷键不生效。 |
| 1747 | 关于面板标题 | About PhotoStudio | 关于 PhotoStudio |
| 1552 | 新建文档白色背景图层名 | Background | 背景 |
| 1553 | 新建文档透明背景图层名 | Layer（nextName） | 图层 |
| 1555 | 历史标签 | New Document | 新建文档 |

#### 2.9.1 快捷键面板 24 行完整中文改写（1734–1740）

| 行 | 原文标签 | 建议中文 | 快捷键 |
|---|---|---|---|
| 1734 | Move tool | 移动工具 | V |
| 1734 | Rectangular marquee | 矩形选框 | M |
| 1734 | Elliptical marquee | 椭圆选框 | ⇧M |
| 1735 | Lasso | 套索 | L |
| 1735 | Crop | 裁剪 | C |
| 1735 | Eyedropper | 吸管 | I |
| 1735 | Brush | 画笔 | B |
| 1735 | Eraser | 橡皮擦 | E |
| 1736 | Paint bucket | 油漆桶 | G |
| 1736 | Type | 文字 | T |
| 1736 | Rectangle / Ellipse | 矩形 / 椭圆 | U / ⇧U |
| 1736 | Hand / Pan | 抓手 / 平移 | H / 按住 Space |
| 1737 | Zoom | 缩放 | Z |
| 1737 | Undo / Redo | 撤销 / 重做 | ⌘Z / ⇧⌘Z |
| 1737 | Select All / Deselect | 全选 / 取消选择 | ⌘A / ⌘D |
| 1737 | Inverse selection | 反选 | ⇧⌘I |
| 1738 | Open / Save | 打开 / 保存 | ⌘O / ⌘S |
| 1738 | Export PNG | 导出 PNG | ⇧⌘E |
| 1738 | Zoom in / out | 放大 / 缩小 | + / − |
| 1738 | Fit / 100% | 适合屏幕 / 100% | 0 / 1 |
| 1739 | New layer / Duplicate | 新建图层 / 复制图层 | ⇧⌘N / ⌘J |
| 1739 | Apply crop | 应用裁剪 | Enter |
| 1739 | Swap / Default colors | 交换 / 默认颜色 | X / D |
| 1739 | Brush size | 画笔大小 | [ / ] |

脚注原文：`Cmd = ⌘ on macOS (Ctrl works on other platforms). Shortcuts are ignored while typing in a field or dialog.`
→ **在 macOS 上 Cmd 即 ⌘（其他平台使用 Ctrl）。在输入框或对话框中输入时，快捷键不生效。**

#### 2.9.2 关于 PhotoStudio：openAbout() 全文中文改写（1748–1758）

```js
dom.infoTitle.textContent = '关于 PhotoStudio';
dom.infoBody.innerHTML = `<div class="about-body">
  <p><strong>PhotoStudio 1.0.0</strong> — 一款本地离线的图像编辑器，使用 Electron 与原生 HTML、CSS 和 JavaScript 构建。</p>
  <p>所有功能都在本机运行：图层、选区、调整、历史记录、导出以及 <code>.pstudio</code> 项目文件。应用本身不发起任何网络请求，也不加载外部 CDN、字体或脚本 — 本地规则的“指令编辑”绝不会联网。</p>
  <ul class="about-list">
    <li>演示文档：1600 × 1000 px，内置星云照片上方叠加一个可编辑的 <strong>光晕</strong> 图层。</li>
    <li>“AI 辅助”是本地规则辅助功能（更亮、对比度、灰度、模糊、锐化、反相、更暖）的工作区名称，不会调用任何云服务。</li>
    <li>只有你打开“AI 助手”面板（闪光按钮）并发送消息时，应用才会通过 127.0.0.1 上的本地 Magpie 网关，把你的指令和当前画布的 JPEG 截图发送给你选择的模型；模型只能通过 PhotoStudio 自带的工具修改文档。除此之外，任何数据都不会离开本机。</li>
    <li>“移除背景”和“演示”菜单项都是如实的占位功能，不是模拟的 AI。</li>
  </ul>
</div>`;
```

### 2.10 文件：打开 / 保存 / 导出 / 拖放（1769–1935）

| 行 | 位置 | 原文 | 建议中文 |
|---|---|---|---|
| 1769 | 错误 | Image has no pixels. | 图像没有像素。 |
| 1772 | 默认图像名 | Image | 图像 |
| 1774 | 图像背景图层名 | Background | 背景 |
| 1778 | 历史标签 | Open Image | 打开图像 |
| 1780 | toast 模板 | Opened “${fileName \|\| name}” · ${w} × ${h} px | 已打开“${fileName \|\| name}” · ${w} × ${h} px |
| 1785 | 错误 | Not a PhotoStudio .pstudio project. | 不是 PhotoStudio 的 .pstudio 项目。 |
| 1788 | 错误 | Project has invalid dimensions. | 项目尺寸无效。 |
| 1801 | 图层名回退 | Layer | 图层 |
| 1813 | 空项目图层名 | Layer 1 | 图层 1 |
| 1815 | 项目名回退 | Project | 项目 |
| 1821 | 历史标签 | Open Project | 打开项目 |
| 1823 | toast 模板 | Opened project “${fileName \|\| name}” · ${w} × ${h} px · ${layers.length} layers | 已打开项目“${fileName \|\| name}” · ${w} × ${h} px · ${layers.length} 个图层 |
| 1827 | toast | Native file dialogs are only available in the Electron app. | 原生文件对话框仅在 Electron 应用中可用。 |
| 1830 | toast 前缀 | Could not open file:  | 无法打开文件： |
| 1838 | toast 前缀 | Could not open file:  | 无法打开文件： |
| 1838 | 错误回退 | unknown error | 未知错误 |
| 1869 | toast | No document to save. | 没有可保存的文档。 |
| 1870 | toast | Project saving uses the Electron file dialog. | 保存项目需要使用 Electron 文件对话框。 |
| 1873 | toast 前缀 | Could not serialize project:  | 无法序列化项目： |
| 1873 | 错误回退 | unknown error | 未知错误 |
| 1880 | toast 前缀 | Could not save project:  | 无法保存项目： |
| 1885 | toast 模板 | Saved project · ${res.name} | 已保存项目 · ${res.name} |
| 1890 | toast | No document to export. | 没有可导出的文档。 |
| 1891 | toast | Export uses the Electron file dialog. | 导出需要使用 Electron 文件对话框。 |
| 1906 | toast 前缀 | Could not render export:  | 无法渲染导出内容： |
| 1906 | 错误回退 | unknown error | 未知错误 |
| 1912 | toast 前缀 | Could not export:  | 无法导出： |
| 1913 | toast 模板 | Exported ${format === "jpeg" ? "JPG" : "PNG"} · ${res.name} (visible layers merged) | 已导出 ${format === "jpeg" ? "JPG" : "PNG"} · ${res.name}（已合并可见图层） |
| 1927 | 错误 | Could not read dropped file. | 无法读取拖入的文件。 |
| 1932 | toast | Unsupported file. Drop a PNG, JPG, WebP image or a .pstudio project. | 不支持的文件类型。请拖入 PNG、JPG、WebP 图像或 .pstudio 项目。 |
| 1935 | toast 前缀 | Could not open dropped file:  | 无法打开拖入的文件： |
| 1935 | 错误回退 | unknown error | 未知错误 |

### 2.11 本地指令规则：parseLocalPrompt / applyPrompt（1946–2030）

**注意**：`parseLocalPrompt` 的关键词正则只认英文（brighter / contrast / grayscale / blur 6 / sharpen / invert / warmer / vivid…）。要支持中文输入，需要另加中文同义词分支；**不要**把 PROMPT_CHIPS 或提示里的英文关键词替换掉。

| 行 | 位置 | 原文 | 建议中文 |
|---|---|---|---|
| 1946 | 撤销指令 label | Undo | 撤销 |
| 1955 | 模糊 label 模板 | Gaussian Blur ${r}px | 高斯模糊 ${r}px |
| 1959 | 黑白 label | Black & White | 黑白 |
| 1963 | 鲜艳 label 1 | Saturation +28 | 饱和度 +28 |
| 1963 | 鲜艳 label 2 | Contrast +18 | 对比度 +18 |
| 1968 | 复古 label | Faded tones | 复古色调 |
| 1971 | 低饱和 label | Saturation −35 | 饱和度 −35 |
| 1974 | 高饱和 label | Saturation +35 | 饱和度 +35 |
| 1978 | 变亮 label | Brightness +25 | 亮度 +25 |
| 1981 | 变暗 label | Brightness −25 | 亮度 −25 |
| 1985 | 低对比 label | Contrast −25 | 对比度 −25 |
| 1988 | 高对比 label | Contrast +30 | 对比度 +30 |
| 1992 | 暖色 label | Warmth +35 | 色温 +35 |
| 1995 | 冷色 label | Cool −35 | 冷色 −35 |
| 1999 | 锐化 label | Sharpen 85% | 锐化 85% |
| 2003 | 反相 label | Invert | 反相 |
| 2012 | toast | Open a document first. | 请先打开一个文档。 |
| 2015 | toast（无法解析） | Local rules only — nothing is sent over the network. Try “brighter”, “contrast”, “grayscale”, “blur 6”, “sharpen”, “invert” or “warmer”, or ask the AI Assistant for model-driven edits. | 仅支持本地规则 — 不会通过网络发送任何内容。试试“brighter”“contrast”“grayscale”“blur 6”“sharpen”“invert”或“warmer”，或到 AI 助手里让模型帮你编辑。 |
| 2021 | toast | Reverted the last edit locally. | 已在本地撤销上一步编辑。 |
| 2030 | toast 模板 | Applied locally on “${layer.name}”: ${parsed.label} | 已在“${layer.name}”上本地应用：${parsed.label} |
| 3090 | toast | Type a local edit prompt, e.g. “brighter” or “blur 6”. | 请输入本地编辑指令，例如“brighter”或“blur 6”。 |

补充：`parseLocalPrompt` 里 `labels.some((l) => l.startsWith('Contrast'))`（1987）依赖英文 label 前缀——翻译 label 前先看 §5.2。

### 2.12 Demo 占位、模式切换（2057–2912）

| 行 | 位置 | 原文 | 建议中文 |
|---|---|---|---|
| 2057 | demo 名称 | Select and Mask | 选择并遮住 |
| 2058 | demo 名称 | Filter Gallery | 滤镜库 |
| 2059 | demo 名称 | Neural Filters | 神经网络滤镜 |
| 2060 | demo 名称 | Generative Fill | 生成式填充 |
| 2061 | demo 名称 | Sky Replacement | 天空替换 |
| 2063 | demo 名称回退 | This feature | 此功能 |
| 2063 | demo toast 模板 | ${names[cmd] \|\| "This feature"} is a demo placeholder — PhotoStudio runs locally and nothing is sent over the network. | ${names[cmd] \|\| "此功能"}是演示占位功能 — PhotoStudio 完全在本地运行，不会通过网络发送任何内容。 |
| 2912 | AI 辅助模式 toast | AI Assisted workspace — local rule-based helpers only, nothing is sent over the network. For model-driven edits, open AI Assistant: only then are your prompt and a canvas screenshot sent through the local Magpie gateway to the chosen model. | AI 辅助工作区 — 仅提供本地规则辅助，不会通过网络发送任何内容。要做模型驱动的编辑，请打开 AI 助手：只有那时才会把你的指令和画布截图经本地 Magpie 网关发送给所选模型。 |
| 2912 | 专业编辑模式 toast | Pro Editor workspace — full manual toolset. | 专业编辑工作区 — 完整的手动工具集。 |

### 2.13 历史记录标签（pushHistory 的 label）

这些 label 会出现在 History 面板、`title`、tab 上；翻译后 selftest 的断言会失配（见 §6）。

| 行 | 原文 | 建议中文 |
|---|---|---|
| 1177 | Show Layer | 显示图层 |
| 1177 | Hide Layer | 隐藏图层 |
| 1207 | Rename Layer | 重命名图层 |
| 1230 | New Layer | 新建图层 |
| 1254 | Duplicate Layer | 复制图层 |
| 1272 | Delete Layer | 删除图层 |
| 1289 | Reorder Layer | 重排图层 |
| 1336 | Select All | 全选 |
| 1346 | Deselect | 取消选择 |
| 1356 | Inverse Selection | 反选 |
| 1372 | Clear Selection | 清除选区 |
| 1410 | Crop（默认 label） | 裁剪 |
| 1652 | Edit Text | 编辑文字 |
| 1665 | Add Text | 添加文字 |
| 2026 | Prompt: ${parsed.label} | 指令：${parsed.label} |
| 2381 | Paint Bucket | 油漆桶 |
| 2584 | Move Layer | 移动图层 |
| 2606 | Deselect | 取消选择 |
| 2613 | Elliptical Marquee | 椭圆选框 |
| 2613 | Rectangular Marquee | 矩形选框 |
| 2631 | Lasso Selection | 套索选区 |
| 2665 | Eraser Stroke | 橡皮擦笔触 |
| 2665 | Brush Stroke | 画笔笔触 |
| 2707 | Rectangle | 矩形 |
| 2707 | Ellipse | 椭圆 |
| 3042 | Blend Mode | 混合模式 |
| 3063 | Opacity | 不透明度 |
| 1555 | New Document | 新建文档 |
| 1778 | Open Image | 打开图像 |
| 1821 | Open Project | 打开项目 |
| 3277 | Open Demo | 打开演示 |
| 3769 | 'AI: ' + def.title | AI：${def.title} |
| 3821 | AI: Layer Properties | AI：图层属性 |
| 3869 | AI: New Layer | AI：新建图层 |
| 3892 | AI: Duplicate Layer | AI：复制图层 |
| 3906 | AI: Delete Layer | AI：删除图层 |
| 3974 | AI: Add Text | AI：添加文字 |
| 4042 | AI: Add Shape | AI：添加形状 |
| 4065 | AI: Move Layer | AI：移动图层 |
| 4088 | AI: Crop | AI：裁剪 |
| 4096 | AI: Selection | AI：选区 |




---

## 2. app.js — AI 助手与错误文案（续）

### 2.14 AI 常量：建议词与工具中文标签（3335–3352）

`AI_SUGGESTIONS` 会作为按钮文字，点一下填入输入框（也是用户消息文本）。`AI_TOOL_LABELS` 用于审批弹窗和工具活动。**键（工具名）不能译**。

| 行 | 位置 | 原文 | 建议中文 |
|---|---|---|---|
| 3335 | AI 建议 1 | Brighten the image | 把图片调亮 |
| 3335 | AI 建议 2 | Make it black & white | 改成黑白 |
| 3335 | AI 建议 3 | Add a title “AURORA” | 添加标题“AURORA” |
| 3335 | AI 建议 4 | Add a warm glow | 添加暖色光晕 |
| 3335 | AI 建议 5 | Sharpen details | 锐化细节 |
| 3337 | AI_TOOL_LABELS.get_document_state | Read document | 读取文档 |
| 3338 | AI_TOOL_LABELS.apply_adjustment | Adjustment | 调整 |
| 3339 | AI_TOOL_LABELS.set_layer_properties | Layer properties | 图层属性 |
| 3340 | AI_TOOL_LABELS.select_layer | Select layer | 选择图层 |
| 3341 | AI_TOOL_LABELS.add_layer | Add layer | 添加图层 |
| 3342 | AI_TOOL_LABELS.duplicate_layer | Duplicate layer | 复制图层 |
| 3343 | AI_TOOL_LABELS.delete_layer | Delete layer | 删除图层 |
| 3344 | AI_TOOL_LABELS.add_text | Add text | 添加文字 |
| 3345 | AI_TOOL_LABELS.add_shape | Add shape | 添加形状 |
| 3346 | AI_TOOL_LABELS.move_layer | Move layer | 移动图层 |
| 3347 | AI_TOOL_LABELS.crop_document | Crop document | 裁剪文档 |
| 3348 | AI_TOOL_LABELS.set_selection | Selection | 选区 |
| 3349 | AI_TOOL_LABELS.find_red_boxes | Find red boxes | 查找红框 |
| 3350 | AI_TOOL_LABELS.replace_region_with_image | Replace region image | 替换区域图片 |
| 3351 | AI_TOOL_LABELS.replace_red_boxes_with_image | Replace red-box images | 替换红框图片 |

### 2.15 AI 状态、模型元信息、上下文条（4353–4897 附近）

| 行 | 位置 | 原文 | 建议中文 |
|---|---|---|---|
| 4353 | aiTitleFromText 空标题 | New chat | 新对话 |
| 4365 | aiLoadSessions 标题回退 | Chat | 对话 |
| 4393 | aiNewSession 标题 | New chat | 新对话 |
| 4434 | aiNewChat toast | Stop the current request first. | 请先停止当前请求。 |
| 4693 | aiClient 缺失错误 | AI bridge unavailable — restart PhotoStudio. | AI 桥接不可用 — 请重启 PhotoStudio。 |
| 4738 | 状态行后缀 |  · local gateway |  · 本地网关 |
| 4764 | 模型上下文后缀 | M ctx | M 上下文 |
| 4765 | 模型上下文后缀 | K ctx | K 上下文 |
| 4766 | 模型上下文后缀 |  ctx |  上下文 |
| 4802 | 上下文用量 title 模板 | Estimated context usage: ${tokens} of ${limit} tokens (auto-compact at ${pct}% of the model window) | 估算上下文用量：${tokens} / ${limit} token（达到模型窗口的 ${pct}% 时自动压缩） |
| 4839 | 模型元信息模板 | Model <strong>${d}</strong>${offline ? " · model list unavailable" : ""} | 模型 <strong>${d}</strong>${offline ? " · 模型列表不可用" : ""} |
| 4845 | 模型能力 | vision | 视觉 |
| 4845 | 模型能力 | no vision | 无视觉 |
| 4846 | 模型能力 | tools | 工具 |
| 4846 | 模型能力 | no tools | 无工具 |
| 4847 | 提供方模板 | Provider <strong>${provider}</strong> · ${bits} | 提供方 <strong>${provider}</strong> · ${bits} |
| 4853 | 连接状态 | Magpie connected | Magpie 已连接 |
| 4853 | 连接状态 | Magpie offline | Magpie 离线 |
| 4853 | 连接状态 | Checking Magpie connection | 正在检查 Magpie 连接 |
| 4861 | 连接错误回退 | Magpie gateway is not reachable. | 无法连接 Magpie 网关。 |
| 4884 | 连接错误回退 | Magpie gateway is not reachable. | 无法连接 Magpie 网关。 |
| 4897 | 连接错误回退 | Magpie gateway is not reachable. | 无法连接 Magpie 网关。 |
| 4847 | provider 回退 | local | 本地 |

#### 2.15.1 AI 上下文条：updateAiContext（4636–4649）

| 行 | 位置 | 原文 | 建议中文 |
|---|---|---|---|
| 4636 | AI 上下文条：无文档 | No document | 无文档 |
| 4637 | AI 上下文条 title：无文档 | No document open | 未打开文档 |
| 4645 | 上下文：选区后缀 |  · selection  |  · 选区  |
| 4647 | 上下文：截图后缀 |  · screenshot |  · 截图 |
| 4647 | 上下文：无截图后缀 |  · no screenshot |  · 无截图 |
| 4649 | 上下文 title 前缀 | Sent with every message:  | 随每条消息发送： |
| 4649 | 上下文 title 当前图层 |  · active layer:  |  · 当前图层： |

### 2.16 AI 对话渲染、工具活动、历史菜单、压缩与运行状态（4961–5610 附近）

| 行 | 位置 | 原文 | 建议中文 |
|---|---|---|---|
| 4961 | aiUpsertTool 初始 summary | Working… | 处理中… |
| 5065 | tool-call summary | Working… | 处理中… |
| 5093 | tool 等待审批 summary | Needs approval —  | 需要审批 —  |
| 5101 | 审批通过 summary | Approved — running… | 已允许 — 执行中… |
| 5102 | 审批拒绝 summary | Denied by user. | 用户已拒绝。 |
| 5102 | 审批拒绝 summary（无句号） | Denied by user | 用户已拒绝 |
| 5113 | 步骤状态 | Working — step  | 处理中 — 第  |
| 5118 | 审批失败 toast | Approval failed:  | 审批失败： |
| 5118 | 错误回退 | unknown error | 未知错误 |
| 5134 | toast | That document is no longer open. | 该文档已不再打开。 |
| 5135 | toast | Nothing to undo for this turn. | 本轮没有可撤销的更改。 |
| 5141 | toast | Undid this AI turn. | 已撤销本轮 AI 修改。 |
| 5150 | 工具状态回退 | Failed | 失败 |
| 5150 | 工具状态回退 | Working… | 处理中… |
| 5150 | 工具状态回退 | Done | 完成 |
| 5154 | 工具详情标签 | Tool:  | 工具： |
| 5154 | 工具详情标签 | \nStatus:  | \n状态： |
| 5154 | 工具详情标签 | \n\nArguments\n | \n\n参数\n |
| 5154 | 工具详情标签 | \n\nResult\n | \n\n结果\n |
| 5174 | 对话标题 | New chat | 新对话 |
| 5175 | 对话标题 | New chat | 新对话 |
| 5175 | 标题后缀 |  — chat history |  — 聊天记录 |
| 5179 | 空状态标题 | What should we change? | 想修改什么？ |
| 5180 | 空状态说明 | Ask for an edit. The agent works on the canvas with PhotoStudio’s real tools — every change is undoable. | 说说你想怎么改。AI 助手会用 PhotoStudio 的真实工具直接修改画布 — 每一步都可撤销。 |
| 5181 | 空状态小标题 | Try | 试试 |
| 5183 | 空状态脚注 | The canvas screenshot is sent through local Magpie to the selected model. | 画布截图会经本地 Magpie 发送给所选模型。 |
| 5197 | 思考中 aria-label | Thinking | 思考中 |
| 5197 | 进行中文本 | Working… | 处理中… |
| 5197 | 进行中文本 | Thinking… | 思考中… |
| 5198 | 撤销本轮按钮 | Undo this turn | 撤销本轮 |
| 5202 | 消息重试按钮 | Retry | 重试 |
| 5228 | 历史标题回退 | Chat | 对话 |
| 5229 | 历史空态 | No past chats yet. | 还没有历史对话。 |
| 5289 | 压缩错误 | A compaction is already running. | 已有压缩任务在进行。 |
| 5292 | 压缩跳过 | Not enough history to compact yet. | 历史记录还太少，暂时无法压缩。 |
| 5298 | 压缩跳过 | Nothing older to summarize. | 没有更早的内容可总结。 |
| 5301 | 状态行 | Compacting context… | 正在压缩上下文… |
| 5305 | 错误回退 | The summarizer returned no summary. | 摘要器没有返回摘要。 |
| 5306 | 状态行 | Could not compact context — continuing with the full history. | 无法压缩上下文 — 将继续使用完整历史记录。 |
| 5307 | toast 前缀 | Could not compact context:  | 无法压缩上下文： |
| 5310 | 摘要系统消息 | [Compacted conversation summary — older turns]\n | [对话摘要 — 较早轮次]\n |
| 5314 | 压缩消息 | Context compacted | 上下文已压缩 |
| 5314 | 压缩消息 detail |  tokens |  token |
| 5321 | 状态行 | Could not compact context — continuing with the full history. | 无法压缩上下文 — 将继续使用完整历史记录。 |
| 5342 | toast | Stop the current request first. | 请先停止当前请求。 |
| 5344 | toast | Context compacted. | 上下文已压缩。 |
| 5345 | toast | Not enough history to compact yet. | 历史记录还太少，暂时无法压缩。 |
| 5367 | 错误 | A request is already running. | 已有请求正在运行。 |
| 5385 | 状态行 | Thinking… | 思考中… |
| 5413 | 消息 | Stopped — changes already made stay. | 已停止 — 已做的更改会保留。 |
| 5414 | 状态行 | Stopped — changes already made stay. | 已停止 — 已做的更改会保留。 |
| 5417 | 错误回退 | The AI request failed. | AI 请求失败。 |
| 5426 | 状态行前缀 | Error —  | 出错 —  |
| 5429 | 回复回退 | Done. | 完成。 |
| 5430 | 步数上限 note 前缀 | Step budget reached ( | 已达到步数上限（ |
| 5430 | 步数上限 note 后缀 |  steps). Send “continue” to keep going. |  步）。发送“继续”可接着执行。 |
| 5451 | 状态行 | Stopping… | 正在停止… |
| 5471 | 错误 | A request is already running. | 已有请求正在运行。 |
| 5474 | toast | Describe an edit first — for example “Add a title AURORA”. | 先描述要做的编辑 — 例如“添加标题 AURORA”。 |
| 5480 | toast | Open a document first. | 请先打开一个文档。 |
| 5494 | 标题比较用字面量 | New chat | 新对话（必须同步改比较逻辑，见 §5） |
| 5511 | 展开按钮 aria-label/title | Back to canvas | 返回画布 |
| 5511 | 展开按钮 aria-label/title | Full screen chat | 全屏聊天 |
| 5512 | 展开按钮 aria-label/title | Back to canvas | 返回画布 |
| 5512 | 展开按钮 aria-label/title | Full screen chat | 全屏聊天 |
| 5610 | 步数状态前缀 | Step budget:  | 步数上限： |
| 5610 | 步数状态后缀 |  steps |  步 |

### 2.17 AI 审批对话框（4979–5066 附近）

| 行 | 位置 | 原文 | 建议中文 |
|---|---|---|---|
| 4979 | 审批动作：删除图层 | Delete layer “ | 删除图层“ |
| 4979 | 审批动作：图层名回退 | active layer | 当前图层 |
| 4982 | 审批动作：裁剪 | Crop the document to  | 将文档裁剪为  |
| 4982 | 审批动作：裁剪后缀 |  px at ( |  px，起点 ( |
| 4991 | 审批描述前缀 | The agent wants to:  | AI 助手想要： |
| 4991 | 审批描述后缀 | . This changes the canvas. | 。这会修改画布。 |
| 5021 | toast 前缀 | Could not answer the approval request:  | 无法回应审批请求： |
| 5030 | toast 前缀 | Could not answer the approval request:  | 无法回应审批请求： |
| ≈5023 | 审批错误回退 | expired | 已过期 |
| ≈4994 | 审批工具名回退 | tool | 工具 |
| ≈4994 | 审批工具名回退 | tool | 工具 |
| ≈5020 | 审批动作回退 | tool | 工具 |

审批弹窗的固定文案（“允许此编辑吗？”、“工具”、“拒绝”、“允许”、“拒绝并关闭”等）在 index.html §1.9；描述句由上面的 `aiApprovalActionText` + `aiOpenApproval` 拼接。

### 2.18 AI 工具摘要：aiToolSummary（4292–4342）

| 行 | 位置 | 原文 | 建议中文 |
|---|---|---|---|
| 4295 | 工具摘要错误回退 | Failed | 失败 |
| 4298 | get_document_state 摘要 | ${w}×${h} · ${n} layer${s} | ${w}×${h} · ${n} 个图层 |
| 4300 | apply_adjustment 摘要 | ${title} · ${n > 1 ? "all layers" : "layer"} | ${title} · ${n > 1 ? "所有图层" : "图层"} |
| 4303 | 无变化 | No changes | 无更改 |
| 4307 | 属性摘要 key | name → value | 名称 → value |
| 4307 | 属性摘要 key | opacity → value | 不透明度 → value |
| 4307 | 属性摘要 key | visible → value | 可见 → value |
| 4307 | 属性摘要 key | blend → value | 混合模式 → value |
| 4311 | select_layer 摘要 | Selected “${name}” | 已选择“${name}” |
| 4313 | add_layer 摘要 | New layer “${name}”${fill ? " · fill " + fill : ""} | 新建图层“${name}”${fill ? " · 填充 " + fill : ""} |
| 4315 | duplicate_layer 摘要 | Duplicated as “${name}” | 已复制为“${name}” |
| 4317 | delete_layer 摘要 | Deleted “${name}” | 已删除“${name}” |
| 4319 | add_text 摘要 | “${text}” · ${align} anchor x=${x}, y=${y} | “${text}” · 对齐 ${align} 锚点 x=${x}, y=${y} |
| 4321 | add_shape 摘要 | ${Ellipse\|Rectangle} ${w}×${h} at ${x}, ${y} | ${Ellipse→椭圆 / Rectangle→矩形} ${w}×${h}，位于 ${x}, ${y} |
| 4321 | add_shape 回退 | Shape added | 已添加形状 |
| 4323 | move_layer 摘要 | “${name}” moved ${dx}, ${dy} px | “${name}” 移动了 ${dx}, ${dy} px |
| 4325 | crop_document 摘要 | Cropped to ${w}×${h} | 已裁剪为 ${w}×${h} |
| 4327 | set_selection 摘要 | ${kind} selection ${w}×${h} at ${x}, ${y} | ${kind} 选区 ${w}×${h}，位于 ${x}, ${y} |
| 4327 | set_selection 回退 | Selection cleared | 已清除选区 |
| 4335 | 工具摘要默认 | Done | 完成 |
| 4341 | 无变化摘要 | No changes were made. | 没有做出任何更改。 |
| 4342 | 完成摘要前缀 | Done:  | 完成： |

注意：`add_shape` / `set_selection` 摘要里的 `kind`（rect/ellipse）、`align`（left/center/right）是协议枚举，显示前需映射为“矩形/椭圆”“左对齐/居中/右对齐”，不要改数据本身。

### 2.19 AI 工具错误与校验消息（3481–4290 附近）

这些字符串会出现在 AI 消息的“工具活动”详情、聊天错误气泡、toast 里。参数名（`layer_id`、`blend_mode` 等）与枚举值（all / none / invert / rect / ellipse / cover…）保持英文。

| 行 | 位置 | 原文 | 建议中文 |
|---|---|---|---|
| 3481 | 数值校验 | ${label \|\| key} must be a finite number (got ${JSON.stringify(raw)}). | ${label \|\| key} 必须是有限数字（收到 ${JSON.stringify(raw)}）。 |
| 3491 | 布尔校验 | ${key} must be true or false (got ${JSON.stringify(raw)}). | ${key} 必须是 true 或 false（收到 ${JSON.stringify(raw)}）。 |
| 3496 | 颜色校验 | ${label} must be a hex colour like "#ff8800" (got ${JSON.stringify(raw)}). | ${label} 必须是形如 "#ff8800" 的十六进制颜色（收到 ${JSON.stringify(raw)}）。 |
| 3501 | 颜色校验 | ${label} must be a hex colour like "#ff8800" (got ${JSON.stringify(raw)}). | ${label} 必须是形如 "#ff8800" 的十六进制颜色（收到 ${JSON.stringify(raw)}）。 |
| 3511 | layer_id 校验 | layer_id must be a string. | layer_id 必须是字符串。 |
| 3515 | layer_id 校验 | layer_id "all" is only valid for apply_adjustment. Pass one layer id. | layer_id "all" 仅适用于 apply_adjustment。请传入单个图层 id。 |
| 3518 | 图层未找到 | Layer "${key}" not found. Layers: ${aiLayerList(doc)}. | 未找到图层“${key}”。可用图层：${aiLayerList(doc)}。 |
| 3743 | 未知调整类型 | Unknown adjustment type ${...}. Use one of: ${...}. | 未知的调整类型 ${...}。请使用：${...}。 |
| 3747 | 无图层可调整 | No layer to adjust. | 没有可调整的图层。 |
| 3756 | 参数限制提示 | ${f.key} clamped to ${c} | ${f.key} 已限制为 ${c} |
| 3763 | 无变化调整 | ${def.title} with these values would not change anything${zeroParams ? " — set at least one non-zero value" : ""}. Nothing was applied. | ${def.title} 使用这些值不会产生任何变化${zeroParams ? " — 请至少设置一个非零值" : ""}。未应用任何更改。 |
| 3783 | 无图层选中 | No layer selected. | 未选择图层。 |
| 3787 | name 校验 | name must be a non-empty string. | name 必须是非空字符串。 |
| 3794 | opacity 限制 | opacity clamped to ${c} | 不透明度已限制为 ${c} |
| 3803 | blend_mode 校验 | blend_mode must be a string such as "multiply" or "screen". | blend_mode 必须是字符串，例如 "multiply" 或 "screen"。 |
| 3807 | 未知 blend_mode | Unknown blend_mode ${...}. Use one of: ${...}. | 未知的 blend_mode ${...}。请使用：${...}。 |
| 3811 | 缺少属性 | Provide at least one of: name, opacity, visible, blend_mode. | 请至少提供以下一项：name、opacity、visible、blend_mode。 |
| 3819 | 属性无变化 | No values changed — the layer already had those settings. | 未做更改 — 图层原本就是这些设置。 |
| 3829 | 缺少选择参数 | Provide layer_id (or name) to select. | 请提供要选择的 layer_id（或 name）。 |
| 3840 | 图层未找到 | Layer not found. Layers: ${aiLayerList(doc)}. | 未找到图层。可用图层：${aiLayerList(doc)}。 |
| 3852 | name 校验 | name must be a string. | name 必须是字符串。 |
| 3878 | 无图层可复制 | No layer to duplicate. | 没有可复制的图层。 |
| 3901 | 无图层可删除 | No layer to delete. | 没有可删除的图层。 |
| 3902 | 不可删除最后一层 | Cannot delete the last remaining layer — a document needs at least one layer. | 无法删除最后一个图层 — 文档至少需要一个图层。 |
| 3912 | text 校验 | text is required and must be a non-empty string. | text 为必填项，且必须是非空字符串。 |
| 3920 | font_size 限制 | font_size clamped to ${c} | font_size 已限制为 ${c} |
| 3929 | font_family 校验 | font_family must be a font name such as "Arial". | font_family 必须是字体名称，例如 "Arial"。 |
| 3942 | align 校验 | align must be one of: left, center, right. | align 必须是 left、center、right 之一。 |
| 3961 | x 越界提示 | x adjusted so the text stays inside the canvas (left edge ${clampedLeft}px) | 已调整 x，使文字留在画布内（左边缘 ${clampedLeft}px） |
| 3965 | y 限制 | y clamped to ${clampedTop}px | y 已限制为 ${clampedTop}px |
| 3986 | kind 校验 | kind must be "rect" or "ellipse". | kind 必须是 "rect" 或 "ellipse"。 |
| 3991 | 缺少 add_shape 参数 | ${k} is required for add_shape. | add_shape 需要 ${k}。 |
| 3994 | 尺寸校验 | width and height must be greater than 0. | width 和 height 必须大于 0。 |
| 4003 | 形状超出画布 | The shape lies outside the ${doc.width}×${doc.height} canvas. | 形状位于 ${doc.width}×${doc.height} 画布之外。 |
| 4004 | 形状限制提示 | clamped to the canvas: ${x}, ${y}, ${w}×${h} | 已限制在画布内：${x}, ${y}, ${w}×${h} |
| 4021 | stroke_width 限制 | stroke_width clamped to ${c} | stroke_width 已限制为 ${c} |
| 4030 | radius 限制 | radius clamped to ${c} | radius 已限制为 ${c} |
| 4033 | 形状缺少填充/描边 | A shape needs a fill, or a stroke colour with stroke_width greater than 0. | 形状需要填充，或需要描边颜色且 stroke_width 大于 0。 |
| 4051 | 无图层可移动 | No layer to move. | 没有可移动的图层。 |
| 4056 | 缺少 dx/dy | dx and dy are required numbers in pixels (they can be negative). | dx 和 dy 是必填的像素数值（可为负数）。 |
| 4059 | 零位移 | dx and dy are both 0 — nothing would move. | dx 和 dy 都为 0 — 不会有任何移动。 |
| 4078 | 缺少 crop_document 参数 | ${k} is required for crop_document. | crop_document 需要 ${k}。 |
| 4081 | 裁剪尺寸校验 | width and height must be at least 1 pixel. | width 和 height 必须至少为 1 像素。 |
| 4087 | 裁剪无变化 | Crop covers the whole canvas — nothing changed. | 裁剪范围覆盖整个画布 — 未做更改。 |
| 4089 | 裁剪无变化 | Crop covers the whole canvas — nothing changed. | 裁剪范围覆盖整个画布 — 未做更改。 |
| 4112 | 未选中 | Nothing was selected. | 没有选中任何内容。 |
| 4118 | 选区创建失败 | Could not create the selection. | 无法创建选区。 |
| 4125 | 无选区可反相 | There is no selection to invert. Use mode "all" or a shape first. | 没有可反相的选区。请先用 mode "all" 或形状创建选区。 |
| 4128 | 反相为空 | Inverting produced an empty selection. | 反相后得到空选区。 |
| 4133 | mode 校验 | mode must be one of: all, none, invert. | mode 必须是 all、none、invert 之一。 |
| 4135 | set_selection 参数缺失 | Provide mode ("all" \| "none" \| "invert") or shape ("rect" \| "ellipse") with x, y, width, height. | 请提供 mode（"all" \| "none" \| "invert"）或 shape（"rect" \| "ellipse"）及 x、y、width、height。 |
| 4136 | shape 校验 | shape must be "rect" or "ellipse". | shape 必须是 "rect" 或 "ellipse"。 |
| 4141 | 缺少 shape 参数 | ${k} is required when shape is set. | 设置 shape 时 ${k} 为必填项。 |
| 4144 | 尺寸校验 | width and height must be greater than 0. | width 和 height 必须大于 0。 |
| 4153 | 选区超出画布 | The selection lies outside the ${doc.width}×${doc.height} canvas. | 选区位于 ${doc.width}×${doc.height} 画布之外。 |
| 4157 | 选区创建失败 | Could not create a selection from that shape. | 无法根据该形状创建选区。 |
| 4179 | 缺少 replace_region 参数 |  is required for replace_region_with_image. |  是 replace_region_with_image 的必填项。 |
| 4182 | 尺寸校验 | width and height must be greater than 0. | width 和 height 必须大于 0。 |
| 4188 | 区域超出画布 | The region lies outside the ${doc.width}×${doc.height} canvas. | 区域位于 ${doc.width}×${doc.height} 画布之外。 |
| 4190 | fit 校验 | fit must be one of: cover, contain, stretch. | fit 必须是 cover、contain、stretch 之一。 |
| 4195 | 区域限制提示 | region clamped to the canvas: ${x}, ${y}, ${w}×${h} | 区域已限制在画布内：${x}, ${y}, ${w}×${h} |
| 4219 | 未发现红框 | No red rectangular annotation boxes were found in the current document. Use replace_region_with_image with explicit x, y, width, height instead. | 当前文档中未发现红色矩形标注框。请改用 replace_region_with_image，并显式传入 x、y、width、height。 |
| 4227 | 红框索引不匹配 | No red box matches indexes ${...}. There are ${n} boxes (1-based). | 没有与索引 ${...} 匹配的红框。共有 ${n} 个红框（从 1 开始编号）。 |
| 4228 | 部分红框索引不存在 | some requested box indexes do not exist; found boxes 1..${n} | 部分请求的框索引不存在；实际只有第 1..${n} 个框。 |
| 4233 | fit 校验 | fit must be one of: cover, contain, stretch. | fit 必须是 cover、contain、stretch 之一。 |
| 4268 | 缺少工具名 | Tool name is required. | 工具名称为必填项。 |
| 4272 | 工具参数非 JSON | Tool arguments were not valid JSON. | 工具参数不是有效的 JSON。 |
| 4274 | 工具参数类型 | Tool arguments must be a JSON object. | 工具参数必须是 JSON 对象。 |
| 4276 | 未知工具 | Unknown tool "${name}". Available tools: ${...}. | 未知工具“${name}”。可用工具：${...}。 |
| 4278 | 未打开文档 | No document is open. Open or create a document first. | 未打开文档。请先打开或新建文档。 |
| 4282 | 工具失败前缀 | Tool failed:  | 工具执行失败： |
| 4286 | 工具失败前缀 | Tool failed:  | 工具执行失败： |
| 3676 | 红框检测 note | Detected ${n} red rectangular annotation box(es). | 检测到 ${n} 个红色矩形标注框。 |
| 3676 | 红框检测 note | No red rectangular annotation boxes were found in the current document. | 当前文档中未发现红色矩形标注框。 |

### 2.20 附件与红框换图（21:45–21:50 新增；已自带中文）

新增的附件 UI（index 366–410）与 app.js 相关提示在快照里**已经是中文**，保持即可，不要再改成别的译法。主要清单（21:47 行号）：

- 附件读取错误：4505/4515 无法读取文件；4521 没有文件；4525 图片超过 24 MB 上限；4530 图片没有有效像素；4545 文本文件超过 5 MB 上限；4551 暂不支持此文件类型（仅支持图片和文本文件）
- 附件交互：4556 请先等待当前回复结束，再添加附件。；4563 最多添加 N 个附件；4567 ：已在待发送附件中；4573 文件；4586 / 4615 字符；4590 移除附件 ${name}
- 附件渲染：4587–4590 的 chip；4609–4617 的已发送附件卡片；
- 红框换图：3574 没有打开的文档。；3576 文档为空。；3579/3582 无法读取文档像素：；3720/4199 替换图片；3728 找不到该附件…；3729 该附件不是可用的图片附件（…）；4198/4242 无法解码图片附件：；4203/4209 AI: 替换区域图片；4243 替换红框图片；4255/4261 AI: 替换红框图片；4329 发现 N 个红框 · … / 未发现红框；4331 替换 W×H 区域 · …；4333 替换 N 个红框中的图片 · …
- 发送默认文本：5476 请查看我上传的附件。
- 上下文提示：4655–4677 的“图片 / 文本 / 文件 / 字符 / 已截断 / 本条消息的附件 / 本会话可用附件…”等

**仍是英文/需注意的**：
- 4588、4613 的附件类型徽标 `TXT` / `FILE`：可保留（短标识），或改“文本”“文件”；建议保留，避免把 data 语义带歪。
- 4487/4488 ` MB` / ` KB`、4489 ` B`：单位，保留。
- 4655–4657、4663–4677 是发给模型的提示（含 `attachment_id`、`[Current document]` 等），不要按 UI 文案翻（见 §4）。
- 21:50 新增了 `ai-upload` / `ai-file-input` / `ai-attachments` / `ai-drop-overlay` 的事件接线（5645–5692、5725–5730）和拖放/粘贴附件逻辑；没有新增英文界面字面量。

### 2.21 模型提示词（不译）

`AI_SYSTEM_PROMPT`（3354–3368 快照）与 `AI_TOOLS` 的 description/参数描述（3374–3469 快照）是发给模型的提示词，**不是 UI**，本报告不要求翻译。若未来要译，注意它们引用的工具名、枚举值和示例 JSON 必须保留英文原样。



---

## 3. engine.js 与 main.js

### 3.1 engine.js：混合模式标签（BLEND_MODES，9–24）

只改 `label`，**不要动** `id` 和 `composite`（后两者是 canvas 的 globalCompositeOperation 协议）。

| 行 | 原文 | 建议中文 |
|---|---|---|
| 9 | Normal | 正常 |
| 10 | Multiply | 正片叠底 |
| 11 | Screen | 滤色 |
| 12 | Overlay | 叠加 |
| 13 | Darken | 变暗 |
| 14 | Lighten | 变亮 |
| 15 | Color Dodge | 颜色减淡 |
| 16 | Color Burn | 颜色加深 |
| 17 | Hard Light | 强光 |
| 18 | Soft Light | 柔光 |
| 19 | Difference | 差值 |
| 20 | Exclusion | 排除 |
| 21 | Hue | 色相 |
| 22 | Saturation | 饱和度 |
| 23 | Color | 颜色 |
| 24 | Luminosity | 明度 |

engine.js 没有其他用户可见文案（其余是像素算法）。注意：`PS.BLEND_MODES` 的 `label` 在 app.js:3603 还被当作 `blend_mode` 的英文别名匹配，见 §5.3。

### 3.2 main.js：原生菜单（buildMenu，82–219）

⚠️ 这里的文案与 app.js 的 `MENUS` 是**两套独立数据**：顶部菜单用 app.js，macOS 菜单栏/系统菜单用 main.js。两处必须同步改，否则两套菜单文案不一致。

| 行 | 原文 | 建议中文 |
|---|---|---|
| 92 | About PhotoStudio | 关于 PhotoStudio |
| 96 | Hide PhotoStudio | 隐藏 PhotoStudio |
| 100 | Quit PhotoStudio | 退出 PhotoStudio |
| 104 | File | 文件 |
| 106 | New… | 新建… |
| 107 | Open… | 打开… |
| 109 | Save Project | 保存项目 |
| 110 | Save Project As… | 项目另存为… |
| 112 | Export as PNG… | 导出为 PNG… |
| 113 | Export as JPG… | 导出为 JPG… |
| 115 | Close Tab | 关闭标签页 |
| 120 | Edit | 编辑 |
| 122 | Undo | 撤销 |
| 123 | Redo | 重做 |
| 125 | Select All | 全选 |
| 126 | Deselect | 取消选择 |
| 127 | Inverse Selection | 反选 |
| 129 | Clear Selected Pixels | 清除选区像素 |
| 133 | Image | 图像 |
| 136 | Adjustments | 调整 |
| 138 | Brightness/Contrast… | 亮度/对比度… |
| 139 | Hue/Saturation… | 色相/饱和度… |
| 141 | Invert… | 反相… |
| 142 | Black & White… | 黑白… |
| 144 | Gaussian Blur… | 高斯模糊… |
| 145 | Sharpen… | 锐化… |
| 149 | Crop to Selection | 裁剪到选区 |
| 150 | Trim Transparent Edges | 裁掉透明边缘 |
| 154 | Layer | 图层 |
| 156 | New Layer | 新建图层 |
| 157 | Duplicate Layer | 复制图层 |
| 158 | Delete Layer | 删除图层 |
| 160 | Bring Forward | 上移一层 |
| 161 | Send Backward | 下移一层 |
| 163 | Rename Layer | 重命名图层 |
| 167 | Select | 选择 |
| 169 | All | 全部 |
| 170 | Deselect | 取消选择 |
| 171 | Inverse | 反选 |
| 175 | Filter | 滤镜 |
| 177 | Gaussian Blur… | 高斯模糊… |
| 178 | Sharpen… | 锐化… |
| 180 | Filter Gallery… | 滤镜库… |
| 181 | Neural Filters… | 神经网络滤镜… |
| 185 | AI | AI |
| 187 | AI Assistant | AI 助手 |
| 188 | New Chat | 新对话 |
| 192 | View | 视图 |
| 194 | Fit on Screen | 适合屏幕 |
| 195 | 100% | 100%（保留） |
| 196 | Zoom In | 放大 |
| 197 | Zoom Out | 缩小 |
| 199 | Hide/Show Panels | 隐藏/显示面板 |
| 203 | Window | 窗口 |
| 211 | Help | 帮助 |
| 213 | Keyboard Shortcuts | 键盘快捷键 |
| 214 | About PhotoStudio | 关于 PhotoStudio |

- macOS 应用菜单（90–101）：`About PhotoStudio` / `Hide PhotoStudio` / `Quit PhotoStudio` 已在表中；`role: 'services'`、`hideOthers`、`unhide`、`minimize`、`zoom`、`front`、`close` 无显式 label，由 Electron / 系统本地化。要完全中文可补 label：服务 / 隐藏其他 / 全部显示 / 最小化 / 缩放 / 前置全部窗口 / 关闭窗口。
- 加速键（accelerator）和角色（role）不要动。
- 其他：window title `PhotoStudio`（429）、`app.setName('PhotoStudio')`（486）保留；`stdout` 的 `PhotoStudio screenshot saved…` / `PHOTOSTUDIO_SELFTEST …`（360、399 等）是命令行日志，不是 UI。

### 3.3 main.js：文件对话框标题 / 按钮 / 过滤器（221–313）

| 行 | 位置 | 原文 | 建议中文 |
|---|---|---|---|
| 231 | 打开对话框 title | Open Image or PhotoStudio Project | 打开图像或 PhotoStudio 项目 |
| 232 | buttonLabel | Open | 打开 |
| 235 | filter name | Images & PhotoStudio Projects | 图像和 PhotoStudio 项目 |
| 236 | filter name | Images | 图像 |
| 237 | filter name | PhotoStudio Project | PhotoStudio 项目 |
| 253 | 错误回退 | Could not read the file. | 无法读取文件。 |
| 262 | 默认文件名 | untitled.pstudio | 未命名.pstudio |
| 264 | 保存对话框 title | Save PhotoStudio Project | 保存 PhotoStudio 项目 |
| 265 | buttonLabel | Save | 保存 |
| 267 | filter name | PhotoStudio Project | PhotoStudio 项目 |
| 277 | 错误回退 | Could not save the project. | 无法保存项目。 |
| 289 | 导出对话框 title | Export as JPG / Export as PNG | 导出为 JPG / 导出为 PNG |
| 290 | buttonLabel | Export | 导出 |
| 291 | 默认文件名 | photostudio-export.${ext} | photostudio-导出.${ext} |
| 293 | filter name | JPEG Image | JPEG 图像 |
| 294 | filter name | PNG Image | PNG 图像 |
| 305 | 错误 | Invalid image data. | 图像数据无效。 |
| 310 | 错误回退 | Could not export the image. | 无法导出图像。 |

说明：默认文件名 `untitled.pstudio`、`photostudio-export.${ext}` 可译可不译（只是默认文件名，扩展名必须保留）；过滤器 `name` 是显示文本，`extensions` 不要动。

### 3.4 preload.js

没有用户可见字符串。`window.photoStudio` 暴露的 API 名、IPC 通道名（`dialog:open-file`、`ai:run`、`menu:command`、`ai:event` 等）全部是协议，**不要翻译**。



---

## 4. 不要翻译的协议 / 内部字符串（短清单）

> 原则：只翻译**人看到的文字**；凡是作为 key、id、enum、比较值、选择器、文件格式、存储键、协议字段、测试标识的内容都保持英文原样。

### 4.1 DOM / 测试 / 选择器
- `data-testid` 全部值：`open-image`、`export-png`、`doc-canvas`、`layer-add`、`layer-blend`、`ai-panel`、`ai-chat-log`、`ai-suggestion`、`ai-undo-turn`、`ai-attachment-chip`、`ai-approval`…
- `data-*` 枚举：`data-menu`（file/edit/…）、`data-mode`（ai/pro）、`data-tool`（move、marquee-rect…）、`data-action`（close-tab、prompt-edit、toggle-eye、edit-text、ai-suggestion、ai-retry-message、ai-undo-turn、ai-remove-attachment）、`data-command`（new-document、export-png、view-fit…）、`data-panel`（color/properties/adjustments/layers/history/agent）、`data-opt`（brushSize…）、`data-adj` / `data-adj-num`、`data-preset`、`data-color`、`data-prompt`、`data-session-id`、`data-msg-index`、`data-attachment-id`、`data-layer-id`、`data-doc-id`。
- 所有 DOM `id`、CSS class 名、CSS 变量、`aria-controls` / `aria-labelledby` 引用、`href="#i-…"` 的 SVG symbol id。
- `role` / `aria-live` / `aria-pressed` 的 true/false 字符串。

### 4.2 JS 状态与枚举
- 工具 id：`move`、`marquee-rect`、`marquee-ellipse`、`lasso`、`crop`、`eyedropper`、`brush`、`eraser`、`bucket`、`text`、`shape-rect`、`shape-ellipse`、`hand`、`zoom`。
- 图层类型 `raster/text/shape/effect/image`；shape kind `rect/ellipse/poly`；align `left/center/right`；blendMode id（`normal`、`multiply`、`screen`、`color-dodge`…）；命令 id（`new-document`、`save-project-as`、`adjust-brightness`、`demo-…`）。
- 对话框 / 弹层 id：`dialog-new`、`dialog-text`、`dialog-adjust`、`dialog-info`、`dialog-ai-approval`、`prompt`、`more`、`agent`；state 字段名（`activeDocId`、`historyIndex`…）。
- 状态字符串：`connected` / `offline` / `checking`；`running` / `done` / `awaiting` / `denied` / `approved` / `stopped` / `error` / `compacted`；`max-turns` / `done`（stopReason）；`empty` / `no-document`（aiSendMessage 返回）。
- localStorage 键：`photostudio.ai.sessions.v2`、`photostudio.ai.model.v1`、`photostudio.ai.attach.v1`、`photostudio.ai.steps.v1`、`photostudio.ai.autocompact.v1`；值 `'1'` / `'0'`。
- `'white'` / `'transparent'`（new-bg radio 的 value）、`'layer'` / `'all'`（adjust-scope radio value）、`'all'` / `'none'` / `'invert'` / `'rect'` / `'ellipse'`。

### 4.3 AI 协议
- 工具名（15 个）：`get_document_state`、`apply_adjustment`、`set_layer_properties`、`select_layer`、`add_layer`、`duplicate_layer`、`delete_layer`、`add_text`、`add_shape`、`move_layer`、`crop_document`、`set_selection`、`find_red_boxes`、`replace_region_with_image`、`replace_red_boxes_with_image`。
- 参数 key：`layer_id`、`blend_mode`、`font_size`、`font_family`、`stroke_width`、`attachment_id`、`remove_boxes`、`indexes`、`fit`…；枚举值 `all`、`none`、`invert`、`rect`、`ellipse`、`left`、`center`、`right`、`cover`、`contain`、`stretch`、`none`、`transparent` 与全部 blend id。
- 事件 type：`text-delta`、`tool-call`、`tool-result`、`approval-request`、`approval-resolved`、`step`、`tool-limit`、`approval-error`。
- message role：`user`、`assistant`、`error`、`stopped`、`compacted`；content type：`input_text`、`input_image`、`text`、`image`、`function_call`、`function_call_result`；`item.type === 'message'`。
- id 前缀 / 字段：`layer_`、`doc_`、`chat_`、`run_`、`call_`、`att_`；`runId` / `approvalId` / `callId` / `attachment_id`。
- 模型 ID：`auto/glm-5.2`（`AI_DEFAULT_MODEL`）；host `127.0.0.1:3425`；`ownedBy` 提供方名（`litellm-local` 等来自 API，不能译）；`displayName` 来自 API。
- 项目格式：`format: 'pstudio'`、`version: 1`、`app: 'PhotoStudio'`（serializeProject）。

### 4.4 文件、单位、字体、品牌
- 扩展名 / accept：`.pstudio`、`.png`、`.jpg`、`.jpeg`、`.webp`、`.gif`、`.bmp`、`.txt`、`.md`、`.markdown`、`.json`、`.csv`、`.tsv`、`.log`、`.xml`、`.html`、`.htm`、`.css`、`.js`、`.ts`、`.yaml`、`.yml`；MIME 类型 `image/png`、`image/jpeg`、`image/webp`、`text/plain`。
- 单位：`px`、`ppi`、`%`、`1:1`、`100%`、`MB`、`KB`、`B`；`RGB/8`、`sRGB IEC61966-2.1`。
- 字体名（FONTS，34）：Helvetica Neue、Arial、Georgia、Times New Roman、Courier New、Verdana、Trebuchet MS、Impact、Menlo、Marker Felt、Snell Roundhand —— **不要翻译字体名**。
- 品牌：`PhotoStudio`、`Magpie`。
- 颜色值：`#2f8fff`、`#ffb45a`、`#fa5151` 等；CSS `rgba()`。

### 4.5 键盘、正则、模型提示
- KeyboardEvent key：`Enter`、`Escape`、`Space`、`Delete`、`Backspace`、`ArrowUp`、`ArrowDown`、`F2`；`e.code === 'Space'`、`'Backslash'`。
- 本地指令解析关键词（parseLocalPrompt 正则）：brighter/brighten/lighten/more light、darker/darken/dim/less bright、more contrast/increase contrast/boost contrast/contrast/punch、less contrast/lower contrast/reduce contrast/decrease contrast/flatter、grayscale/greyscale/black and white/b&w/monochrome/desaturate、vivid/vibrant/punchy/pop、vintage/faded/fade/retro、warm/warmer/sunny/golden/sunset、cool/cooler/colder/blue tone/icy、sharpen/sharper/crisp/detail、invert/negative、saturate/saturated/more color/vibrance/colorful、less saturated/muted/mute/desaturate a bit、blur/blurry/soften/soft、undo/reset/revert/original —— 只认英文，不要翻。
- 模型提示（非 UI）：`AI_SYSTEM_PROMPT`、`AI_TOOLS` 的 description/参数 description、`aiItemTextForSummary` 的 `role + ': '` / `'[canvas screenshot]'` / `'Tool call '` / `'Tool result '` / `'…[truncated for summary]'`，以及发给模型的 transcript 标记：`[Current document]`、`[本条消息的附件]`、`[本会话可用附件…]`、`(previous message)`、`[Earlier screenshots or uploaded images omitted to keep context small.]`、`--- 文本附件：…` 等。
- 发送给模型的文本里 `attachment_id`、`input_image`、`input_text` 等协议 token 不改。

### 4.6 CLI / IPC / 调试钩子
- main.js CLI 参数：`--screenshot`、`--size`、`--window-size`、`--selftest`；环境变量 `ELECTRON_RUN_AS_NODE`、`PHOTOSTUDIO_RELAUNCHED`、`PHOTOSTUDIO_SIZE`。
- IPC 通道：`asset:demo`、`dialog:open-file`、`dialog:save-project`、`dialog:export-image`、`ai:config`、`ai:list-models`、`ai:run`、`ai:abort`、`ai:approve`、`ai:tool-result`、`ai:summarize`、`ai:event`、`menu:command`。
- `window.photoStudio` API 名、`window.PhotoStudioDebug`、`window.__photoStudioReady`、`window.__photoStudioArtifactsDir`、`window.__photoStudioSelfTest`。
- selftest 里的断言字符串（见第 6 节）。

### 4.7 哪些“看起来像英文”但不译
- 菜单里 `View › 100%` 的 `100%`、`Actual Pixels (100%)` 的 `100%`；`1:1`；`RGB/8`。
- `OK` / `PNG` / `JPG` / `AI`（缩写）、`TXT` / `FILE` 徽标、`ctx` 的 M/K 前缀（本表已建议把 `ctx` 译“上下文”）。
- 字体预览里的 `B` / `I`（是字形按钮内容，不是文案）。
- 文件名、路径、`defaultName`、`filePath` 的数据。




---

## 5. 重复字面量 & 逻辑比较：改动前必读

> 这些字符串同时是 UI 文案和逻辑判断的一部分。只改显示会悄悄破坏逻辑；建议先抽常量 / 布尔标记，再改文案。

### 5.1 高风险（会改坏逻辑）

| 字面量 | 位置 | 现有逻辑 | 风险与建议 |
|---|---|---|---|
| `'New chat'` | app.js 4035、4074、4676–4677、4730、4996（21:50 版约 5534）；index 335 | `if (!session.title \|\| session.title === 'New chat') session.title = aiTitleFromText(text);` | **译成“新对话”后首条消息不会再自动生成标题**。建议抽共享常量 `AI_UNTITLED_TITLE` 同时用于显示与比较，或加 `session.titleAuto` 布尔标记。相关回退 `'Chat'`（4047、4730）一起统一。 |
| `'Contrast'` | app.js 1987 | `labels.some((l) => l.startsWith('Contrast'))` | 把 label 译成“对比度 +30”后，前缀判断失效：说 “more contrast” 会再加一遍对比度。建议用布尔 `hasContrast` 代替字符串前缀；同理注意其它 label。 |
| blend mode `label` | engine.js 9–24；app.js 3603；app.js 328 | `PS.BLEND_MODES.find((m) => norm(m.label) === want)`；`blendLabel` 回退 `'Normal'` | 译 label 后按英文 label 传入的 `blend_mode` 不再匹配（按 id 仍可匹配）。保留 id 优先匹配即可；若需英文别名，另建 alias 表；回退串改“正常”。 |
| `'white'` / `'transparent'` | app.js 1548、1553、1574；index 450–451 的 `value` | `bg === 'white'` 决定图层名与 toast 里的“White/Transparent” | 只译 span 文本，**不能动 value 属性**；toast 的三元也要用中文。 |
| `'subtract'` / `'intersect'` | app.js 1307 | `Nothing to ${mode} — make a selection first.` | `mode` 是内部枚举，直接插进中文会很怪。改为按 mode 映射：subtract→“减去”，intersect→“交叉”。 |
| `t.status` | app.js 4650–4656、4663；5148–5150 等 | 既在 `aiToolActivityHtml` 的详情 `Status:` 里原样显示，又参与 `=== 'awaiting' / 'running' / 'approved'` 比较 | 只做显示映射（running→执行中、done→完成、awaiting→等待审批、denied→已拒绝、approved→已允许）；**不要改存储值**。 |
| `changed` 的 key | app.js 3992–3995 | `k === 'blend_mode' ? 'blend' : k` 显示成摘要 | 只做显示映射（name→名称、opacity→不透明度、visible→可见、blend_mode→混合模式）；不改对象 key。 |
| `align` / `selection.kind` / `shape.kind` | app.js 4007、4009、4015 | 直接插进工具摘要 | 显示映射：left/center/right → 左对齐/居中/右对齐；rect/ellipse → 矩形/椭圆；kind 的其他值（poly）也补上。 |
| `'all'` / `'all layers'` | app.js 3491、3513 | `key.toLowerCase() === 'all' \|\| === 'all layers'` | 协议枚举，永远保持英文。菜单里的 “All” 是另一个可译文案——**不要全局替换 All**。 |
| `'demo-'` 前缀 | app.js 2056 | `cmd.startsWith('demo-')` | 命令 id 不能译；只改 `names[cmd]` 的显示值。 |
| `'max-turns'` | app.js 4932 | `res.stopReason === 'max-turns'` | stopReason 是协议，不改；只改后面的 note 文案。 |
| `'expired'`、`'tool'` | app.js 5057、5020、5028 | 作为回退文案被拼进 toast / 审批行 | 这两个是小写单词，容易被 grep 漏掉；都要译（已过期 / 工具）。 |
| `state.mode === 'ai'` | app.js 2912 | 三元 toast | 只改两个 toast 文本，mode id 不动。 |
| `type === 'blur'` | app.js 1688 | 选不同的调整说明 | 只改说明文本。 |
| `'type'` 的 text/shape… | 多处 | 图层类型比较 | 协议枚举不动。 |

### 5.2 同一英文、不同语境要不同译法（不能全局替换）

| 英文原文 | 语境 | 建议译法 |
|---|---|---|
| Background | 颜色面板 / 背景色标签 | 背景色 |
| Background | 新建文档背景 / 图层名（新建、图像、演示） | 背景 |
| Size | 文字对话框 / 文字选项 | 字号 |
| Size | 画笔 / 橡皮擦 | 大小 |
| Radius | 高斯模糊字段 | 半径 |
| Radius | 形状圆角 | 圆角 |
| Color | 颜色面板 / 选项 | 颜色 |
| Layer | 面板 / 属性行 / typeLabel | 图层 |
| Selection | 属性行 / 选区概念 | 选区 |
| All | Select 菜单 | 全部 |
| All | 协议枚举 | 不译 |
| New chat | 对话标题 | 新对话 |
| Chat | 历史标题回退 | 对话 |
| Text | 文字对话框 / 属性行 / typeLabel | 文字 |
| History | 面板名 / 历史 | 历史记录 |

### 5.3 重复出现的同名文案（改一处不够）

- **菜单两套**：app.js `MENUS` / `MORE_ITEMS` 与 main.js `buildMenu` 的菜单文案是两份独立数据；必须两处同步（且 macOS 应用菜单的 About/Hide/Quit 也在 main.js）。
- **index.html 静态文案 vs app.js 动态文案**：如 `Undo` / `Redo`、`New chat` / `Chat history`、`Retry`、`Step budget`、`Context`、`Run settings`、`Document status` 等都在两边出现。
- **TOOLS**：`tip` 同时写进 `data-tip` 与 `aria-label`（1031）——改 `tip` 一处即可。
- **ADJUSTMENTS.title**：同时用于对话框标题、历史标签、AI 历史标签（`def.title`），另有菜单里的 `Brightness/Contrast…` 等需要单独改。
- **重复 toast**：`Open a document first.`（1223、1681、2013、5480 等）、`Stop the current request first.`（4434、5342）、`A request is already running.`（5367、5471）、`Not enough history to compact yet.`（5292、5345）、`Could not compact context — continuing with the full history.`（5306、5321）、`Make a selection first.`（1364、1440）等——要全部替换。
- **“Approved — running… / Denied by user / Working…”** 等工具活动 summary 在 `aiHandleEvent` 与 `aiToolActivityHtml` 两处都出现，注意两处都改。
- **index.html 的默认值**（`2 layers`、`1 state`、`100%`、`→ FG`、`New chat`、`No document` 等）会被 app.js 的 render 函数覆盖；改初始静态值只为避免闪一下英文，实际以 app.js 为准。

### 5.4 建议的“抽常量”清单

- `AI_UNTITLED_TITLE = '新对话'`（替代 4035 / 4074 / 4676–4677 / 4730 / 4996 的 `'New chat'`，以及 4047 / 4730 的 `'Chat'` 回退）
- `hasContrast` 布尔（替代 `labels.some(l => l.startsWith('Contrast'))`）
- `AI_TOOL_STATUS_LABELS` 显示映射（running/done/awaiting/denied/approved）
- `AI_CHANGED_KEY_LABELS` 显示映射（name/opacity/visible/blend_mode）
- `ALIGN_LABELS` / `SHAPE_KIND_LABELS`（left/center/right；rect/ellipse）
- `SELECTION_MODE_LABELS`（subtract / intersect）

---

## 6. 实施注意 & selftest 断言（重要）

### 6.1 selftest.js 会因翻译而失败（虽不在本次范围，但必须知道）

任务要求忽略 selftest，但现有 selftest 大量按**英文原文**断言。改文案后这些断言会失败，需要同步改测试（或改成读 i18n 常量）。示例：

- 文档/图层名：`d.name === 'Nebula Demo'`（143）、`layers[0].name === 'Background'`、`'Glow'`（145）、`'Layer 1'` / `'Layer 1 copy'` / `'Layer 2'`（280、283、331）、`'Rectangle 1'` / `'Ellipse 1'`（444、449）
- 历史 label：`'Open Demo'`（152）、`'New Document'`（217）、`'Rename Layer'`（296）、`'Opacity'`（301）、`'Blend Mode'`（304）、`'Hide Layer'`（311）、`'Brush Stroke'`（341）、`'Clear Selection'`（371）、`'Eraser Stroke'`（384）、`'Paint Bucket'`（435）、`'Edit Text'`（476）、`'Move Layer'`（483）、`'Crop'`（501）、`'Brightness/Contrast'`（538）、`'Invert'`（545）等
- 对话框标题：`dom.textTitle.textContent === 'Edit Text'`（472）、`dom.adjustTitle.textContent === 'Brightness/Contrast'`（519）
- toast 正则：`/between 1 and 8000/`（223）、`/At least one layer/`（328）、`/Local rules only/`（587）、`/local demo/i` 等（591）、`/demo placeholder/i`（600）、`/Applied locally/`（580）、`/nothing is sent over the network/`（587）
- 其他：`dom.infoBody.textContent.includes('Shift + M')`（767）、`/local, offline/i`（770）、`/connected/i`（914）、`/vision/` / `/tools/` / `/1M ctx/`（918）、`/Magpie 127\.0\.0\.1:3425 · local gateway/`（919）、`/Pro Editor/`（775）、`tooltips … includes('(V)')`（161）

**建议**：翻译时把上述文案抽成常量导出给 selftest，或最后集中更新 selftest 断言；不要为了过 selftest 把 UI 保留英文。

### 6.2 其它实现提醒

- index.html 第 2 行 `<html lang="en">` → `<html lang="zh-CN">`。
- 只改 UI 文案，不改：data-*、id、class、testid、enum、storage key、文件扩展名、字体名。
- 动态文本用模板串：注意不要漏掉 `aria-label`、`title`、`data-tip`（读屏/悬浮提示也算用户可见）。
- 两个 `aria-label="${label} value"`（1039、1691）也要改成 `${label} 数值`，否则读屏仍英文。
- 菜单快捷键 glyph 原样；tooltip 的 Cmd/Shift 统一为 ⌘/⇧（本表已按此给译文）。
- 布局回归：中文普遍更短，但 “自动压缩长对话”“刷新模型” 等长词可能挤到 1040 宽的 compact 布局；改完在 1440×900 与 1040×615 各看一次。
- 中英混排时补空格（如 “导出为 PNG”“1 到 8000 px”），与现有中文一致。
- 建议最终用 `grep` 检查 index.html 与 app.js 是否还有漏掉的英文（排除 §4 白名单）：本报告 §1 的 189 条去重原文已全部覆盖 index.html，唯一剩余为 PhotoStudio / 单位 / 配置串（见 §1.11）。

### 6.3 验收 checklist

- [ ] §1 的 226 条 index.html 文案（含 aria-label/title/placeholder）全部替换。
- [ ] §2 的 623 条 app.js 动态文案全部替换；§5.1 的 15 个高风险点已按建议处理（尤其 `'New chat'` 比较、`'Contrast'` 前缀）。
- [ ] §3 的 16 个 blend label + 75 条 main.js 文案（含两套菜单同步）替换。
- [ ] §4 的协议/内部字符串保持不变；没有误改 data-testid、enum、字体名、扩展名。
- [ ] `<html lang="zh-CN">`。
- [ ] selftest 已更新或已确认哪些断言需要跟进。
- [ ] 1440×900 与 1040×615 布局无溢出；AI 面板、审批弹窗、快捷键/关于弹窗中文字号正常。

---

## 附录：审计方法 / 计数口径

- 用 HTMLParser 枚举 index.html 的 text node + aria-label/title/placeholder；与映射表比对后仅剩 10 条白名单项（PhotoStudio×4、RGB/8 · sRGB IEC61966-2.1、1600 × 1000 px、300 ppi、RGB/8、px×3）。去重原文 189 条。
- app.js：逐行读全 5,692 行（21:47 快照），抽取引号字符串后人工筛选 user-visible；再按 §4 剔除协议串。21:50 新增附件接线/红框换图后，仅新增系统提示与已中文字符串，UI 英文无新增。
- 计数 = 本报告所有“映射表”数据行之和（同一原文在不同位置/语境重复出现会重复计数）：index 226 + app.js 623 + engine 16 + main 75 = **940**；按原文去重（trim）**761**。
- 未计入：已中文化（index 12 行 + app.js 新增附件文案约 50 条）、保留不译 10 条、About 全文改写块、§4 的协议清单。
- 本报告只读审计；唯一写入：review/i18n_map.md。

**范围外相邻文件（仅提示，未逐条审计）**：`app/ai-harness.js` 的 error / note 会原样出现在 AI 对话与工具活动里，例如 149 `Tool timed out after Ns.`、152/187 `Cancelled by user.`、193 `Skipped — the limit of N tool calls per message was reached.`、345 `Stopped after N tool calls (limit reached).`、352 `Step budget reached (N steps). Send “continue” to keep going.`、390/399 `Approval request not found (it may have expired).`、408 `Nothing to summarize.`、438 `The summarizer returned an empty summary.`；该文件另有一部分已是中文（46、54、69、261、269、432、441）与 `Stopped`（68）。它不在本次指定的 5 个文件内，若要完整中文体验建议一并处理。

