# Status

Updated 2026-12-31.

- **Done:** touch reactions, irritation, sleep, Claude status, twins and ball rally, `/pip` command. 12 tests pass.
- **Checked outside the editor:** the art and its animation in a browser; that clicks reach the three zones, using the panel's own stylesheet.
- **Not checked yet:** everything in the real Antigravity panel, above all the picture spilling out of its zero-height box, and the ball's timing.
- **Installed:** 2026-12-31 from this folder (`pip-pet@qe-claude-pet`), which Claude Code reads in place.
- **Next:** try it in Antigravity, then CI, then more games.

## Known issues
- No sound: on Windows, Claude Code has no audio player for mods. The scream is text.
- The zones follow Pip's place, not each pixel of its jump. Hovering one shows a light bar.
- A screen reader hears "Plugin button" for each zone. Feed, Split and `/pip` have real names.
- The best rally score lasts for the session only.
- Claude Code warns at install that the mod may change tool calls, because it listens to `tool.run` and permission requests. The code passes both through unchanged.
- Untested: a background agent that runs a tool after the turn ends may leave Pip looking busy until the next turn.
- The panel scrolls the band when all rows together get too tall. Pip plus `usage-rows` should fit, but this is unchecked.
