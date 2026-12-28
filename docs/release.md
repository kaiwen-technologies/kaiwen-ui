# Release

Open **Actions**, choose **Release**, press "Run workflow". That is all: nobody has to approve it.

The workflow

1. raises the version of all packages together: by a patch, or by the step you choose. A version that npm does not have yet, such as the first one, is used as it is;
2. checks types and lint rules, runs the tests and builds the files. A failure stops the release;
3. publishes the packages with npm trusted publishing: npm accepts them because of where they come from, and GitHub stores no token;
4. tags the released files and creates a GitHub release. It never writes to `main`.

The next version is counted from npm, so the version in the `package.json` files on `main` may be older. That is expected; nobody has to raise it by hand.

If a run stops halfway, use "Re-run failed jobs": it skips what npm already has. "Only build the files" tries everything up to step 2 and keeps the files as an artifact.

To test the files in new projects before a release: `pnpm pack:all`, then `node scripts/test-starters.mjs` and `node scripts/test-registry.mjs`.

## Set-up on npm, once per package

npm lets you choose a trusted publisher only for a package that exists, so an owner of the npm organization `kaiwen-ui` publishes the first version. The account needs two-factor authentication.

```bash
pnpm install
pnpm pack:all
npm login
node scripts/setup-npm.mjs
```

The script publishes every package npm does not have and connects it to the Release workflow (`release.yml`, environment `npm`). npm asks for the second factor; choose to skip it for the next five minutes. If something fails, run the script again.

Afterwards, "Require two-factor authentication and disallow tokens" in the publishing access of a package closes every other way in.

The names are `@kaiwen-ui/*` because the scope `@kaiwen` on npm was already taken.

## Protection of main

A ruleset on GitHub guards `main`: it cannot be deleted or rewritten, changes come in through a pull request, and `checks`, `tests`, `packages` and `site` must be green. No approval is needed. `compare` is not required because it does not run on every pull request.

## The site

`pages.yml` publishes the site to GitHub Pages at https://ui.kaiwen.com.tr on every push to `main`. To set it up once:

1. In the settings of the organization, allow members to create public Pages sites.
2. In the settings of the repository, open Pages, choose "GitHub Actions" as the source and enter `ui.kaiwen.com.tr` as the custom domain.
3. Only then add the DNS record: `CNAME`, name `ui`, target `kaiwen-technologies.github.io`. With Cloudflare, keep it on "DNS only" until GitHub has issued the certificate.
4. Turn on "Enforce HTTPS" when GitHub offers it.
