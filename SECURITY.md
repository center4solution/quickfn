# Security policy

## Supported versions

Fixes go into the latest version on npm. Please update to it before reporting a problem.

## Report a problem

Please don't open a public issue for a security problem. [Report it privately on GitHub](https://github.com/center4solution/quickfn/security/advisories/new) instead, and include:

- the quickfn version, and your Node.js or browser version
- a short piece of code that shows the problem
- what an attacker could do with it

Bugs that aren't about security can go in the [public issues](https://github.com/center4solution/quickfn/issues).

## Check that a download is genuine

Versions from 1.0.1 on are published by [GitHub Actions](https://github.com/center4solution/quickfn/actions) with npm provenance, which links each one to the commit it was built from. In a project that has quickfn installed, run:

```bash
npm audit signatures
```
