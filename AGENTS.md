# AGENTS.md

This file guides AI coding agents working on the `@fission-ai/openspec` CLI in this repository.

## Fork (HagiCode)

This repository is HagiCode's fork of `Fission-AI/OpenSpec`. Its workflow form is `local-hub-source-fork`.

- Remotes: `origin` is the NAS Gitea hub and the working remote. `github` is the public host (`HagiCode-org/openspec`), which `sync-main` keeps in step with the hub. `upstream` is `Fission-AI/OpenSpec`.
- Work on `main`. Commit, then `git push origin main`. Do not push to `upstream`, and do not push to `github` directly.
- `README.md` is upstream's project overview (its badges and links point to `Fission-AI/OpenSpec`). Do not edit it in this fork.
- To bring upstream in: fetch `upstream`, merge its default branch into `main`, push to `origin`. Do not rebase history that is already on the hub, and do not force-push.
- Fork-only CI: `.gitea/workflows/sync-main.yml` fast-forwards GitHub's `main` from the hub and never forces it. `.github/workflows/hagicode-single-file-release.yml` (manual, input `upstream_tag`) rebuilds an upstream release as one Node-runnable file and publishes it as a GitHub Release of this repository, with the same tag name. It does not publish to npm. `.github/workflows/hagicode-single-file-discover.yml` runs it on a schedule (every 6 hours, or by hand; `dry_run` only reports): when upstream's latest stable release has no Release here yet, it starts the release workflow for that tag with `replace=false`. It never backfills older tags and never overwrites an existing Release. `.gitea/workflows/sync-upstream-tags.yml` (runs on the NAS every 6 hours, or by hand) pushes upstream's newest stable `vX.Y.Z` tag to the NAS and to GitHub as the same tag object, using `GH_SYNC_TOKEN`, which may push tags whose commits change `.github/workflows` (GitHub's `GITHUB_TOKEN` may not). It only pushes a missing tag, never forces, and fails when a tag exists with a different object; after a new tag reaches GitHub it starts the discover workflow there.
- Upstream's `CONTRIBUTING.md` (issue first, PRs from maintainers) describes the public project. The fork rules above govern this repository.

## Layout

```
bin/openspec.js        # CLI entry (runs the built output in dist/)
build.js               # Build script (cleans dist/, then runs tsc)
src/
├── cli/               # Command definitions only (name, options, help); keep imports light
├── commands/          # Command implementations, loaded lazily from the definitions
├── core/              # Shared core logic
├── prompts/, ui/      # Interactive prompts and terminal UI
├── telemetry/         # Usage telemetry
├── utils/             # Helpers
└── index.ts           # Package entry
test/                  # Vitest suites (cli-e2e, commands, core, helpers, fixtures); see test/AGENTS.md
scripts/               # Release and maintenance scripts (for example hagicode-single-file.mjs, pack-version-check.mjs)
                       # scripts/binary/ builds the standalone executables (.github/workflows/binaries.yml)
schemas/               # Workflow schemas
skills/                # Generated skills.sh SKILL.md copies (do not hand-edit; see Traps)
openspec/              # This project's own specs and changes (dogfooding), not product code
.changeset/            # Pending changesets for user-facing changes
.hagicode/             # project.yaml: workflow form (local-hub-source-fork) and skill kits
docs-lab/              # Docs sources the website builds from (see docs-lab/README.md)
website/               # Documentation site
docs/                  # Older docs tree, no longer used by the site
```

## Commands

Node 22.20.0 or later and pnpm are required (`packageManager` in `package.json`).

```bash
pnpm install
pnpm build                        # tests run against the build output
pnpm test                         # full suite (vp test run)
pnpm exec vitest run test/path/to/file.test.ts                          # one file
pnpm exec vitest run test/path/to/file.test.ts -t "case name"           # one case
pnpm exec tsc --noEmit
pnpm lint
pnpm dev:cli                      # build, then run bin/openspec.js
```

CI runs `pnpm install --frozen-lockfile`, the build, `tsc --noEmit`, `pnpm lint` and the tests. The tests run on Linux, macOS and Windows with Node 22.20.0, and Linux also on Node 22 and 24. CI also validates the Nix flake when Nix-related files change, and validates changesets on PRs that touch `.changeset/`. A green local run of the commands above on Linux is necessary, not sufficient.

If a change affects users, run `pnpm changeset` and commit the file it generates.

## Conventions

- **Keep the CLI fast to start.** A command's definition (in `src/cli/index.ts` or `src/cli/commands/<name>.ts`) imports nothing heavy and no other command's code. Its implementation (in `src/commands/<name>.ts` or `src/core/`) is loaded inside the action with `await import()`. `test/cli-e2e/startup-modules.test.ts` checks this and has a list of commands to extend when you add one.
- **Cross-platform paths.** Build expected paths with `path.join` or `path.relative`, and canonicalize existing paths before comparing identities. The details are in `test/AGENTS.md`.
- **Specs are for features.** Bug and docs fixes do not change `openspec/`.

## Traps

- `dist/` can be stale. Run `pnpm build` before focused CLI tests when implementation changes may leave it behind.
- Formatting and lint config is in `vite.config.ts` (Vite+). Do not add a second formatter config.
- `skills/<name>/SKILL.md` is generated, and `test/core/templates/skillssh-parity.test.ts` checks the committed copies against it. After a skill template change, run `pnpm build && pnpm generate:skills`. Do not edit the copies by hand.
- Template edits also change the golden hashes pinned in `test/core/templates/skill-templates-parity.test.ts`. Refresh them with `pnpm build && pnpm regen:parity-hashes`.
- Any change to `package.json`, `pnpm-lock.yaml` or `pnpm-workspace.yaml` also needs the pnpm dependency hash in `flake.nix` refreshed with `bash scripts/update-flake.sh`. CI's Nix check fails on a stale hash. CI installs with `--frozen-lockfile`, so commit the lockfile with the dependency change.
