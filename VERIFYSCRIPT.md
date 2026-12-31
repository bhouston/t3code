# VerifyScript contracts

This branch adds VerifyScript contracts to T3 Code. Check them with VerifyScript 0.0.24:

```sh
pnpm install --frozen-lockfile
pnpm verify
```

The check verifies the contracts of 254 functions and ends with no diagnostics. Its count of 260 includes 6 functions without a claim. The check takes a few minutes.

The contracts are in the JSDoc comments of `packages/shared/src`. They describe paths, Markdown links and code fences, Git remotes and branch names, release versions, composer triggers, citations, the search in the command palette, keyboard shortcuts, pinned order keys and usage figures. `verifyscript.tsconfig.json` lists the files that the check reads.

The type `int` comes from `@verifyscript/core`, is only a type and leaves no trace at run time.

`node verifyscript.test.mjs` calls more functions of the same folder with generated inputs. These tests prove nothing.
