# 0010: Poses drawn for the terminal, and keys from the empty prompt

Status: accepted (2026-12-31), supersedes the shrunk art of 0009 and the keys of 0008

## Art

**Problem:** the large poses, shrunk by code to 8 characters, looked like mush. Allen asked for a proper small design.

**Options:** a better way to shrink; new images from Gemini; poses drawn by hand on a small grid.

**Choice:** poses drawn by hand in `mini.ts`, 12 points wide and up to 8 tall. A point is half a character, so it is square.

**Why:** at this size each point is a decision: an eye is one point. Shrinking cannot make that choice. Square points look like pixel art, where the quarters used before were twice as tall as wide. Each pose also has its own frames, so the code that moved parts of the large art is gone from `cells.ts`.

**Consequences:** there are two sets of art. A new look needs a pose in both. Eyes must not touch the edge of the head, or they look like holes on a black terminal; a test checks it.

## Keys

**Problem:** Allen pressed the letters shown under Coco and they went into the prompt. Letters only work after `Ctrl+X`, `Tab`, which nobody guesses.

**Options:** explain `Ctrl+X`, `Tab` on screen; catch letters typed at the prompt; digits.

**Choice:** digits 1 to 5 for the buttons, and the space bar for the ball. Both work only while the prompt box is empty.

**Why:** Claude Code itself hands a lone digit in an empty box to a button above it. Catching letters would break the start of normal prompts. A digit took about 0.4 seconds in a test, because Claude Code waits for more text. That is too slow for the ball, and the space bar took about 0.01 seconds.

**Consequences:** a prompt that starts with a digit followed by a pause goes to Coco instead. During a rally a space cannot start a prompt, nor voice input that is held with it. The mod hears the space bar and reads whether the box is empty, in memory only.
