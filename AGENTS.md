# Agent notes

- Goal: a pet you play with **inside** Claude Code, on top of the prompt. No separate window or view, ever.
- Target for now: the VS Code surface (Antigravity). Other surfaces get `next(e)`.
- Stack: Claude Code mod in TypeScript/TSX. No Node, DOM or dependencies; everything outside the module goes through `$`.
- Layout: `hooks/register.tsx` (events, drawing), `hooks/mood.ts` and `hooks/rally.ts` (pure rules), `hooks/art.ts` (SVG), `types/index.d.ts` (state contract).
- Check before finishing: `claude plugin validate .` and `claude plugin test .`.
- Rules change in `mood.ts` or `rally.ts`, with a test. `register.tsx` only wires them.
- The VS Code panel ignores `position`, negative margins and `hotkey`, and draws only a Button's label. It caps a picture at its parent's height, so never put an `Svg` in a box with a height. Read ADR 0004 before changing the layout.
- A new SVG source restarts its animation. Change it only when Pip does something.
- Art stays original: not Anthropic's mascot, not Talking Tom.
- No network or model calls. Never store prompt text.
- Status: `docs/STATUS.md`.
