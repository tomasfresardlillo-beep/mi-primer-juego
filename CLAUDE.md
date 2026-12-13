# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

A beginner's browser game written in plain HTML, CSS and JavaScript: no frameworks, no npm, no build step, no tests, no linter. The owner is learning "vibe coding", so keep solutions simple, readable and dependency-free unless they ask otherwise. The project is written in Spanish: write code comments, docs and UI text in Spanish to match.

The game is not designed yet. `game.js` is a placeholder, and `docs/ideas.md` holds the (still empty) design notes. Check there before assuming a genre or mechanics.

## Running

There is nothing to build or install. Open `index.html` in a browser (double-click it). To test a change, reload the page and check the browser console. `game.js` logs `"game.js cargado correctamente"` when it loads.

If assets are later loaded with `fetch` or as audio/image data that `file://` blocks, serve the folder with a static server instead, for example `python -m http.server`.

## Structure

- `index.html` loads `style.css` and then `game.js` through a plain `<script>` tag at the end of `<body>`, so the DOM is ready when the script runs. There are no ES modules. If you split the logic into more files, add each one as its own `<script>` tag in dependency order, or switch to `type="module"`, which needs a local server.
- `assets/img/` and `assets/sound/` hold the game's media. They contain only `.gitkeep` files for now.
- `docs/` is the owner's learning record. Keep it up to date when you make meaningful changes:
  - `bitacora.md`: a dated log of progress (`## YYYY-MM-DD` followed by bullet points).
  - `prompts.md`: the prompts used with the AI, in the format **Prompt / Resultado / Notas**, under a dated heading.
  - `ideas.md`: game ideas, organized by type, characters, mechanics and future ideas.
- `README.md` contains a project tree. Update it when you add or remove top-level files or folders.
