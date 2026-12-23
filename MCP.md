# PhotoStudio MCP server（stdio）

2026-12-23 · 给电脑上的外部 Agent（豆包 Agent 等）调用

## 结论

PhotoStudio 现在可以以 **本地 stdio MCP server** 的方式启动：`PhotoStudio.exe --mcp`（macOS 同样 `PhotoStudio --mcp`）。外部 Agent 通过 `initialize` → `tools/list` → `tools/call` 就能在对话中直接让 PhotoStudio **打开本地图片、查看状态/预览、调色、加文字/形状/图层、红框换图、导出**。MCP 模式**不内嵌大模型、不调用 Magpie、不访问网络**——豆包等外部 Agent 就是规划者。

- Windows x64 包：GitHub Releases 里的 `PhotoStudio-1.0.0-win-x64.zip`（仓库不提交二进制）
- 豆包接入步骤：[DOUBAO_MCP_GUIDE.md](<DOUBAO_MCP_GUIDE.md>)
- 独立协议 E2E：`tests/e2e_mcp.mjs` → **18 / 18**（dev 与 packaged app 均通过）

## 启动方式

| 平台 | 命令 |
| --- | --- |
| Windows（解压后） | `C:\...\PhotoStudio-win-x64\PhotoStudio.exe --mcp` |
| macOS dev | `./node_modules/.bin/electron . --mcp` |
| macOS packaged | `./PhotoStudio.app/Contents/MacOS/PhotoStudio --mcp` |

`--mcp` 会打开一个 **隐藏的 BrowserWindow**（不弹窗口、不上任务栏），加载同一套 renderer / 引擎；启动后清空工作区（0 个文档），等外部 Agent 调 `photo_open_image`。stdin 关闭时进程正常退出（exit 0）。**不需要安装 Node**：Electron 运行时、`@openai/agents` 等都已经在包内。

## 豆包接入（简述）

豆包桌面版 → **工作模式 → 本地电脑** → 连接器入口（常见叫法“技能 · 连接器 · 伙伴”/“连接器管理”）→ 手动添加连接器 → **本地命令 / stdio**：

| 字段 | 值 |
| --- | --- |
| 名称 | PhotoStudio |
| 命令 | `C:\...\PhotoStudio-win-x64\PhotoStudio.exe`（绝对路径） |
| 参数 | `--mcp` |
| 环境变量 | 留空 |

不同豆包版本的菜单名/入口可能不同；若入口只接受远程 URL、没有本地命令/stdio，则这个版本不支持本地 MCP。完整说明与示例见 [DOUBAO_MCP_GUIDE.md](<DOUBAO_MCP_GUIDE.md>)。参考：<https://open.czur.com/ai/mcp/doubao> · <https://docs.volcengine.com/docs/zh/agent-toolkit/installation-and-configuration.md>。

## 架构（请求路径）

1. `main.js` 解析 `--mcp` → 创建隐藏窗口（`show:false`、`skipTaskbar:true`），仍是原来的 `index.html` + `js/app.js` + `js/engine.js`。
2. `mcp-server.js` 监听 stdin：**newline-delimited JSON-RPC 2.0**。stdout 只写 JSON-RPC 响应；诊断写 stderr。
3. `initialize` → 回 `protocolVersion`（回显客户端请求）、`capabilities:{tools:{}}`、`serverInfo:{name:'photostudio',version:'1.0.0'}`、`instructions`（中文工作流说明）。
4. `tools/list` → 从 renderer 的 `window.PhotoStudioMcp.listTools()` 取 22 个 MCP 工具（JSON Schema）。
5. `tools/call` → `window.PhotoStudioMcp.call(name,args)` 在 renderer 中调用原来的 `AI_TOOL_HANDLERS`（同一套像素引擎/历史）；工具调用按队列串行执行。
6. 文件路径操作在 main：`photo_open_image` 读文件为 data URL → renderer `mcpOpenImage`；`photo_replace_*_with_image` 把 `image_path` 读成 data URL → 临时 attachment → 调 `replace_red_boxes_with_image` / `replace_region_with_image`；`photo_export_image` 从 renderer 取合成 data URL → main 写文件。
7. 每次工具调用返回 MCP 结果：`{content:[{type:'text', text:JSON.stringify(result)}], isError:boolean}`。`photo_get_preview` 额外返回 `{type:'image', data:base64, mimeType:'image/jpeg'}`，并把预览写到 `%TEMP%/photostudio-mcp-preview-<pid>.jpg`（文本里有 `preview_path`）。
8. stdin 结束 → 等队列收尾 → `app.quit()`。

没有 HTTP/SSE 监听端口；没有外部网络请求；没有内置 LLM 调用。

## 协议细节

- 消息：每行一个 JSON-RPC 2.0 对象（`jsonrpc`、`id`、`method`、`params`）。
- 支持：`initialize`、`notifications/initialized`（忽略）、`ping`、`tools/list`、`tools/call`；`resources/list` 与 `prompts/list` 返回空列表；`logging/setLevel` 回空对象。
- `tools/list` 返回 `{tools:[{name,title,description,inputSchema}]}`。
- `tools/call` 返回 `{content:[...],isError}`；错误也返回 JSON 文本并置 `isError:true`（不会 crash）。
- 请求按顺序串行；同一时刻一个文档窗口。
- 示例：见 `tests/e2e_mcp.mjs` 的原始 JSON-RPC 客户端。

## 22 个工具

| 工具 | 说明 |
| --- | --- |
| `photo_open_image` | 打开本地图片（PNG/JPG/JPEG/WebP/GIF/BMP）或 `.pstudio`；`path` 绝对路径；同路径已打开则切回它 |
| `photo_list_documents` | 列出打开文档（id、name、尺寸、层数、file_path、active） |
| `photo_select_document` | 用 `document_id` 切换当前文档 |
| `photo_get_document_state` | document_id、file_path、尺寸、zoom、layers、selection、history、history_index |
| `photo_get_preview` | 当前效果 JPEG（≤900 边）作为 MCP image content + preview_path |
| `photo_export_image` | 导出 PNG/JPG 到绝对路径（默认按扩展名/PNG；返回 path、bytes、width、height） |
| `photo_undo` / `photo_redo` | 一步撤销 / 重做 |
| `photo_apply_adjustment` | brightness-contrast / hue-saturation / invert / desaturate / blur / sharpen |
| `photo_set_layer_properties` | name / opacity / visible / blend_mode（含中文混合模式名） |
| `photo_select_layer` / `photo_add_layer` / `photo_duplicate_layer` / `photo_delete_layer` | 图层操作 |
| `photo_add_text` / `photo_add_shape` / `photo_move_layer` | 文字 / 形状 / 移动 |
| `photo_crop_document` / `photo_set_selection` | 裁剪 / 选区（矩形、椭圆、全选、反选、none） |
| `photo_find_red_boxes` | 只读：红色连通域检测，返回 outer / border / inner / background / border_color（按 x 排序） |
| `photo_replace_red_boxes_with_image` | 红框换图：`image_path` 绝对路径；`fit` cover/contain/stretch；`indexes`、`remove_boxes`（默认 true）、`radius`、`name` |
| `photo_replace_region_with_image` | 通用矩形换图：`image_path`、`x`、`y`、`width`、`height`、`fit`… |

所有内部坐标是文档像素，左上角 (0,0)。原 AI 工具里的 `attachment_id` 在 MCP 替换工具中换成了 **`image_path`**（外部 Agent 直接传本地图片路径即可）。

## 文件路径与安全

- `path` / `image_path` 用绝对路径（支持 `~` 展开与引号包裹）；相对路径按进程 cwd 解析。
- 图片读取上限 100 MB；`photo_open_image` 不接受非图片/项目文件。
- 导出/预览路径由调用方给出；建议导出到**新文件**，不要覆盖原图。
- MCP 模式只做本地编辑，**不访问网络**；能读写调用方给的路径，等同于本机用户权限，请只处理可信文件。
- 没有 `delete file`、执行命令、任意文件读之类的工具（只有图片/项目读、导出写、预览临时文件写）。

## 验证

```bash
# dev Electron (macOS)
node tests/e2e_mcp.mjs

# packaged app
PHOTOSTUDIO_MCP_EXE="$PWD/PhotoStudio.app/Contents/MacOS/PhotoStudio" \
PHOTOSTUDIO_MCP_RESULT="$PWD/tests/out/mcp-results-packaged.json" \
node tests/e2e_mcp.mjs
```

结果：**18 / 18**（dev 与 packaged 都过）— `tests/out/mcp-results.json`、`tests/out/mcp-results-packaged.json`。

覆盖：initialize 握手/instructions、22 工具与 schema、空工作区、`photo_open_image`（1333×604 合成样例看板）、`photo_get_document_state`（含 history）、`photo_get_preview`（MCP image content + preview_path）、`photo_find_red_boxes`（2 个红框，69×69/41×41）、`photo_replace_red_boxes_with_image`（image_path → replaced 2）、预览前后变化、`photo_export_image`（PNG 1333×604）、`photo_undo`/`photo_redo`、`photo_apply_adjustment`（黑白）、多文档 open/list/select、缺失文件与未知工具错误、stdout 只有 JSON-RPC、stdin 关闭后 exit 0。

产物：[review/mcp_preview_after.jpg](<review/mcp_preview_after.jpg>)、[review/mcp_export_after.png](<review/mcp_export_after.png>)、[review/mcp_preview_before.jpg](<review/mcp_preview_before.jpg>)。

## Windows 构建

- 运行时：Electron 45.8.2 **win32-x64**（`electron-v45.8.2-win32-x64.zip`，sha256 `995589…3b3`）。
- 包内容：`PhotoStudio-win-x64/PhotoStudio.exe`（PE32+ x64；用 resedit-cli 替换图标 + FileDescription/ProductName/版本 1.0.0.0）、`resources/app/`（main / ai-harness / mcp-server / preload / html / css / js / assets / node_modules）、`README-Windows.md/.txt`、`mcp-config.example.json`。
- 大小：177 MB zip；解压后约 467 MB。
- 未做代码签名（与 macOS 的 ad-hoc 一样）；Windows 首次打开可能需要 SmartScreen “更多信息 → 仍要运行”。
- **未在 Windows 实机运行过**：这台机器是 macOS，没有 Windows 环境。源码只使用了跨平台 API（`process.platform` 分支、path、Electron menu roles）；Windows 包在 macOS 上做过 zip 完整性/内容哈希检查。第一次给朋友用时如果报错，请把截图或 stderr 发回来。

## 限制

- 仅 stdio MCP（没有 Streamable HTTP / SSE 监听）。
- 一次只跑一个 MCP 进程（一个窗口、一个工作区）；多个连接器会话请各自启动。
- `photo_get_preview` 是缩略图（≤900px JPEG）；导出才是全分辨率。
- 没有新建空白文档、关闭文档、保存 .pstudio 的 MCP 工具（可用 open_image / export_image 完成主流程）。
- Windows 构建是交叉编译产物，未实机验证。
