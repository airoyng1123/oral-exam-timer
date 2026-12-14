# Cross-AI & Cross-Platform Collaboration Protocol

This repository is shared across **multiple AI agents** (Google Antigravity, Grok Build / Cursor, etc.) and **multiple operating systems** (macOS, Windows, and Linux Cloud VMs). Every agent MUST follow these rules so context is never lost across sessions or devices:

1. **GitHub Is the Single Source of Truth**: Never rely on an individual chat window's memory. Keep work in Git branches/PRs and persist agreed project state in this repository.
2. **Capture Decisions Automatically**: Whenever the user introduces a new requirement, changes an architectural/UI decision, or clarifies a preference, record it concisely in **Shared Memory** below before finishing (do not leave decisions only in chat).
3. **Sync Before Handoff / Commit**: Before concluding any code change or handoff, update **Current State** below. For lengthy discussions or imported chat histories, write a sanitized summary in `.agents/logs/YYYY-MM-DD-topic.md` and add a 1-line index entry below.
4. **Keep `AGENTS.md` Concise**: Keep this file under **18 KB** so every agent loads it completely on startup. Move bulky historical details into `.agents/logs/`.
5. **Cross-OS & Public-Repo Hygiene**:
   - Keep repo scripts cross-platform (macOS + Windows + Linux).
   - **WARNING — Public Repository**: This repository is currently **public**. NEVER commit secrets, personal/student data, `.env`, or raw Cursor `state.vscdb` files. Sanitize everything written to `AGENTS.md` or `.agents/logs/`.

## Shared Memory (Project Context & Agreed Decisions)

- **Product**: Oral Exam Timer — self-contained browser utility for multi-session oral exam seating charts and countdown timers.
- **Architecture**: Zero-build single-file web app (`index.html`, vanilla HTML + CSS + JavaScript) so it opens directly in any desktop or cloud browser without build dependencies.
- **Implemented Features**:
  - Multi-session tabs (`index.html`), customizable row/column seating grid, main row timers, and between-seat inline timers.
  - Multi-cell selection (`Ctrl+A`, `Shift+Click`, mouse drag), spreadsheet paste into grid, clear-all-seats action, and undo toast (`46c9dbe`).
- **Hooks**: Native stop hooks in `.agents/hooks.json` (Antigravity) and `.cursor/hooks.json` (Cursor / Grok Build) run `.agents/hooks/check-handoff-sync.mjs` (when Node.js is installed; fail-open otherwise) to remind agents if code changed without updating `AGENTS.md` or `.agents/logs/`.

## Conversation Archive Index

- *(No archived logs yet — see `.agents/logs/README.md` before adding sanitized session summaries.)*

## Current State

- **Last Updated**: 2026-12-14
- **Baseline `main` Commit**: `46c9dbe` — Add clear all seats button, multi-cell selection (`Ctrl+A`, `Shift+Click`, drag), and undo toast.
- **Active Setup**: Establishing cross-AI / cross-platform shared memory and stop-hook sync (`AGENTS.md`, `.agents/`, `.cursor/hooks.json`).
- **Next Step**: Merge cross-AI setup PR into `main` so all agents & devices see the shared memory immediately on startup.
