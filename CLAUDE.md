# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A minimal Notes clone (Apple Notes / Google Keep style) built with plain HTML, CSS and JavaScript. Constraints: no frameworks, no build step, no server or database, all data in the browser. It is hosted on GitHub Pages, so keep all asset paths relative.

## Running

No build, lint or test tooling exists. Open `index.html` directly in a browser (or serve the folder with any static server, e.g. `python -m http.server`).

## Architecture

- `index.html` holds the static layout: a sidebar (`#list`, `#new-btn`) and an editor pane (`#form` with `#title`, `#body`, `#status`, `#delete-btn`, `#back-btn`). `#placeholder` shows when no note is open.
- `app.js` is a single IIFE with module-level state: `notes` (array) and `activeId`. It renders the list by rebuilding `#list` from scratch in `renderList()`, using `textContent` only (never `innerHTML`, since note text is user input).
- Persistence: the whole `notes` array is JSON-serialized to `localStorage` under the key `notes-app-v1`. Note shape: `{id, title, body, color, created, updated}`. `color` is `yellow|blue|red`; notes saved before it existed fall back to yellow via `colorOf()`, so no migration was needed. Colours are applied through `.c-yellow/.c-blue/.c-red` CSS classes that set `--c` and `--bg`. Changing the shape or key needs a migration for existing users' data.
- Autosave: typing triggers a debounced `save()` (400 ms). `flush()` forces a pending save and must be called before anything that switches or closes the active note (`open`, `close`, `create`, and on `beforeunload`/`pagehide`). `remove()` cancels the pending timer so a deleted note is not re-saved.
- Responsive behaviour is driven by the `.editing` class on `.app`. Below 700px the sidebar and editor are mutually exclusive and `#back-btn` appears. This is handled in CSS media queries, with JS only toggling the class.
