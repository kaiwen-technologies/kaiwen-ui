# Release

Nothing is published automatically. The first release needs an owner of the `@kaiwen` scope on npm.

> On 2026-12-28 the package names were free, but npm answered that the scope `@kaiwen` exists and has no public packages. If it does not belong to us, choose another scope before the first release. `@kaiwen-ui` and `@kaiwen-technologies` had no owner on that day.

The first release is 0.1.0, the version the packages already have: skip steps 1 and 2.

1. `pnpm changeset status` lists what changed. Every package gets the same version.
2. `pnpm changeset version` writes the versions and changelogs. Commit the result.
3. `pnpm generate && pnpm registry`, then the checks in [CONTRIBUTING](../CONTRIBUTING.md).
4. `pnpm pack:all` builds the packages and writes the exact files into `.packs`.
5. `node scripts/test-starters.mjs` and `node scripts/test-registry.mjs` install those files in new projects.
6. `pnpm -r publish --access public` after signing in to npm. It skips private packages.
7. Tag the commit `v<version>` and create a GitHub release.

The **Release files** workflow runs step 4 on GitHub and keeps the tarballs as an artifact.

## The site

`pages.yml` publishes the site to GitHub Pages at https://ui.kaiwen.com.tr on every push to `main`. To set it up once:

1. In the settings of the organization, allow members to create public Pages sites.
2. In the settings of the repository, open Pages, choose "GitHub Actions" as the source and enter `ui.kaiwen.com.tr` as the custom domain.
3. Only then add the DNS record: `CNAME`, name `ui`, target `kaiwen-technologies.github.io`. With Cloudflare, keep it on "DNS only" until GitHub has issued the certificate.
4. Turn on "Enforce HTTPS" when GitHub offers it.

## Before the first release

- The CLI, the starters and the documentation say that the packages are not on npm yet. Search for `not on npm` and remove those notes.
- Decide whether to publish from GitHub with npm trusted publishing instead of a personal login.
