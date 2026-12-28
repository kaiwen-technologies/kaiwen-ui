# Release

Nothing is published automatically. The packages are not on npm yet.

> The scope `@kaiwen` already exists on npm (checked on 2026-12-28). Unless it belongs to us, the packages need another scope before the first release.

The first release is 0.1.0, the version the packages already have: skip steps 1 and 2.

1. `pnpm changeset status` lists what changed. Every package gets the same version.
2. `pnpm changeset version` writes the versions and changelogs. Commit the result.
3. `pnpm generate && pnpm registry`, then the checks in [CONTRIBUTING](../CONTRIBUTING.md).
4. `pnpm pack:all` builds the packages and writes the exact files into `.packs`.
5. `node scripts/test-starters.mjs` and `node scripts/test-registry.mjs` install those files in new projects.
6. Start the **Release** workflow on `main` with "publish" checked. It runs the tests, builds the files and publishes the versions npm does not have yet. Without "publish" it only keeps the files as an artifact.
7. Tag the commit `v<version>` and create a GitHub release.

### Set-up on npm, once

The workflow uses npm trusted publishing: npm accepts it because of where it runs, and no token is stored in GitHub.

1. npm lets you choose a trusted publisher only for a package that exists. Publish the first version by hand, signed in with two-factor authentication: `pnpm pack:all`, then `npm publish <file> --access public` for each file in `.packs`.
2. For each package, add a trusted publisher on npmjs.com: GitHub Actions, `kaiwen-technologies/kaiwen-ui`, workflow `release.yml`, environment `npm`, and allow `npm publish`. `npm trust github` does the same from the terminal with npm 11.15 or later.
3. Then choose "Require two-factor authentication and disallow tokens" in the publishing access of each package.

## The site

`pages.yml` publishes the site to GitHub Pages at https://ui.kaiwen.com.tr on every push to `main`. To set it up once:

1. In the settings of the organization, allow members to create public Pages sites.
2. In the settings of the repository, open Pages, choose "GitHub Actions" as the source and enter `ui.kaiwen.com.tr` as the custom domain.
3. Only then add the DNS record: `CNAME`, name `ui`, target `kaiwen-technologies.github.io`. With Cloudflare, keep it on "DNS only" until GitHub has issued the certificate.
4. Turn on "Enforce HTTPS" when GitHub offers it.

## Before the first release

- The CLI, the starters and the documentation say that the packages are not on npm yet. Search for `not on npm` and remove those notes.
