# 0006: Look at the prompt box once a second to notice typing

Status: accepted (2026-12-31), not yet confirmed in Antigravity

**Problem:** the laptop should open while you type, without keeping what you type.

**Options:** the `prompt.edit` event for each key; reading the prompt box in the timer that already runs once a second; showing the laptop while Claude works instead.

**Choice:** read the box once a second. A change means typing; 4 seconds without one means you stopped.

**Why:** the VS Code panel answers requests to read the box. We found no sign that it reports single keys.

**Consequences:** the laptop opens up to a second late. The mod sees the text, so it compares it in memory only. A test checks that it never reaches the saved state or the drawing.
