# Release

Nothing is published automatically. The first release needs an owner of the `@kaiwen` scope on npm.

The first release is 0.1.0, the version the packages already have: skip steps 1 and 2.

1. `pnpm changeset status` lists what changed. Every package gets the same version.
2. `pnpm changeset version` writes the versions and changelogs. Commit the result.
3. `pnpm generate && pnpm registry`, then the checks in [CONTRIBUTING](../CONTRIBUTING.md).
4. `pnpm pack:all` builds the packages and writes the exact files into `.packs`.
5. `node scripts/test-starters.mjs` and `node scripts/test-registry.mjs` install those files in new projects.
6. `pnpm -r publish --access public` after signing in to npm. It skips private packages.
7. Tag the commit `v<version>` and create a GitHub release.

The **Release files** workflow runs step 4 on GitHub and keeps the tarballs as an artifact.

## Before the first release

- The CLI, the starters and the documentation say that the packages are not on npm yet. Search for `not on npm` and remove those notes.
- Decide whether to publish from GitHub with npm trusted publishing instead of a personal login.
