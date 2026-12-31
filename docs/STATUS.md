# Status

Updated 2026-12-31.

- **Done:** touch reactions, irritation, sleep, Claude status, twins and ball rally, `/pip` command. Allen's art in 14 poses, walking, the laptop. 18 tests pass.
- **Seen in Antigravity by Allen:** Pip is visible after the fix; clicks on all three zones, feeding, sleep, the twins, a rally of 10.
- **Checked outside the editor:** the new pet painted and clickable, alone, split, walking and in a narrow panel, with the panel's own code on Chromium 142.
- **Installed:** 2026-12-31 from this folder (`pip-pet@qe-claude-pet`), which Claude Code reads in place.
- **Seen in Antigravity by Allen:** the new pet.
- **Not checked yet:** full-width walks, the speech bubble and the laptop in Antigravity itself.
- **Next:** confirm those in Antigravity, then CI, then more games.

## Known issues
- The laptop opens up to a second after you start to type.
- The pet's body resembles Anthropic's Claude mascot. Think about that before the repo goes public.
- No sound: on Windows, Claude Code has no audio player for mods. The scream is text.
- The zones follow Pip's place, not each pixel of its jump. During a walk they cover the whole way. Hovering one shows a light bar.
- A screen reader hears "Plugin button" for each zone. Feed, Split and `/pip` have real names.
- The best rally score lasts for the session only.
- Claude Code warns at install that the mod may change tool calls, because it listens to `tool.run` and permission requests. The code passes both through unchanged.
- The panel scrolls the band when all rows together get too tall. Pip plus `usage-rows` should fit, but this is unchecked.
