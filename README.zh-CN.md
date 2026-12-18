[English](README.md) | 简体中文

# AI Source Scraper 2.0

当前构建版本 **2.1.0**。本项目是基于 Janna Joceli Omena 的 *AI Source Scraper* v1.7.0 的独立分支，可从八个聊天平台捕获完整的 AI 回答、可见引用和来源元数据，并以 CSV、JSON 和纯文本验证报告导出为统一的研究数据集。

每次扫描生成一个 **run**。一个 run 包含平台、时间、提示词元数据、逐字回答、引用顺序、来源卡片和明确的提取状态。跨平台的 run 可以直接合并，无需调整列结构。

参见[研究设计与代码本](docs/RESEARCH-DESIGN.md)和[快速上手](docs/QUICKSTART.md)。

## 关于本仓库

本项目使用独立的版本序列，从 2.0.0 开始，当前为 2.1.0。它基于上游 v1.7.0，而非上游 v1.8。两条版本线相互独立，版本号不可直接比较。

本分支由 **Songhua Hou ([@SonghuaHou](https://github.com/SonghuaHou))** 维护，并非由原作者发布或认可。上游的 MIT 许可证和作者署名保留在 `LICENSE` 中。

仓库地址 https://github.com/SonghuaHou/ai-source-scraper-2.0

## 本版本的功能

- **八个平台共用一套引擎。** `src/core.js` 保存平台注册表和提取逻辑。浮动面板、用户脚本和控制台构建都是围绕同一引擎的薄适配层。
- **统一的 v2 数据结构。** 每个平台写入相同的 run 字段和 source 字段。`source_origin`、`citation_order`、`marker_labels` 和 `panel_rank` 区分了回答中引用的来源与仅在面板中展示的来源。
- **完整捕获回答。** 显示的回答文本和经过清理的 HTML 按 run 存储，并附带字符数和引用标记。
- **按平台定制的来源提取。** 每个平台声明自己的回答根节点、来源面板、来源卡片格式和引用标记格式。通用链接和文本回退作为兜底方案保留。
- **提取状态。** `ok`、`no_visible_sources`、`search_unavailable` 和 `extraction_failed` 写入每个 run，因此零来源的 run 不会丢失。
- **人工验证。** 并排对照界面把原始回答与提取出的来源放在一起，并标出未解析的标记、仅面板来源和推断出的 URL。可从该界面下载 `.txt` 报告。
- **跨平台的自定义 framing。** 在 **Framing > Custom…** 中填写一次自定义值即可。未打包扩展通过隔离世界桥接把它存入 `chrome.storage.local`，用户脚本使用 Tampermonkey 或 Violentmonkey 脚本存储，控制台构建使用逐站点的 `localStorage` 回退。
- **可复现的构建与分发。** 修改 `src/` 后运行 `npm run build`，再运行 `node build-extension.js`。生成文件可复现，并通过 `npm test` 测试。

## 支持的平台

| 平台 | `platform` 值 | 域名 | 面板与引用样式 |
|---|---|---|---|
| Claude | `claude` | `claude.ai` | Sources 面板，行内引用控件 |
| Gemini | `gemini` | `gemini.google.com` | Sources 面板，来源脚注 |
| ChatGPT | `chatgpt` | `chatgpt.com`, `chat.openai.com` | Sources 面板，行内引用 |
| DeepSeek | `deepseek` | `chat.deepseek.com` | Search Results 面板，`.ds-markdown-cite` 标记 |
| 豆包 Doubao | `doubao` | `www.doubao.com`, `doubao.com` | 搜索参考区块，带 URL 的行内来源标签 |
| 千问 Qianwen | `qianwen` | `www.qianwen.com`, `qianwen.com` | `参考来源` 侧边面板，JSON 来源卡片与来源角标 |
| 元宝 Yuanbao | `yuanbao` | `yuanbao.tencent.com` | `引用来源` 面板，`data-url` 卡片与分组数字标记 |
| Z.ai | `zai` | `chat.z.ai`, `zchat.z.ai` | 回答内链接与 `来源` 侧边面板 |

`chat.z.ai` 和 `zchat.z.ai` 属于同一个平台条目。Z.ai 适配器使用 **GLM-5.3-Flash** 验证。

所有平台都需要登录状态。只有打开来源面板，才能捕获仅在面板中出现的来源。

## 安装 未打包浏览器扩展（推荐）

1. 从[最新版本发布页](https://github.com/SonghuaHou/ai-source-scraper-2.0/releases/latest)下载扩展包并解压。
2. 保持整个 `extension/` 文件夹完整，其中包含 `manifest.json`、`content.js`、`storage-bridge.js` 和图标。`storage-bridge.js` 是共享自定义 framing 值所必需的。
3. 在 Chrome、Edge 或 Brave 中打开 `chrome://extensions`，开启 **开发者模式**，点击 **加载已解压的扩展程序**，选择解压后的 `extension/` 文件夹。
4. 在 Firefox 中打开 `about:debugging` → **This Firefox** → **Load Temporary Add-on**，选择 `manifest.json`。

浮动面板会出现在每个支持站点的右下角。未打包扩展会一直保持安装状态，直到被移除或浏览器配置文件被重置。浏览器重启后如有需要，可从扩展页面重新加载。

## 其他安装方式

### Tampermonkey 用户脚本

`ai-source-scraper.user.js` 由同一引擎生成。在 Tampermonkey 或 Violentmonkey 中新建脚本，粘贴文件内容并保存。它申请 `GM_getValue` 和 `GM_setValue` 权限，以便自定义 framing 值在所有支持站点之间共享。此方式适用于无法使用未打包扩展的环境。

### 控制台构建

把控制台构建脚本粘贴到开发者工具控制台中（F12 → Console，或 macOS 上的 Option+Cmd+J）。Chrome 可能会要求先输入 `allow pasting`。

`ai-source-scraper-console-buffered.js` 只需粘贴一次。每次扫描都会追加一个 run，会话保存在 `localStorage` 中。

```js
aiSourceScraper('medium_p0_warm')          // 仅传入 session_label

aiSourceScraper.scan({                     // 完整元数据
  session_label: 'medium_m1_warm',
  prompt_id: 'm1',
  prompt_framing: 'program',
  capture_mode: 'comparative',
  prompt_condition: 'follow_up',
  search_condition: 'ai_search'
})

aiSourceScraper.csv()
aiSourceScraper.json()
aiSourceScraper.reportFile()
```

`ai-source-scraper-console.js` 为一次性构建。它只扫描一次，然后下载该 run 的 CSV、JSON 和验证报告。

## 工作流程

1. 在支持的平台上打开一次执行过联网搜索的回答。
2. 打开该平台的来源面板。在豆包上点击搜索摘要行，在千问上点击 **N篇来源**，在元宝上点击 **源**，在 Z.ai 上使用回答旁边的 **来源** 面板。
3. 在浮动面板中设置 run 元数据，包括捕获模式、标签、提示词 ID、framing、提示词条件、搜索条件和可选的备注。
4. 点击 **Scan response & sources**。扫描器会滚动懒加载面板并在每次滚动时提取来源。等待扫描完成。
5. 点击 **Verify** 对照原始回答与提取出的行，然后导出 **CSV** 和 **JSON**。

自定义 framing 值通过 **Framing > Custom…** 输入。值以纯字符串写入 `prompt_framing`，并按大小写不敏感的方式去重。在比较不同捕获之前，请先在代码本中定义自定义值。

## 数据结构

### Run 字段

| 字段 | 含义 |
|---|---|
| `run_id`, `run_index` | 唯一捕获 ID 与从 1 开始的会话计数器 |
| `capture_timestamp`, `capture_date`, `capture_time_local` | UTC ISO 时间、本地日期与带时差的本地时间 |
| `platform`, `platform_label` | 上述八个平台 ID 之一 |
| `page_url`, `page_title` | 对话页面 |
| `session_label`, `topic`, `prompt_id`, `thread_state` | 研究者标签及其解析出的部分 |
| `capture_mode` | `longitudinal` 或 `comparative` |
| `prompt_condition` | `isolated`、`initial` 或 `follow_up` |
| `search_condition` | `ai_search` 或 `agentic_ai_search` |
| `prompt_framing` | 预设值或自定义字符串 |
| `extraction_status`, `extraction_detail` | 捕获结果与原因说明 |
| `answer_captured`, `answer_chars`, `answer_selector` | 回答是否存在、长度及找到回答所用的选择器 |
| `sources_count`, `answer_citation_count` | 全部来源数与被引用的来源数 |
| `markers_in_answer`, `markers_unresolved` | 用于核查的标记数量 |
| `search_evidence` | 搜索痕迹，例如 `Read 6 web pages` 或 `已搜索1次资料` |
| `note`, `user_agent` | 田野笔记与构建、浏览器环境信息 |

### Source 字段

| 字段 | 含义 |
|---|---|
| `rank` | 导出顺序，被引用的来源在前，仅面板来源在后 |
| `panel_rank` | 在可见面板中的位置 |
| `citation_order` | 回答中首次引用的顺序，从未被引用则为空 |
| `cited_in_answer` | `1` 或 `0` |
| `marker_labels` | 指向该来源的标记标签 |
| `source_origin` | `answer`、`panel` 或 `answer+panel` |
| `extraction_method` | `anchor`、`citation_mark`、`data_attr` 或 `text_fallback` |
| `url`, `clean_url`, `url_is_inferred` | 显示的 URL、清理后的 URL 与推断标记 |
| `hostname`, `domain` | 主机与可注册域名 |
| `title`, `description`, `favicon` | 卡片元数据 |

`source_origin` 承载主要分析区分，即回答引用的来源与界面展示的来源之间的差异。

### 提取状态

| 状态 | 含义 |
|---|---|
| `ok` | 至少提取到一条引用或面板卡片 |
| `no_visible_sources` | 找到搜索痕迹，但没有渲染出来源 |
| `search_unavailable` | 既没有搜索痕迹，也没有来源 |
| `extraction_failed` | 没有找到助手回答，或扫描过程中出错 |

每个 run 至少保留一行 CSV 记录，因此零来源的情况仍然可见。

## 验证与导出

点击浮动面板中的 **Verify**。对照界面左侧显示原始回答，右侧显示提取出的来源，并附上引用顺序、标记标签、提取方法、面板位置和摘要。检查行会报告未解析的标记、仅面板来源和推断出的 URL。**Download report (.txt)** 会把同样的对照内容保存下来，便于放入附录或实验记录。

**CSV** 是扁平结构，每个来源一行，重复携带 run 元数据。**JSON** 是结构化数据：

```json
{
  "schema": "ai-source-scraper/v2",
  "generator": "AI Source Scraper 2.1.0",
  "exported_at": "2026-12-18T02:12:00.000Z",
  "run_count": 1,
  "runs": [{
    "run": { "run_id": "cap_…", "platform": "zai" },
    "response": { "text": "…", "html": "…", "citation_markers": [] },
    "sources": [{ "rank": 1, "url": "…", "source_origin": "answer" }]
  }]
}
```

在允许的情况下使用 Blob 下载。在严格的 CSP 下，CSV 会复制到剪贴板，文本仍可通过控制台 API 获取。

## 控制台 API

`window.aiSourceScraper` 的别名为 `grab` 和 `ass`。

| 调用 | 含义 |
|---|---|
| `.scan(labelOrMeta, note?)` | 扫描并追加一个 run |
| `.status()` | 缓冲区摘要与状态计数 |
| `.csv()` / `.json()` | 下载并返回合并后的会话 |
| `.report(i?)` / `.reportFile(i?)` | 验证报告，以文本形式返回或下载 |
| `.runs()` / `.buffer` | 结构化 run 列表 / 扁平行列表 |
| `.last` | 最近的 run |
| `.clear()` | 清空缓冲区并重置 run 计数器 |

## 仓库结构

- `src/core.js` — 共享引擎，包含平台注册表、提取、引用、状态和序列化。
- `src/panel.js` — 浮动面板与人工验证对照界面。
- `src/console-buffered.js`、`src/console-oneshot.js` — 控制台适配层。
- `src/extension-bridge.js` — 用于共享 framing 存储的隔离世界桥接源文件。
- `build.js` — 从 `src/` 构建用户脚本和控制台文件。
- `build-extension.js` — 把用户脚本主体打包进 `extension/`。
- `tests/core.test.js` — 覆盖八个平台以及导出、状态分支的 jsdom 测试样本。
- `extension/` — 生成的未打包扩展，包含 `manifest.json`、`content.js`、`storage-bridge.js` 和图标。
- `ai-source-scraper.user.js`、`ai-source-scraper-console-buffered.js`、`ai-source-scraper-console.js` — 生成的构建产物。
- `docs/` — 快速上手与研究设计。

开发命令：

```bash
npm install
npm run build
node build-extension.js
npm test
```

## 平台适配器

一个平台是 `PLATFORMS` 中的一个条目，可声明：

- `hosts` 和 `messages`
- `answers` 和 `answerExclude`
- 用于引用标记的 `marks` 和 `markAttrs`
- 用于来源面板的 `panels` 和 `panelLinks`
- 用于在属性或 JSON 中暴露 URL 的 `dataSources`
- `evidence` 模式与 `internalHosts`

注册表提供快速路径，而重复链接、滚动容器和文本回退让工具在界面小幅变化后仍可使用。新增平台时，先在 `build.js` 的 `@match` 中加入新域名，重建扩展并添加 jsdom 测试样本，之后才算正式支持该平台。

## 限制

- 工具读取的是渲染后的 DOM，来源面板必须处于打开且已渲染的状态。
- 自动滚动可处理懒加载列表，但从未渲染的虚拟化卡片无法捕获。
- 文本回退会根据显示的域名推断 URL，并对这些行做标记。
- 严格的 CSP 可能阻止 Blob 下载，工具提供剪贴板作为备用方式。
- 工具捕获的是展示出来的来源层，而不是模型内部的查询展开。
- 界面经常变化。如果提取失效，请更新平台条目并添加测试样本。

## 引用

**原始软件：** Omena, J. J. (2026). *AI Source Scraper* [Computer software]. Zenodo. https://doi.org/10.5281/zenodo.20945556 ，源码 https://github.com/jannajoceli/ai-source-scraper

**独立分支（构建版本 2.1.0）：** Hou, S. (2026). *AI Source Scraper 2.0* [Computer software]. https://github.com/SonghuaHou/ai-source-scraper-2.0 ，基于 Omena 的 *AI Source Scraper* v1.7.0，本分支保持独立版本序列，与上游版本线分离。
