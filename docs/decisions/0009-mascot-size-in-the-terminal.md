# 0009: One small Coco in the terminal, the size of Claude's mascot

Status: accepted (2026-12-31), supersedes the sizes of 0008; its shrunk art is superseded by [0010](0010-hand-drawn-small-poses.md)

**Problem:** Coco was 32 characters wide on a stage of 12 rows. Allen tried it and found it much too big: the terminal's rows belong to the conversation.

**Options:** the middle size of 0008 (16 characters wide, a stage of 6 rows); the size of Claude's mascot (about 9 wide, 3 rows); new art drawn for that size.

**Choice:** the mascot's size. Coco is 8 characters wide and 3 rows tall when it stands, on a stage of 4 rows. It is the only picture size; a tiny window still gets one line of text.

**Why:** it takes a third of the rows of the first version. Most shapes in Allen's poses are two letters wide, so they shrink cleanly, two by three letters to a point. `cells.ts` does this by itself, so there is still one copy of the art. One size also means less code than three.

**Consequences:** fine details are lost, so hurt and annoyed look alike without their bubble. Coco no longer breathes while awake, because the smallest movement is a sixth of its height. Each click zone is one row. Revisit with art made for this size if the faces are too coarse.
