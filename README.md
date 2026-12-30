# Double Take

[![An orange train crossing a gorge at sunset. Double Take, four bugs, four playable films.](cover.png)](https://double-take-kk26.kaushik-kuma-7871.chatgpt.site/)

[Play the archive](https://double-take-kk26.kaushik-kuma-7871.chatgpt.site/) · [Watch the 36-second trailer](https://double-take-kk26.kaushik-kuma-7871.chatgpt.site/trailer.mp4) · [Start at the observatory](https://double-take-kk26.kaushik-kuma-7871.chatgpt.site/#reel-3)

I’m Kaushik Kumar. Here are four moments from the last two months of my 2026 when a second operation changed what I thought I knew about the first.

Play a bug, then its proposed fix. Try **Code & story** to change an input, see the exact JavaScript function running the scene, and visit the original pull request. Every film has a second ending. A stamped ticket doubles as a portable test file.

## One minute in the cinema

1. In **The Late Arrival**, let both versions return. Why is v1 on screen under a v2 heading? Open **Code & story** and move the v1 time below 400 ms.
2. In **Vanishing Type**, watch the second draw eat a three-cell sign. A middle dot represents an empty cell.
3. In **The Last Shift**, compare the windows after the second operation. Only four should remain lit for a shift of 28.
4. In **Crossed Signals**, reverse the connections. Set x to −1 to hide the conflict behind a tie.
5. Save **My ticket**. Open it with the network off and rerun the four tests.

## Run locally

Open `index.html` in a current browser. No packages, keys, accounts or network calls are required for playback. For HTTP links and a stable local origin, run `python -m http.server 8000` at the repository root and visit http://localhost:8000/. Sharing a local address only works for someone who can reach it. External PR links need internet access.

Use **Left** and **Right** to change reels, the seek bar to scrub, and **Escape** to exit playback. Use Tab and Enter for buttons. Scenery can be paused separately. Reduced-motion preferences start with static scenery and discrete cuts. Text results mirror the canvas, and sound starts off.

## What is actually running?

These are small executable models of reported examples, not copies of the upstream software. Dates are the opening dates of my pull requests. A patch in the cinema means the behavior proposed in that PR. It makes no claim about review, merge or release status.

| Reel and source | Original example | Scope of the model |
| --- | --- | --- |
| [28 Nov · crates.io #15323](https://github.com/rust-lang/crates.io/pull/15323) | A late v1 replaces v2 at the same file path | Two ordered callbacks and an identity check. No ZIP transport. |
| [20 Dec · prompt_toolkit #2210](https://github.com/prompt-toolkit/python-prompt-toolkit/pull/2210) | `a界bc` redraws as a blank line | A fixed wide character and three visible cells. Copying models non-mutation, not the optimized upstream traversal. |
| [24 Dec · Triton #13412](https://github.com/triton-lang/triton/pull/13412) | `(-4 >> 28) >> 28` with unsigned shift counts | JavaScript 32-bit shifts. No Triton, compiler or GPU. Credit to [GCSimba’s report](https://github.com/triton-lang/triton/issues/12447). |
| [24 Dec · ONNX #9170](https://github.com/onnx/onnx/pull/9170) | Same two connections, opposite classes | Two vectors, a last-write-wins map and a two-score argmax. No ONNX inference here. |

## Inside the projector

- `models.js` contains four pure functions. `stories.js` holds the captions, constraints and sources.
- `projection.js` draws the original 640 × 280 pixel sets with a seeded generator. Static scenery is cached. The timeline selects a model step while a separate clock controls weather and lights.
- `cinema.js` coordinates playback, input changes and stamps. The URL fragment records the reel and four bounded integers. The four completion flags are saved locally when storage is available.
- `ticket.js` packages the functions, values, expected outputs and a poster into an independent HTML document. Replaying checks reproducibility, not authenticity. This file must stay unminified unless exported functions remain self-contained.

## Checks

Run `node --test` with Node.js 20 or newer. No install step. The tests exercise every position on each slider, compare shifts with BigInt arithmetic, round-trip all 9,207 parameter combinations through the URL parser and execute generated ticket scripts in a minimal test harness. The parser tests are separate from the browser checks.

## Credits

Created for the [DEV New Year Challenge](https://dev.to/challenges/new-year-2026-12-30). The source incidents come from the four linked PRs, including AI-assisted work. OpenAI Codex helped develop this archive, its tests, art code and writing. The pixel scenes and shutter noise are procedural. No project logos or music are used.

Original archive material © 2026 Kaushik Kumar. The bundled subsets of Fraunces, DM Sans and DM Mono are distributed under the SIL Open Font License. The notices are in [fonts](fonts/).

