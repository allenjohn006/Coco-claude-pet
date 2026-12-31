# 0007: Draw one picture as wide as the panel

Status: accepted (2026-12-31), not yet confirmed in Antigravity

**Problem:** the pet should use the whole panel, but the mod knows its width only in text columns, not in pixels.

**Options:** guess the pixels from the columns; a fixed width; one picture that takes all the room, with places given as shares of it.

**Choice:** one picture with a width of 100%. CSS places the pet, the ball and the walk as shares of the real width.

**Why:** it fits every panel size and follows when the panel is resized, without a guess. The twins and the ball in one picture also stay in line. A walk stays one animation, so it is smooth without extra redraws.

**Consequences:** the click zones are text buttons, so their width during a walk is an estimate, kept slightly short. The side of the speech bubble is chosen with an estimate too. It relies on how the panel scales pictures in 2.1.358.
