# Publishing quickfn to npm

New versions are published automatically. When a push to `main` on GitHub contains a version number that isn't on npm yet, [publish.yml](.github/workflows/publish.yml) runs the build, tests and type checks, then publishes it. Any other push publishes nothing.

## Release a new version

You need Node.js 18 or newer from https://nodejs.org.

1. Make your changes and run the checks:

   ```bash
   npm test            # should end with "fail 0"
   npm run test:types  # should print no errors
   ```

2. Describe the change in `CHANGELOG.md` under the new version number, then commit everything. Changes that aren't committed won't be in the release.
3. Bump the version. This also commits it and adds a tag:
   - `npm version patch` for bug fixes (1.0.0 → 1.0.1)
   - `npm version minor` for new functions (1.0.0 → 1.1.0)
   - `npm version major` for breaking changes (1.0.0 → 2.0.0)
4. Push to both remotes. The push to GitHub is the one that publishes:

   ```bash
   git push origin main   # GitLab
   git push github main   # GitHub, publishes to npm
   ```

5. Check the run at https://github.com/center4solution/quickfn/actions. The new version can take a few minutes to appear at https://www.npmjs.com/package/quickfn.

A published version can never be uploaded again with the same number, even after removing it, so run the tests first.

## How GitHub is allowed to publish

GitHub signs in through npm's trusted publishing, so no password or token is stored. The connection is on npmjs.com under quickfn → Settings → Trusted publishing:

| Field | Value |
| --- | --- |
| Organization or user | `center4solution` |
| Repository | `quickfn` |
| Workflow filename | `publish.yml` |
| Allowed actions | `npm publish` |

If you rename the repository or the workflow file, delete the connection and add it again. A new connection expires unless it publishes a version within 2 days.

## Publish by hand

Only needed if GitHub Actions isn't available. Your npm account needs access to the package and two-factor authentication.

```bash
npm login
npm publish   # runs the build, tests and type checks first
```

## Troubleshooting

| Message | Fix |
| --- | --- |
| `Git working directory not clean` | Commit your changes first. If everything is committed, run `git add esm types`: on Windows the build changes the line endings of those files. |
| `npm` is not recognized | Install Node.js, then close VS Code completely and open it again. |
| `running scripts is disabled on this system` | In PowerShell, use `npm.cmd` instead of `npm`, or use Command Prompt. |
| The publish run says the version "is already on npm" | Bump the version with `npm version patch` and push again. |
| The publish run fails with `E401`, `E403`, `E404` or `ENEEDAUTH` | Check the trusted publishing settings above. |
