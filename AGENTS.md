# Agent notes

- The pet is called Coco. Until 2026-12-31 it was Pip, and the older ADRs still say so.
- Goal: a pet you play with **inside** Claude Code, on top of the prompt. No separate window or view, ever.
- Target for now: the VS Code surface (Antigravity). Other surfaces get `next(e)`.
- Stack: Claude Code mod in TypeScript/TSX. No Node, DOM or dependencies; everything outside the module goes through `$`.
- Layout: `hooks/register.tsx` (events, drawing), `hooks/mood.ts` and `hooks/rally.ts` (pure rules), `hooks/sprites.ts` (poses as pixel grids), `hooks/art.ts` (SVG and movement), `types/index.d.ts` (state contract).
- Check before finishing: `claude plugin validate .` and `claude plugin test .`.
- Rules change in `mood.ts` or `rally.ts`, with a test. `register.tsx` only wires them.
- The VS Code panel ignores `position`, negative margins and `hotkey`, and draws only a Button's label. It caps a picture at its parent's height, so never put an `Svg` in a box with a height. Read ADR 0004 before changing the layout.
- The stage is one picture as wide as the panel. Its places are shares of that width, in CSS: read ADR 0007.
- A new SVG source restarts its animation. Change it only when Coco does something.
- The art is Allen's own design. Change a pose only from a new image or on request, and keep the grids 1 letter per cell. `docs/poses.png` shows them all.
- `$` may only be passed to functions declared at the top of a file, or the mod does not load.
- No network or model calls. Never store, log or send prompt text: `look` in `register.tsx` compares it in memory only.
- Status: `docs/STATUS.md`.
