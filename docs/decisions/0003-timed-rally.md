# 0003: Judge the ball game by the clock

Status: accepted (2026-12-31)

**Problem:** the editor plays the ball's animation, and the mod cannot see where the ball is. Redraws are limited to ten a second, too few to move a ball smoothly.

**Options:** redraw the ball step by step; one animation per flight, with a hit judged by time.

**Choice:** one animation per flight. A hit counts from 450 ms before to 400 ms after the ball lands.

**Why:** the ball moves smoothly with two redraws per exchange. The wide window covers the short delay before the editor starts drawing.

**Consequences:** a hit can count when the ball looks slightly away. The window is a guess until it is played in the editor; both numbers are in `hooks/rally.ts`.
