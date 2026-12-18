# Release 2.1.0 — preparation materials

Everything below is ready to copy into GitHub.

## 1. Git commit

**Subject**

```
Release 2.1.0: independent 2.0 line with eight platforms
```

**Body**

```
- Move the project to the independent AI Source Scraper 2.0 line; code build is 2.1.0.
- Add Doubao, Qianwen, Yuanbao and Z.ai (chat.z.ai / zchat.z.ai) adapters to the shared engine, with jsdom fixtures and tests.
- Replace the recommended install route with an unpacked browser extension; keep userscript and console builds as fallbacks.
- Add custom framing values stored once and shared across all supported platforms via chrome.storage.local, GM storage or localStorage.
- Capture full answers, citation mapping, extraction statuses and a manual verification view with a plain-text report.
- Consolidate the changelog into the 2.0 line and remove the retired casual/serious/clinical presets.
- Rewrite README, Quick Start, Research Design, changelog and privacy policy for the current architecture; remove the banner image and obsolete how-to files.
- Rebuild distributables and extension; npm test passes 21/21.
```

## 2. Repository short description

```
Independent fork of AI Source Scraper v1.7.0. Captures answers, citations and source metadata from eight AI chat platforms into one research dataset, with manual verification and shared custom framing.
```

## 3. Release fields

**Tag**

```
2.1.0
```

**Title**

```
AI Source Scraper 2.1.0 — eight platforms, one research dataset
```

**Asset to attach**

```
ai-source-scraper-extension-2.1.0.zip
```

**Release body**

```markdown
AI Source Scraper 2.1.0 is the current build of an independent fork based on Janna Joceli Omena's AI Source Scraper v1.7.0. This project keeps its own version sequence, starting at 2.0.0. It is not affiliated with or endorsed by the original author, and it is not the upstream v1.8 line.

## What this release adds

This build extends the scraper to eight platforms through one shared engine.

| Platform | Hosts |
|---|---|
| Claude | claude.ai |
| Gemini | gemini.google.com |
| ChatGPT | chatgpt.com, chat.openai.com |
| DeepSeek | chat.deepseek.com |
| Doubao | www.doubao.com, doubao.com |
| Qianwen | www.qianwen.com, qianwen.com |
| Yuanbao | yuanbao.tencent.com |
| Z.ai | chat.z.ai, zchat.z.ai |

`chat.z.ai` and `zchat.z.ai` are one platform entry. The Z.ai adapter was verified with GLM-5.3-Flash.

Doubao reference anchors and inline citation chips, Qianwen's JSON-backed cards and source badges, Yuanbao's `data-url` cards and grouped numeric markers, and Z.ai's inline links and source panel are all read into the same run/source schema. Panel scrolling is platform-aware, with generic anchor and text fallbacks retained as safety nets.

## What the 2.0 line provides

- **One engine for all platforms.** `src/core.js` holds the platform registry and extraction logic. The panel, userscript and console builds are thin adapters around it.
- **A unified data schema.** Every platform writes the same run and source fields. `source_origin`, `citation_order`, `marker_labels` and `panel_rank` separate sources cited in the answer from sources merely shown in the panel.
- **Full answer capture.** The displayed answer text and sanitised HTML are stored per run, with character count and citation markers.
- **Extraction statuses.** `ok`, `no_visible_sources`, `search_unavailable` and `extraction_failed` are written to every run, so zero-source conditions are not lost.
- **Manual verification.** A side-by-side overlay shows the raw answer next to extracted sources, with unresolved markers, panel-only sources and inferred URLs. A `.txt` report can be downloaded from the overlay.
- **Custom framing shared across platforms.** Type a value once in **Framing > Custom…**. The unpacked extension stores it in `chrome.storage.local` through an isolated-world bridge, the userscript uses Tampermonkey or Violentmonkey script storage, and console builds use a per-site `localStorage` fallback. The four presets are Underspecified, Program, Anti-program and Ambiguous.
- **Rebuildable distribution.** Edit `src/`, run `npm run build`, then `node build-extension.js`. Generated files are reproducible and covered by `npm test` (21/21 passing).

## Installation

Download `ai-source-scraper-extension-2.1.0.zip` from this release and unzip it. Keep the whole `extension/` folder intact, including `storage-bridge.js`, which is required for shared custom framing values.

In Chrome, Edge or Brave, open `chrome://extensions`, switch on **Developer mode**, click **Load unpacked** and select the unzipped `extension/` folder. In Firefox, open `about:debugging` → **This Firefox** → **Load Temporary Add-on** and select `manifest.json`.

Tampermonkey/Violentmonkey userscript and console builds are included in the source tree as alternatives, but the unpacked extension is the recommended route.

## Workflow

1. Open a response that searched the web on a supported platform, with its source panel open. On Doubao, click the search-summary line; on Qianwen, click **N篇来源**; on Yuanbao, click **源**; on Z.ai, use the **来源** panel beside the answer.
2. Set the run metadata in the floating panel: capture mode, label, prompt ID, framing, prompt condition, search condition and optional note.
3. Click **Scan response & sources** and let it finish.
4. Click **Verify** to inspect the raw answer against extracted rows, then export **CSV** and **JSON**.

All platforms require a logged-in session.

## Output

CSV is flat, one row per source, with run metadata repeated. JSON is a structured envelope with `schema`, `generator`, `exported_at`, `run_count` and `runs`. Each run contains the response text and HTML, source rows, and an extraction status. The verification overlay exports a plain-text report.

## Documentation

- README: https://github.com/SonghuaHou/ai-source-scraper-2.0
- Quick Start: https://github.com/SonghuaHou/ai-source-scraper-2.0/blob/main/docs/QUICKSTART.md
- Research Design & Codebook: https://github.com/SonghuaHou/ai-source-scraper-2.0/blob/main/docs/RESEARCH-DESIGN.md
- Changelog: https://github.com/SonghuaHou/ai-source-scraper-2.0/blob/main/CHANGELOG.md
- Privacy policy: https://github.com/SonghuaHou/ai-source-scraper-2.0/blob/main/privacy-policy

## Credits

Original software: Omena, J. J. (2026). *AI Source Scraper* [Computer software]. Zenodo. https://doi.org/10.5281/zenodo.20945556 — upstream source: https://github.com/jannajoceli/ai-source-scraper

Independent fork (build 2.1.0): Hou, S. (2026). *AI Source Scraper 2.0* [Computer software]. https://github.com/SonghuaHou/ai-source-scraper-2.0 — based on Omena's *AI Source Scraper* v1.7.0. The original MIT license and author credit are retained in `LICENSE`.
```
