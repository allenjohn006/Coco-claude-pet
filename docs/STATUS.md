# Status

Updated 2026-12-31.

- **Done:** touch reactions, irritation, sleep, Claude status, twins and ball rally, `/coco` command. Allen's art in 14 poses, walking, the laptop. 34 tests pass.
- **Seen in Antigravity by Allen:** Coco is visible after the fix; clicks on all three zones, feeding, sleep, the twins, a rally of 10.
- **Checked outside the editor:** the new pet painted and clickable, alone, split, walking and in a narrow panel, with the panel's own code on Chromium 142.
- **Installed:** 2026-12-31 from this folder (`coco-pet@coco-claude-pet`), which Claude Code reads in place.
- **Seen in Antigravity by Allen:** the new pet, full-width walks and the speech bubble.
- **Terminal (0.3.0, branch `feat/terminal`):** built and run in real Claude Code sessions on Windows, in a scripted terminal: all three touches in the tests, a real click on the feet, keys in both layouts, typing, walking and a rally. Allen found the first version too big, and the shrunk one ugly, so Coco now has poses drawn for 12 characters by 3 rows, and keys that work from an empty prompt. He has not judged these yet.
- **Next:** Linux: install Claude Code in WSL Ubuntu, then check colors, mouse, tmux and SSH. After that CI, then more games.

## Known issues
- Terminal: the classic layout reports no clicks. Use the keys.
- Terminal: a single digit typed into an empty prompt goes to Coco if you then pause.
- Terminal: `/coco hide` lasts for the session only, as in the editor.
- The laptop opens up to a second after you start to type.
- The pet's body resembles Anthropic's Claude mascot. The repo is public, so decide on this before promoting it.
- No sound: on Windows, Claude Code has no audio player for mods. The scream is text.
- The zones follow Coco's place, not each pixel of its jump. During a walk they cover the whole way. Hovering one shows a light bar.
- A screen reader hears "Plugin button" for each zone. Feed, Split and `/coco` have real names.
- The best rally score lasts for the session only.
- Claude Code warns at install that the mod may change tool calls, because it listens to `tool.run` and permission requests. The code passes both through unchanged.
- The panel scrolls the band when all rows together get too tall. Coco plus `usage-rows` should fit, but this is unchecked.
