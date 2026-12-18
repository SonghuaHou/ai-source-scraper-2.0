# Changelog

All notable changes to the AI Source Scraper are documented here.

> **About this changelog — AI Source Scraper 2.0:** This repository is an independent fork with its own version sequence, starting at **2.0.0** and currently at **2.1.0**. Entries in this 2.x line describe all changes made here by **Songhua Hou ([@SonghuaHou](https://github.com/SonghuaHou))** on top of the original open-source *AI Source Scraper* by **Janna Joceli Omena** ([upstream](https://github.com/jannajoceli/ai-source-scraper)), using the upstream **v1.7.0** release as the baseline. This line does **not** correspond to upstream releases; upstream **v1.8** is a separate line with different features. Earlier entries (v1.2.0, v1.1.0) are inherited from the upstream project; the original MIT license and author credit are preserved in `LICENSE`.

## 2.1.0 — 2026-12 (independent fork)

### Added
- **Four more platforms**: Doubao (`doubao.com`), Qianwen (`qianwen.com`), Yuanbao (`yuanbao.tencent.com`) and Z.ai (`chat.z.ai` / `zchat.z.ai`) are now supported alongside Claude, Gemini, ChatGPT and DeepSeek. The two Z.ai regional domains share one platform entry.
- **Platform-aware source harvesting**: Doubao reference anchors and inline citation chips, Qianwen's JSON-backed source cards and source badges, Yuanbao's `data-url` source cards and grouped citation markers, and Z.ai's inline links plus source panel are all read into the same v2 run/source schema.
- **Platform-aware panel scrolling** for lazy-loaded source lists, while keeping the generic anchor and text fallbacks as safety nets.

### Changed
- Version bumped to **2.1.0** across the engine, generated builds, extension metadata and package files.
- The project directory, package identity and documentation links now use **AI Source Scraper 2.0** / `ai-source-scraper-2.0`. The code build remains 2.1.0.
- README, Quick Start, Research Design, the changelog and the privacy policy now describe eight supported platforms and the current architecture. The README banner image, the old Word guides and the v1.4.1 how-to file were removed.

## 2.0.0 — 2026-11 to 2026-12 (first build of the independent fork line)

This is the first build of this version line. It collects all changes made on top of upstream v1.7.0, from the original data-model work through to the final fork identity and distribution changes.

### Data model and extraction
- **DeepSeek support** (`chat.deepseek.com`): answers from `.ds-markdown` (thinking panel excluded), citations from `.ds-markdown-cite` marks, source metadata from the Search Results panel, and search evidence in English and Chinese. Marker numbers resolve to the Nth panel card when a mark carries no URL.
- **Unified cross-platform schema (v2)**: the same run and source fields on Claude, Gemini, ChatGPT and DeepSeek, so exports merge without column surgery.
- **Full response capture**: verbatim answer text plus sanitised HTML, stored per run (`response.text`, `response.html`, `char_count`).
- **Citation order and marker mapping**: `citation_order`, `cited_in_answer`, `marker_labels`, `source_origin` (`answer` / `panel` / `answer+panel`).
- **Run identification**: `run_id`, `run_index` (persisted session counter), `prompt_id`, `prompt_framing`, `capture_mode`, `prompt_condition`, `search_condition`, `capture_timestamp` / `capture_date` / `capture_time_local`, `search_evidence`, `user_agent`.
- **Extraction status**: `ok` / `no_visible_sources` / `search_unavailable` / `extraction_failed`, with `extraction_detail`; zero-source runs keep a row in CSV.
- **Text fallback** for source panels whose cards are not anchors — URLs inferred from displayed domains and flagged (`text_fallback`, `url_is_inferred`).
- **Manual verification**: side-by-side raw-answer / extracted-source overlay, and a plain-text verification report (`toReport`, `.reportFile()`).

### Prompt framing
- **Custom framing values, shared across all supported platforms**: the Framing dropdown offers **Custom…**, which reveals a text input. A value typed there is saved once and appears on every supported platform. The unpacked extension stores it in `chrome.storage.local` through a new isolated-world bridge (`storage-bridge.js`); the userscript uses `GM_getValue` / `GM_setValue`; console builds keep a per-site `localStorage` fallback. Values are written to `prompt_framing` as plain strings, with case-insensitive de-duplication; no schema change.

### Interface, export and distribution
- Panel fields now match the research codebook directly (capture mode, label, prompt ID, framing, prompt condition, search condition, note), with status badges per run.
- CSV header is fixed and ordered; JSON is a `runs` envelope (`schema`, `generator`, `exported_at`, `run_count`) instead of a bare array.
- Console API: `.scan()` accepts a label or a metadata object; `.report()` and `.reportFile()` added; `.runs` / `.rows` split structured vs flat output.
- **Own version sequence starting at 2.0.0**, separate from the upstream line. Upstream v1.8 is a different build with different features; the two version numbers are not comparable.
- **Recommended install is the unpacked browser extension**: download the extension package from the latest release and load it as an unpacked extension in Chrome/Edge (or as a temporary add-on in Firefox). The Tampermonkey/Violentmonkey userscript is kept as a fallback, not the recommended route.
- README, Quick Start, privacy policy and citations now describe an independent fork based on upstream v1.7.0.
- **Build + tests**: `src/core.js` is the single engine; `npm run build` assembles the userscript and both console builds; `npm test` runs jsdom fixtures covering DeepSeek, ChatGPT, all status branches, citations, text fallback and exports.

### Notes
- Legacy `session_label`, `note`, `rank`, `url`, `clean_url`, `hostname`, `domain`, `title`, `description`, `favicon`, `source_type` equivalents are preserved (`source_origin` now carries the panel/inline distinction).
- The current workflow is documented in `README.md` and `docs/QUICKSTART.md`.

## v1.2.0 — 2026-07 (upstream history)

### Added
- **Buffered console build** (`ai-source-scraper-console-buffered.js`): paste once, scan
  repeatedly, download one merged CSV/JSON per thread. Supports run → pause → run → pause
  across a multi-prompt conversation, for longitudinal capture within a single thread.
- **Reload-safe buffer**: the buffer persists to `localStorage` after every scan and
  rehydrates on load, so an accidental tab reload no longer loses a round.
- **`file_id`** column — the label passed to each scan; the join key linking every source
  back to its prompt, chat export, screenshot, and notes.
- **Auto-split columns** `topic`, `prompt_id`, `thread_state`, parsed from `file_id` by
  pattern (position-independent, so `medium_m1_warm` and `chatgpt_20260715_medium_m1_warm`
  parse identically). Plus `capture_date` and an optional `note` (2nd argument to `scan`).
- **Public API** on the buffered build: `aiSourceScraper.scan(file_id[, note])`, `.csv()`,
  `.json()`, `.clear()`, `.status()`, `.buffer` (aliases: `grab`, `ass`).

### Changed
- Standardised on the 1.x release line; dropped the ambiguous internal "v3" label from the
  console header.
- Console output schema now matches the extension/userscript, plus the additive
  longitudinal columns above.

### Notes
- The original one-shot console script (`ai-source-scraper-console.js`) is retained for
  quick single captures.
- Extension / userscript capture behaviour is unchanged. To emit the same longitudinal
  columns there, add the `parseId` split to `extension/content.js`.

## v1.1.0 (upstream history)
- Extension, userscript, and one-shot console version; panel vs. inline `source_type`;
  `clean_url` tracking-param stripping; per-scan `capture_id`; `session_label` field.
