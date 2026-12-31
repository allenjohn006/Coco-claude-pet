# Status

Updated 2026-12-31.

- **Done:** touch reactions, irritation, sleep, Claude status, twins and ball rally, `/coco` command. Allen's art in 14 poses, walking, the laptop. 18 tests pass.
- **Seen in Antigravity by Allen:** Coco is visible after the fix; clicks on all three zones, feeding, sleep, the twins, a rally of 10.
- **Checked outside the editor:** the new pet painted and clickable, alone, split, walking and in a narrow panel, with the panel's own code on Chromium 142.
- **Installed:** 2026-12-31 from this folder (`coco-pet@coco-claude-pet`), which Claude Code reads in place.
- **Seen in Antigravity by Allen:** the new pet, full-width walks and the speech bubble.
- **Next:** CI, then more games.

## Known issues
- The laptop opens up to a second after you start to type.
- The pet's body resembles Anthropic's Claude mascot. Think about that before the repo goes public.
- No sound: on Windows, Claude Code has no audio player for mods. The scream is text.
- The zones follow Coco's place, not each pixel of its jump. During a walk they cover the whole way. Hovering one shows a light bar.
- A screen reader hears "Plugin button" for each zone. Feed, Split and `/coco` have real names.
- The best rally score lasts for the session only.
- Claude Code warns at install that the mod may change tool calls, because it listens to `tool.run` and permission requests. The code passes both through unchanged.
- The panel scrolls the band when all rows together get too tall. Coco plus `usage-rows` should fit, but this is unchecked.
