# 018 — Type checks

| | |
| --- | --- |
| Status | Implemented |
| Depends on | [000](../000-initial/SPEC.md), [012](../012-module-screenshot-tests/SPEC.md) |
| Snapshot | 2026-12-30, commit `0f40ea9` |

## Description

Vite and `tsx` compile TypeScript without checking it, so a type error showed only in an editor and could be built and deployed. A build now fails on a type error anywhere in the site, the admin or the scripts, and every npm script that runs a file from `scripts/` checks that folder before it starts.

## 1. The build

`npm run typecheck` runs `tsc` for each of the three TypeScript projects ([000§2](../000-initial/SPEC.md#2-toolchain)) and stops at the first that fails. `prebuild` runs it after the lint and before the tests, on every platform, so a type error fails a deployment and, through the build a commit runs ([012§1](../012-module-screenshot-tests/SPEC.md#1-tooling)), a commit. An edit made in the CMS changes content only, so it cannot introduce one.

The site and the admin set `skipLibCheck`. Their dependencies' declarations name packages that are not installed, such as the database and storage drivers Nitro supports, and none of those errors can be fixed here. The types are still used to check this project's own code.

All three projects are incremental, so that a check repeated during a build or between builds costs about a second. The record of the last check is kept in `node_modules/.cache/`, which is already ignored.

## 2. The scripts

Each npm script that runs a file from `scripts/` is written `tsc -p scripts && tsx scripts/<file>.ts`. `tsc` emits nothing and exits non-zero on an error, so `tsx` never starts. This covers `generate:cms`, `generate:cms:dev`, `dev:cms`, the `validate:*` scripts, `check:redirects` and `test:build`. A new script is written the same way.

The check covers all of `scripts/` and whatever it imports from `src/`, not only the file about to run, so an error in one script stops them all. `npm run dev` does not start either, because `predev` runs `generate:cms:dev`.

`dev:cms` is checked when it starts and not again each time it regenerates.

## 3. The `~` alias

`scripts/tsconfig.json` maps `~/*` to `src/*`, as the other two projects do ([000§2](../000-initial/SPEC.md#2-toolchain)). The scripts import the models, and the models import through the alias. Without the mapping none of those imports resolved, and the collections' types were lost with them.

## Known gaps

- **The root config files are not checked.** `vite.config.ts`, `vite.config.admin.ts` and `vitest.config.ts` belong to none of the three projects. They had no errors when this was written.
- **The site's own declaration files are not checked.** `skipLibCheck` skips every `.d.ts` file, so a mistake inside `src/global.d.ts` or `src/lib/utils/QueryParamSchema.d.ts` is seen only where it breaks the code that uses it.
