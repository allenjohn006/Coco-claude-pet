# 0004: Put the buttons, not the picture, in the box of no height

Status: accepted (2026-12-31), confirmed in Antigravity. Supersedes 0002; blank buttons over the picture stand.

**Problem:** Pip was invisible in Antigravity, while clicks on it worked. The editor gives every picture `max-height: 100%`. The picture's box had no height, so the picture had none either, and the panel paints nothing of that size. Once painted, that layout would also have kept the clicks for itself.

**Options:** visible Head, Body and Feet buttons beside Pip; the picture first with `column-reverse`; the picture first, then the buttons in a box of no height with `justifyContent="flex-end"`.

**Choice:** the last one. The picture has its full height, and `flex-end` pushes the buttons up over it.

**Why:** Pip can still be hit directly. With `column-reverse` the picture was painted, but lay over the buttons and took the clicks.

**Consequences:** the top of the picture, which is empty room for jumps, takes no clicks. It still relies on how the panel draws in 2.1.358. A test checks that no picture sits in a box with a height.

**Checked with:** the panel's own code and styles, the editor's default styles, and Chromium 142, the version Antigravity uses.
