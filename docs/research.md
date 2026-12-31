# Research: a touchable pet for the time Claude is working

Checked on 2026-12-31. Star, install and reaction counts are from that day.
Each claim is marked **Verified** (read at the linked source) or **Inferred** (our reading of it).

## Problem

**Who has it:** developers who use a coding agent such as Claude Code and wait for it to finish a turn.

**How often and how long:** every long prompt. In an [Elixir Forum thread](https://elixirforum.com/t/what-do-you-do-while-waiting-for-it-claude-code/75143), one developer says a wait is sometimes 1 minute and sometimes 10, too short to start other work and too slow to just watch. Another in the same thread disputes the 10 minutes. (Verified, first 10 of 58 comments read.)

**How bad:** mild. The same developer calls not knowing the length of the wait "very annoying". This is a fun project with a small, real annoyance behind it, not a serious pain point. (Inferred)

**How they cope today:** writing the next prompt, reading Claude's output as it streams, side projects, messaging, or more sessions in parallel. (Verified, same thread)

## Existing solutions

| Project | Reach | How it is built | What it offers |
|---|---|---|---|
| [vscode-pets](https://github.com/tonybaloney/vscode-pets) | 4,219 stars, about 2.8M installs | VS Code extension in TypeScript. A webview (a small web page in the editor) shows GIF sprites; the ball is drawn on a canvas. MIT | Pets that walk, chase a ball and swipe when the mouse passes over them |
| [openpets](https://github.com/OpenPetsHQ/openpets) | 1,484 stars | Desktop app: Electron, React, TypeScript, with sandboxed plugins. MIT | A desktop pet with plugins and reactions to coding agents |
| [claude-pet](https://github.com/yuyongyan29-dev/claude-pet) | 11 stars | Claude Code mod (a plugin that draws in Claude's own interface). MIT | A pet above the prompt that acts out what Claude is doing |
| [clawd-pet](https://github.com/Revono/clawd-pet) | 7 stars | Claude Code mod, TypeScript. MIT | A pet above the prompt with moods, tantrums and one "pet" button |
| [claude-pets](https://github.com/uppinote20/claude-pets) | 9 stars | Claude Code mod, TypeScript. MIT | A pet that levels up, plus two jumping games |

All rows verified from each repository. vscode-pets installs are from the Visual Studio Marketplace.

vscode-pets is also on [Open VSX](https://open-vsx.org/extension/tonybaloney/vscode-pets) (228,860 downloads), an extension registry for editors other than VS Code.

## Gap

**What users ask for (Verified):**
- More to do with the pet: [feed it with commits](https://github.com/tonybaloney/vscode-pets/issues/18) (+50) and [feed it treats](https://github.com/tonybaloney/vscode-pets/issues/3) (+40). Both were closed as not planned.
- [Tamagotchi-style activities](https://github.com/tonybaloney/vscode-pets/issues/137) (+16), closed as completed.
- Less space taken: [no need for another panel](https://github.com/tonybaloney/vscode-pets/issues/4) (+44), closed as completed. A later issue still asks [why the pet is in a panel](https://github.com/tonybaloney/vscode-pets/issues/250).

**What reviews say (Verified):** very little is wrong. Of the 100 marketplace reviews we could read (126 exist), 98 give five stars. The one three-star review says the pets are throwaway decorations with no bond. So the case for Pip rests on feature requests, not on unhappy users.

**Where they fall short technically:**
- vscode-pets has no link to Claude Code in the source files we read, and its only touch reaction is the swipe on hover. (Verified in `src/panel/main.ts`)
- The existing mods are watched more than played with in VS Code editors: a button there draws only its text, so a picture is not clickable by itself. (Button rule verified in the type definitions of Claude Code 2.1.358)
- openpets removed the plugin call that spawns pets, so the two-pet ball game would mean changing the app itself. (Removal verified in its [SDK docs](https://github.com/OpenPetsHQ/openpets/blob/HEAD/docs/sdk.md); the consequence is inferred)

**The gap:** we found no pet inside the VS Code panel that you can hit directly, that has a ball game, and that knows when Claude is working. (Inferred: we searched GitHub by keyword, not every marketplace.)

## Our angle

Pip lives inside Claude Code, on top of the prompt box. There is no window to open, which also answers the "no extra panel" request.

1. **Touch with a mood.** Head, body and feet react differently, and too much poking ends in a scream. Clicks work through invisible buttons over the picture ([ADR 0004](decisions/0004-buttons-in-the-flat-box.md)).
2. **Awareness of Claude.** Pip plays while Claude works, waves when Claude needs an answer and cheers when it is done, so you can look away and still notice the end.
3. **A two-pet ball game.** Pip splits into twins that pass a ball. A rally fits into a one-minute wait.

An earlier version of this page proposed an editor extension based on vscode-pets. That was dropped: it needs its own view ([ADR 0001](decisions/0001-claude-code-mod.md)).

## Rights

- No code or art from the projects above is used.
- Pip is an original character. It is not Anthropic's Claude mascot or Talking Tom, and the project is unofficial.

## Not checked

- A [SAP Community post](https://community.sap.com/t5/artificial-intelligence-blogs-posts/what-do-you-do-while-claude-code-thinks-i-built-a-t-rex-game/bc-p/14379000) about a T-Rex game for the same wait. The page refused automated reading, so only its title is known. Worth opening by hand.
