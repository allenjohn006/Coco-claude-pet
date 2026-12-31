# 0001: Build Pip as a Claude Code mod

Status: accepted (2026-12-31)

**Problem:** Pip must be there while you work with Claude, without opening or making room for another window.

**Options:** a Claude Code mod; an editor extension based on vscode-pets (4.2k stars); a desktop pet based on openpets.

**Choice:** a mod, written from zero, for the VS Code surface first.

**Why:** only a mod can draw on top of the prompt box. It also hears when Claude starts, asks and finishes, with no extra setup. The popular projects are popular for another idea: a pet in its own view. The existing pet mods use Anthropic's mascot art and offer little to play with, so there was little to reuse.

**Consequences:** no free mouse movement, so no dragging. The mod interface is young and may change with a Claude Code update. Revisit if the panel starts to support `Client`, which gives raw mouse and key events.
