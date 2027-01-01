# VerifyScript contracts

This branch adds VerifyScript contracts to T3 Code. Check them with VerifyScript 0.0.25.

```sh
pnpm install --frozen-lockfile
pnpm verify
```

The three checks verify contracts on 259 functions. Their combined count of 265 includes 6 functions without a claim.

The contracts are in the JSDoc comments of `packages/shared/src`. They describe paths, Markdown links and code fences, Git remotes and branch names, release versions, composer triggers, citations, the search in the command palette, keyboard shortcuts, pinned order keys, usage figures, heading slugs and relay configuration text. `verifyscript.tsconfig.json` lists the files in the first check. The second checks `cliRelease.ts` and `semver.ts` with `verifyscript.release.json`. The third checks `mobileTheme.ts` with `verifyscript.theme.json`. Separate checks keep writes to unrelated dictionaries in the app out of the proofs. Each function counts once.

The type `int` comes from `@verifyscript/core`, is only a type and leaves no trace at run time.

`node verifyscript.test.mjs` checks 56 properties with generated inputs. A passing run does not prove the properties.

Use `node verifyscript.test.mjs --find-bugs` to include nine failing properties for two accent handling bugs. The command exits with status 1. Folding Latin accents removes an accent from the Greek word `άλφα`. Folding `Ǣ` leaves a non-ASCII letter and gives a different project folder and branch name from the equivalent spelling `Æ` followed by a combining macron.
