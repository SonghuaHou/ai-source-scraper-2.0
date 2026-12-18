English | [简体中文](README.zh-CN.md)

# AI Source Scraper 2.0

Current build: **2.1.0**. This is an independent fork of Janna Joceli Omena's *AI Source Scraper* v1.7.0. It captures the full AI answer, visible citations and source metadata from eight chat platforms, then exports a unified research dataset with CSV, JSON and a plain-text verification report.

Each scan creates one **run**. A run contains platform, time, prompt metadata, the verbatim answer, citation order, source cards and an explicit extraction status. Runs can be merged across platforms without column surgery.

See [Research Design & Codebook](docs/RESEARCH-DESIGN.md) and [Quick Start](docs/QUICKSTART.md).

## About this repository

This project uses its own version sequence. It starts at 2.0.0 and is currently at 2.1.0. It is based on upstream v1.7.0, not upstream v1.8. The two version lines are independent and their version numbers are not comparable.

The fork is maintained by **Songhua Hou ([@SonghuaHou](https://github.com/SonghuaHou))**. It is not released or endorsed by the original author. The upstream MIT license and author credit are retained in `LICENSE`.

Repository: https://github.com/SonghuaHou/ai-source-scraper-2.0

## What this version does

- **Eight platforms through one engine.** `src/core.js` holds the platform registry and extraction logic. The panel, userscript and console builds are thin adapters around the same engine.
- **Unified v2 schema.** Every platform writes the same run fields and source fields. `source_origin`, `citation_order`, `marker_labels` and `panel_rank` preserve the distinction between sources cited in the answer and sources merely shown in the panel.
- **Full answer capture.** The displayed answer text and sanitised HTML are stored per run, with character count and citation markers.
- **Platform-aware source harvesting.** Each platform declares its answer root, source panel, source-card format and citation-marker format. Generic anchor and text fallbacks remain as safety nets.
- **Extraction statuses.** `ok`, `no_visible_sources`, `search_unavailable` and `extraction_failed` are written to every run, so zero-source runs are not lost.
- **Manual verification.** A side-by-side overlay shows the raw answer next to extracted sources, plus unresolved markers, panel-only sources and inferred URLs. A `.txt` report can be downloaded from the overlay.
- **Custom framing shared across platforms.** Type a custom value once in **Framing > Custom…**. The unpacked extension stores it in `chrome.storage.local` through an isolated-world bridge; the userscript uses Tampermonkey or Violentmonkey script storage; console builds use a per-site `localStorage` fallback.
- **Rebuildable distribution.** Edit `src/`, run `npm run build`, then `node build-extension.js`. Generated files are reproducible and tested with `npm test`.

## Supported platforms

| Platform | `platform` value | Hosts | Panel / citation style |
|---|---|---|---|
| Claude | `claude` | `claude.ai` | Sources panel, inline citation controls |
| Gemini | `gemini` | `gemini.google.com` | Sources panel, source footnotes |
| ChatGPT | `chatgpt` | `chatgpt.com`, `chat.openai.com` | Sources panel, inline citations |
| DeepSeek | `deepseek` | `chat.deepseek.com` | Search Results panel, `.ds-markdown-cite` marks |
| Doubao | `doubao` | `www.doubao.com`, `doubao.com` | Search reference block, inline source chips with URLs |
| Qianwen | `qianwen` | `www.qianwen.com`, `qianwen.com` | `参考来源` side panel, JSON-backed cards and source badges |
| Yuanbao | `yuanbao` | `yuanbao.tencent.com` | `引用来源` panel, `data-url` cards and grouped numeric markers |
| Z.ai | `zai` | `chat.z.ai`, `zchat.z.ai` | Inline answer links and `来源` side panel |

`chat.z.ai` and `zchat.z.ai` are one platform entry. The Z.ai adapter was verified with **GLM-5.3-Flash**.

All platforms require a logged-in session. The source panel must be open for panel-only sources to be captured.

## Install — unpacked browser extension (recommended)

1. Download the extension package from the [latest release](https://github.com/SonghuaHou/ai-source-scraper-2.0/releases/latest) and unzip it.
2. Keep the whole `extension/` folder intact. It contains `manifest.json`, `content.js`, `storage-bridge.js` and the icons. `storage-bridge.js` is required for shared custom framing values.
3. In Chrome, Edge or Brave, open `chrome://extensions`, switch on **Developer mode**, click **Load unpacked** and select the unzipped `extension/` folder.
4. In Firefox, open `about:debugging` → **This Firefox** → **Load Temporary Add-on** and select `manifest.json`.

The floating panel appears bottom-right on every supported host. An unpacked extension remains installed until it is removed or the browser profile is reset; after a browser restart, reload it from the extensions page if needed.

## Alternative install methods

### Tampermonkey userscript

`ai-source-scraper.user.js` is generated from the same engine. In Tampermonkey or Violentmonkey, create a new script, paste the file and save it. It requests `GM_getValue` and `GM_setValue` so custom framing values are shared across all supported sites. This is a fallback for setups where an unpacked extension is not available.

### Console builds

Paste a console build into DevTools (F12 → Console, or Option+Cmd+J on macOS). Chrome may ask you to type `allow pasting` once.

`ai-source-scraper-console-buffered.js` is paste-once. It appends a run for every scan and keeps the session in `localStorage`.

```js
aiSourceScraper('medium_p0_warm')          // session_label only

aiSourceScraper.scan({                     // full metadata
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

`ai-source-scraper-console.js` is one-shot. It scans once, then downloads CSV, JSON and the verification report for that run.

## Workflow

1. Open a response that searched the web on a supported platform.
2. Open that platform's source panel. On Doubao, click the search-summary line; on Qianwen, click **N篇来源**; on Yuanbao, click **源**; on Z.ai, use the **来源** panel beside the answer.
3. Set the run metadata in the floating panel: capture mode, label, prompt ID, framing, prompt condition, search condition and optional note.
4. Click **Scan response & sources**. The scanner scrolls lazy panels and harvests sources on each tick. Let it finish.
5. Click **Verify** to inspect the raw answer against extracted rows, then export **CSV** and **JSON**.

Custom framing values are entered through **Framing > Custom…**. Values are written to `prompt_framing` as plain strings and de-duplicated case-insensitively. Define custom values in your codebook before comparing captures.

## Data model

### Run fields

| Field | Meaning |
|---|---|
| `run_id`, `run_index` | Unique capture ID and 1-based session counter |
| `capture_timestamp`, `capture_date`, `capture_time_local` | UTC ISO time, local date and local time with offset |
| `platform`, `platform_label` | One of the eight platform IDs above |
| `page_url`, `page_title` | The conversation page |
| `session_label`, `topic`, `prompt_id`, `thread_state` | Researcher label and parsed parts |
| `capture_mode` | `longitudinal` or `comparative` |
| `prompt_condition` | `isolated`, `initial` or `follow_up` |
| `search_condition` | `ai_search` or `agentic_ai_search` |
| `prompt_framing` | Preset or custom string |
| `extraction_status`, `extraction_detail` | Capture outcome and explanation |
| `answer_captured`, `answer_chars`, `answer_selector` | Answer presence, length and the selector that found it |
| `sources_count`, `answer_citation_count` | All sources vs cited sources |
| `markers_in_answer`, `markers_unresolved` | Marker counts for audit |
| `search_evidence` | Search trace such as `Read 6 web pages` or `已搜索1次资料` |
| `note`, `user_agent` | Fieldwork note and build/browser context |

### Source fields

| Field | Meaning |
|---|---|
| `rank` | Export order: cited sources first, then panel-only sources |
| `panel_rank` | Position in the visible panel |
| `citation_order` | Order of first citation in the answer, blank if never cited |
| `cited_in_answer` | `1` or `0` |
| `marker_labels` | Marker labels that pointed at this source |
| `source_origin` | `answer`, `panel` or `answer+panel` |
| `extraction_method` | `anchor`, `citation_mark`, `data_attr` or `text_fallback` |
| `url`, `clean_url`, `url_is_inferred` | Displayed URL, cleaned URL and inference flag |
| `hostname`, `domain` | Host and registrable domain |
| `title`, `description`, `favicon` | Card metadata |

`source_origin` carries the main analytic distinction: what the answer cited versus what the interface made visible.

### Extraction status

| Status | Meaning |
|---|---|
| `ok` | At least one citation or panel card was extracted |
| `no_visible_sources` | Search evidence was found, but no source was rendered |
| `search_unavailable` | No search evidence and no sources |
| `extraction_failed` | No assistant answer found, or the scan threw an error |

Every run keeps at least one CSV row, so zero-source conditions remain visible.

## Verification and export

Click **Verify** in the floating panel. The overlay shows the raw answer on the left and extracted sources on the right, with citation order, marker labels, extraction method, panel position and snippet. The check line reports unresolved markers, panel-only sources and inferred URLs. **Download report (.txt)** saves the same comparison for an appendix or lab notebook.

**CSV** is flat, one row per source, with run metadata repeated. **JSON** is structured:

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

Blob downloads are used when allowed. Under a strict CSP, CSV is copied to the clipboard and the text remains available from the console API.

## Console API

`window.aiSourceScraper` has aliases `grab` and `ass`.

| Call | Meaning |
|---|---|
| `.scan(labelOrMeta, note?)` | Scan and append a run |
| `.status()` | Buffer summary and status counts |
| `.csv()` / `.json()` | Download and return the merged session |
| `.report(i?)` / `.reportFile(i?)` | Verification report as text or download |
| `.runs()` / `.buffer` | Structured runs / flat rows |
| `.last` | Last run |
| `.clear()` | Clear buffer and reset run counter |

## Repository layout

- `src/core.js` — shared engine: platform registry, extraction, citations, statuses and serializers.
- `src/panel.js` — floating panel and manual-verification overlay.
- `src/console-buffered.js`, `src/console-oneshot.js` — console adapters.
- `src/extension-bridge.js` — isolated-world source for shared framing storage.
- `build.js` — builds userscript and console files from `src/`.
- `build-extension.js` — packages the userscript body into `extension/`.
- `tests/core.test.js` — jsdom fixtures for all eight platforms and export/status branches.
- `extension/` — generated unpacked extension: `manifest.json`, `content.js`, `storage-bridge.js` and icons.
- `ai-source-scraper.user.js`, `ai-source-scraper-console-buffered.js`, `ai-source-scraper-console.js` — generated builds.
- `docs/` — Quick Start and Research Design.

Development commands:

```bash
npm install
npm run build
node build-extension.js
npm test
```

## Platform adapters

A platform is one entry in `PLATFORMS`. It can declare:

- `hosts` and `messages`;
- `answers` and `answerExclude`;
- `marks` and `markAttrs` for citation markers;
- `panels` and `panelLinks` for source panels;
- `dataSources` for cards that expose URLs in attributes or JSON;
- `evidence` patterns and `internalHosts`.

The registry gives a fast path, while repeating-link, scroll-container and text fallbacks keep the tool usable after minor interface changes. Add the new host to `@match` in `build.js`, rebuild the extension and add a jsdom fixture before treating a platform as supported.

## Limitations

- The tool reads the rendered DOM. The source panel must be open and rendered.
- Auto-scroll handles lazy lists, but a virtualised card that never renders cannot be captured.
- Text fallback infers URLs from displayed domains and flags those rows.
- Strict CSP may block Blob downloads; clipboard fallback is provided.
- The tool captures the displayed source layer, not the model's internal query fan-out.
- Interfaces change often. If extraction breaks, update the platform entry and add a fixture.

## Citation

**Original software:** Omena, J. J. (2026). *AI Source Scraper* [Computer software]. Zenodo. https://doi.org/10.5281/zenodo.20945556 — upstream source: https://github.com/jannajoceli/ai-source-scraper

**Independent fork (build 2.1.0):** Hou, S. (2026). *AI Source Scraper 2.0* [Computer software]. https://github.com/SonghuaHou/ai-source-scraper-2.0 — based on Omena's *AI Source Scraper* v1.7.0; this fork keeps its own version sequence, separate from the upstream line.
