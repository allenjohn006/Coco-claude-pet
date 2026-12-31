# Status

Updated 2026-12-31.

- **Done:** touch reactions, irritation, sleep, Claude status, twins and ball rally, `/pip` command. 14 tests pass.
- **Seen in Antigravity by Allen:** Pip is visible after the fix; clicks on all three zones, feeding, sleep, the twins, a rally of 10.
- **Checked outside the editor:** Pip painted and clickable, alone and split, with the panel's own code on Chromium 142.
- **Installed:** 2026-12-31 from this folder (`pip-pet@qe-claude-pet`), which Claude Code reads in place.
- **Next:** CI, then more games.

## Known issues
- No sound: on Windows, Claude Code has no audio player for mods. The scream is text.
- The zones follow Pip's place, not each pixel of its jump. Hovering one shows a light bar.
- A screen reader hears "Plugin button" for each zone. Feed, Split and `/pip` have real names.
- The best rally score lasts for the session only.
- Claude Code warns at install that the mod may change tool calls, because it listens to `tool.run` and permission requests. The code passes both through unchanged.
- The panel scrolls the band when all rows together get too tall. Pip plus `usage-rows` should fit, but this is unchecked.
