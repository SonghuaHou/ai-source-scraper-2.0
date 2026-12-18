# Quick Start

This guide covers build **2.1.0** of the **AI Source Scraper 2.0** project line. The tool captures the displayed answer, citations and source metadata on Claude, Gemini, ChatGPT, DeepSeek, Doubao, Qianwen, Yuanbao and Z.ai. It exports CSV, JSON and a plain-text verification report.

This is an independent fork based on upstream v1.7.0. Fork versions are separate from upstream releases. See the [README](../README.md) for details and credits.

## 1. Install the extension

Download the extension package from the [latest release](https://github.com/SonghuaHou/ai-source-scraper-2.0/releases/latest) and unzip it. Keep the whole `extension/` folder intact, including `storage-bridge.js`.

In Chrome, Edge or Brave:

1. Open `chrome://extensions`.
2. Switch on **Developer mode**.
3. Click **Load unpacked** and select the unzipped `extension/` folder.

In Firefox, open `about:debugging` → **This Firefox** → **Load Temporary Add-on** and select `manifest.json`.

The floating panel appears bottom-right on every supported host. A Tampermonkey userscript and console builds are included as alternatives, but the unpacked extension is the recommended route.

## 2. Prepare the page

Open a response that searched the web, then open the platform's source panel.

| Platform | What to open |
|---|---|
| Claude / Gemini / ChatGPT | **Sources** panel |
| DeepSeek | **Search Results** panel; the search toggle must have been on |
| Doubao | Click the **搜索 N 个关键词，参考 M 篇资料** line |
| Qianwen | Click **N篇来源** to open **参考来源** |
| Yuanbao | Click the source button labelled **源** to open **引用来源** |
| Z.ai | Use the **来源** panel shown beside the answer |

`chat.z.ai` and `zchat.z.ai` are the same platform. The panel does not need to be scrolled by hand; the scan scrolls it. All platforms require a logged-in session.

## 3. Set run metadata

In the floating panel, set:

1. **Capture mode**: `Longitudinal` or `Comparative`
2. **Label**: `{topic}_{prompt_id}_{thread_state}`, for example `medium_m1_warm`
3. **Prompt ID**: `p0` or `m1`; filled from the label if left empty
4. **Framing**: `Underspecified`, `Program`, `Anti-program`, `Ambiguous`, or **Custom…**
5. **Prompt**: `Isolated`, `Initial` or `Follow-up`
6. **Search**: `AI search` or `Agentic AI search`
7. **Note**: optional fieldwork observation

Platform, run number, capture time and page URL are recorded automatically.

Choose **Framing > Custom…** to type your own value. In the extension it is saved in `chrome.storage.local` and appears on all supported platforms. In the userscript it is saved in Tampermonkey or Violentmonkey script storage. Console builds keep a per-site `localStorage` fallback. Custom values are written to `prompt_framing` as plain strings.

## 4. Scan

Click **Scan response & sources**. The scanner:

- reads the last assistant answer as displayed;
- scrolls the source panel and harvests every rendered card;
- reads citation markers and maps them to sources;
- appends one run to the session with an extraction status.

Let the scan finish before starting the next prompt.

| Status | Meaning |
|---|---|
| `ok` | Sources were captured |
| `no_visible_sources` | Search evidence was found, but no source was rendered; open or reload the panel and rescan |
| `search_unavailable` | No search evidence and no sources; record this as a condition |
| `extraction_failed` | No assistant answer found, or the scan errored |

## 5. Verify

Click **Verify**. The overlay shows the raw answer on the left and every extracted source on the right. It reports:

- markers found in the answer and any unresolved ones;
- panel-only sources that were never cited;
- rows whose URL was inferred from a displayed domain.

**Download report (.txt)** saves the comparison for an appendix or lab notebook. The same report is available from the console as `aiSourceScraper.report()`.

## 6. Export

Use **CSV** or **JSON** in the panel. Both export the whole session.

- **CSV** has one row per source, with run metadata repeated. Runs with zero sources still keep one row so the status survives.
- **JSON** has `{ run, response, sources }` per run, including full answer text and citation markers.

The session buffer and run counter are persisted until you click **clear**, so a reload does not lose the round.

## Capture labels

Use `{topic}_{prompt_id}_{thread_state}`.

Examples: `medium_p0_cold`, `medium_p0_warm`, `dataviz_m1_cold`.

| Prompt condition | `thread_state` |
|---|---|
| Isolated | `cold` |
| Initial | `cold` |
| Follow-up | `warm` |

A leading platform token or eight-digit date token is ignored during parsing because platform and date are captured automatically.

## Console workflow

The buffered console build is paste-once and scans repeatedly:

```js
grab('medium_p0_cold')

grab({
  session_label: 'medium_m1_warm',
  prompt_id: 'm1',
  prompt_framing: 'program',
  capture_mode: 'comparative',
  prompt_condition: 'follow_up',
  search_condition: 'agentic_ai_search'
})

grab.csv()
grab.json()
grab.reportFile()
grab.status()
grab.clear()
```

The one-shot console build scans once and downloads CSV, JSON and the verification report immediately.

## Troubleshooting

- **0 sources.** The panel is closed or still rendering. Open it, wait, then rescan.
- **`no_visible_sources`.** A search trace was visible but the source list had not rendered. Reopen or scroll the panel.
- **Unresolved markers.** A marker had no matching source card. Check the raw answer manually.
- **Inferred URL.** The card showed only a domain. Verify the URL.
- **Download blocked.** A strict CSP may block Blob downloads. CSV is copied to the clipboard, and the text remains available through the console API.
- **Interface changed.** Update the platform entry in `src/core.js` (`PLATFORMS`), rebuild and add a fixture.
