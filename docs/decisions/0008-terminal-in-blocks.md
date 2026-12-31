# 0008: Draw Coco in the terminal with block characters, inside its drawing loop

Status: accepted (2026-12-31); its sizes are superseded by [0009](0009-mascot-size-in-the-terminal.md)

**Problem:** Coco must also live in the Claude Code CLI. The terminal cannot draw SVG, so the editor's picture is of no use there. It still needs color, smooth movement and clicks on the head, body and feet.

**Options:** a `Client`, a small module that runs in the terminal's own drawing loop; a `Raster`, a grid of cells repainted by the plugin; an `Image`, a real picture.

**Choice:** a `Client` that draws block characters. When big, one character shows two letters of a pose, one above the other (`▀`). When small, it shows two by four, in quarters (`▟`).

**Why:** it is the only one that has a timer, the mouse position and the setting for less motion together. A `Raster` takes no clicks, and an `Image` needs terminals such as kitty or iTerm2. The blocks are plain Unicode and need no special font. Poses, colors and moving parts still come from `sprites.ts` and `art.ts`, so there is one copy of the art.

**Speed:** the module runs in the same loop that draws Claude's answers, so it must be light. Each 50 ms tick only works out where everything is (about 0.01 ms, measured on Allen's PC). It draws (about 2 ms) only when that changed: twice per breath at rest.

**Size:** fullscreen gives the band at most half the window, less the prompt and status line. Coco is big from 18 free rows (it takes 13), small from 7 (it takes 7), else one line of text. In the classic layout it counts half the window. The limits are a judgment, not a measurement.

**Consequences:** movement is written twice, as CSS for the editor and as steps in `cells.ts`; a new look needs both. Movement goes in whole or half characters, so it is less smooth than in the editor. A character has two colors, so a third gives way at the small size. The classic layout reports no clicks, so it gets keys. Revisit if the terminal gains SVG or the editor gains `Client`: then one version could serve both.
