# 0005: Store the pet's art as text grids read from Allen's images

Status: accepted (2026-12-31)

**Problem:** the pet must look exactly like the images Allen made with Gemini, stay sharp and move.

**Options:** ship the images; redraw them by eye; read each image cell by cell into a text grid and draw it as SVG.

**Choice:** text grids in `hooks/sprites.ts`, drawn at 3 pixels per cell.

**Why:** the images sit on a regular grid, so the shapes can be copied exactly. Grids can move an arm or a tear on their own, take a second color set for the twin, and need no image files. 3 pixels per cell fits the panel; at 2 the face is hard to read.

**Consequences:** soft shading became flat color. The sleeping and laptop pets were orange in the images and now use the red of the idle pet. A new pose means reading a new image into a grid.
