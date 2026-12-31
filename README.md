# QE-claude-pet

Pip is a small pet that stands on top of the Claude Code prompt box in VS Code editors, including Antigravity. You can play with it while Claude works. There is no extra window to open.

Unofficial project. Pip is an original character.

## Play

| You do | Pip does |
|---|---|
| Click its head | Purrs, and calms down |
| Click its body | Giggles |
| Click its feet | "Ow!" |
| Keep poking | Gets annoyed, then angry, then screams and turns its back |
| Feed | Eats and forgives you |
| Split | Becomes two twins that pass a ball. Hit the ball as it comes back; it gets faster |
| Nothing for 45 seconds | Falls asleep, and is grumpy if woken |

Pip strolls while Claude works, waves when Claude needs an answer and cheers when Claude is done.

**Keyboard:** type `/pip` with `pet`, `tickle`, `poke`, `feed`, `split`, `hit`, `hide` or `show`. It also works while Claude is busy. Or move the focus to a button with Tab and press Enter.

## Install

In Claude Code, with the path of your clone:

```
/plugin marketplace add C:\path\to\QE-claude-pet
/plugin install pip-pet@qe-claude-pet
```

Needs a Claude Code version that draws mods in the VS Code panel. Built and tested against 2.1.358.

## How it works

It is a Claude Code mod: a plugin whose code draws in Claude's own interface.

- `hooks/register.tsx` listens to Claude Code's events and draws the band.
- `hooks/mood.ts` decides how Pip feels. `hooks/rally.ts` holds the rules of the ball game. Both are pure functions.
- `hooks/art.ts` turns a pixel grid into animated SVG.

It makes no network or model calls, uses no tokens and reads none of your prompts or code.

## Test

```
claude plugin validate .
claude plugin test .
```

Why it is built this way: [docs/decisions](docs/decisions). What is next: [docs/STATUS.md](docs/STATUS.md).
