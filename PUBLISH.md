# Publishing backstage-plugin-grades

npm trusted publishing (no stored token, with provenance) can only be attached to a package that already exists,
so the first release is manual. Everything after that is a tag push.

## One time

1. Check out the repo at the commit to release and run the tests (npm reads legacy-peer-deps from .npmrc):
   ```sh
   npm ci && npm run tsc && npm test && npm run build
   npm pack --dry-run        # should list dist/, config.schema.json, README.md, LICENSE, package.json
   ```
2. Sign in and publish the first version by hand (security key):
   ```sh
   npm login
   npm run build
   npm publish --access public
   ```
3. On npmjs.com open the package > Settings > Trusted Publisher > GitHub Actions, and enter:
   - Organization or user: `smart-sites`
   - Repository: `backstage-plugin-grades`
   - Workflow filename: `publish.yml`
   - Environment name: `npm`
4. In the GitHub repo create an environment named `npm` (Settings > Environments). No secrets are needed.
5. Optional but recommended: in the package's Settings > Publishing access choose "Require two-factor
   authentication and disallow tokens".

## Every later release

```sh
npm version patch        # or minor / major; this commits and creates the vX.Y.Z tag
git push --follow-tags
```

The `Publish` workflow checks the tag matches `package.json`, runs the tests and publishes with provenance.

## Backstage plugin directory (after the first publish)

The directory entry is ready on the mikemelen fork of backstage/backstage, branch `grades-plugin-directory`
(`microsite/data/plugins/grades.yaml` plus the logo). Open the PR only once `npm view backstage-plugin-grades`
shows the package: the directory check verifies the npm package. Backstage requires a DCO sign-off on every commit,
which must be added by the person submitting (`git commit --amend -s`).
