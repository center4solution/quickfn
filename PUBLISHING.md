# Publishing quickfn to npm

You do this once, from your own computer, because it uses your npm account.

## 1. One-time setup

1. Install Node.js 18 or newer from https://nodejs.org (it includes npm). Check: `node -v` and `npm -v`.
2. Create a free account at https://www.npmjs.com/signup and verify your email.
3. Turn on two-factor authentication (npmjs.com → your avatar → Account → Two-Factor Authentication). npm requires it for publishing.

## 2. Check the package

Open a terminal in this folder (the one with `package.json`) and run:

```bash
npm test            # should end with "fail 0"
npm run test:types  # should print no errors
npm pack --dry-run  # lists the 28 files that will be published
```

Before the first publish, check that the name is still free:

```bash
npm view quickfn    # "404 Not Found" means it's free
```

Optional: add your name to `package.json` before publishing:

```json
"author": "Your Name"
```

## 3. Publish

```bash
npm login           # opens the browser to sign in
npm publish         # runs the tests first, then uploads
```

When it finishes, the package is live at https://www.npmjs.com/package/quickfn and anyone can run `npm install quickfn`.

## 4. Releasing updates later

1. Change the code and run `npm test`.
2. Describe the change in `CHANGELOG.md`, then bump the version:
   - `npm version patch` for bug fixes (1.0.0 → 1.0.1)
   - `npm version minor` for new functions (1.0.0 → 1.1.0)
   - `npm version major` for breaking changes (1.0.0 → 2.0.0)
3. Run `npm publish`.

A published version can never be uploaded again with the same number. You can only remove a version within 72 hours (`npm unpublish quickfn@1.0.1`), so always run the tests first.

## Troubleshooting

| Message | Fix |
| --- | --- |
| `403 Forbidden ... You do not have permission to publish "quickfn"` | Someone took the name. Change `"name"` in package.json (for example to `@your-username/quickfn`) and publish with `npm publish --access public`. |
| `E401 Unable to authenticate` / `need auth` | Run `npm login` again. |
| `EOTP` / one-time password required | Enter the code from your authenticator app, or run `npm publish --otp=123456`. |
| `cannot publish over the previously published versions` | Bump the version with `npm version patch` first. |
