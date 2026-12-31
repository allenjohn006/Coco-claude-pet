# 0002: Make the picture clickable with invisible buttons

Status: superseded by [0004](0004-buttons-in-the-flat-box.md) (2026-12-31)

**Problem:** in the VS Code panel a Button draws only its label, so a picture inside it is dropped. Pip has to be hit directly.

**Options:** text buttons beside Pip; Pip drawn from text characters as a button label; blank buttons on top of the picture.

**Choice:** blank buttons on top. The picture sits in a box with no height, so it spills over the three buttons that follow it. Their labels are wide spaces, and stacked `plain` buttons have no frame.

**Why:** the panel ignores absolute positions and negative margins, and this needs neither. Three stacked buttons also give three zones: head, body and feet. Text characters would lose color and animation.

**Consequences:** it relies on how the panel draws today (2.1.358), not on a documented promise. If it breaks, Feed, Split, Hit and `/pip` still work.
