# AGENTS.md

Guidance for AI agents and developers working in the **patra** repository.

## Project status

This repository is a **greenfield placeholder**. As of the initial setup, it contains only:

- `README.md` — project title (`# patra`)
- `AGENTS.md` — this file

There is no application source code, dependency manifest, test suite, CI configuration, or infrastructure definitions yet.

## Tech stack

Not defined. No language, framework, or package manager has been chosen or committed to the repo.

## Development commands

None yet. When application code is added, update this section with the standard commands for:

- Installing dependencies
- Running the dev server
- Linting
- Running tests
- Building for production

## Cursor Cloud specific instructions

### Environment

The cloud VM provides common tooling out of the box:

| Tool | Notes |
|------|-------|
| Git | Primary version-control tool for this repo |
| Node.js (v22 via nvm) | Available when a JS/TS stack is added |
| pnpm / npm / yarn | Available when a JS/TS stack is added |
| Python 3.12 | Available when a Python stack is added |
| GitHub CLI (`gh`) | Authenticated for this repository |

### Services

**No services need to be started** for the current repository state. There is no database, API server, frontend, or background worker defined in the codebase.

### VM update script

The startup update script is a no-op (`true`) because there are no dependencies to install. When a dependency manifest is added (e.g. `package.json`, `pyproject.toml`, `go.mod`), update the VM update script to run the appropriate install command.

### Gotchas

- Do not assume a tech stack — inspect the repo for manifests (`package.json`, `Cargo.toml`, etc.) before choosing install/run commands.
- Until application code lands, "end-to-end" verification is limited to git operations and repository health checks.
- When the first application is added, replace the no-op update script and expand this section with service startup commands and non-obvious dev caveats.
