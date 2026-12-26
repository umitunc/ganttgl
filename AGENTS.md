# AGENTS.md

## Git Workflow

- **Atomic Semantic Commits:** Every change must be committed as an atomic semantic commit using Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`, `test:`, `perf:`).
- Do not bundle unrelated changes into the same commit.

## Architecture & Code Quality

- Follow **SOLID principles** and keep every source file (`src/**/*.ts`, `src/**/*.tsx`) at **<= 300 lines**.
- The core library (`src/gantt/`) must maintain **zero runtime dependencies** (only `react` and `react-dom` peer dependencies).

## Release & Summary Workflow

- Run `commands\run-all-tests.bat --no-pause` before publishing (`lint`, typecheck, `test`, `build`, `doctor`, `pack:check`).
- After publishing a new version, present a concise, non-technical **WhatsApp-ready** summary (`*GanttGL vX.Y.Z — Neler Yeni?*`).
