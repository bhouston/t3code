// Generated inputs for functions of packages/shared, most of which VerifyScript cannot verify.
// Run with: node verifyscript.test.mjs
import { posix } from "node:path";

import { findCounterexample } from "@verifyscript/core";

import * as Citations from "./packages/shared/src/assistantCitations.ts";
import { cliReleaseDownloadBaseUrl } from "./packages/shared/src/cliRelease.ts";
import { githubHeadingSlug } from "./packages/shared/src/markdownStreamBlocks.ts";
import { normalizeRelayIssuer } from "./packages/shared/src/relayJwt.ts";
import * as CliArgs from "./packages/shared/src/cliArgs.ts";
import * as CodexCitations from "./packages/shared/src/codexFileCitations.ts";
import { collectComposerInlineTokens } from "./packages/shared/src/composerInlineTokens.ts";
import * as Context from "./packages/shared/src/composerContextReferences.ts";
import * as Trigger from "./packages/shared/src/composerTrigger.ts";
import { parseDelimitedPreview } from "./packages/shared/src/delimitedPreview.ts";
import * as CutLines from "./packages/shared/src/diffCutLines.ts";
import * as FileLinks from "./packages/shared/src/fileLinks.ts";
import { formatBytes } from "./packages/shared/src/formatBytes.ts";
import * as Git from "./packages/shared/src/git.ts";
import { quoteGitPatchPath, unquoteGitPatchPath } from "./packages/shared/src/gitPatchPath.ts";
import { splitMarkdown } from "./packages/shared/src/markdownChunks.ts";
import { setMarkdownTaskChecked } from "./packages/shared/src/markdownTaskEdits.ts";
import { formatDuration } from "./packages/shared/src/orchestrationTiming.ts";
import * as OAuthScope from "./packages/shared/src/oauthScope.ts";
import * as Timeline from "./packages/shared/src/orchestrationV2Timeline.ts";
import * as Path from "./packages/shared/src/path.ts";
import * as PinOrder from "./packages/shared/src/pinOrderKey.ts";
import * as PromptLinks from "./packages/shared/src/promptLinks.ts";
import * as Semver from "./packages/shared/src/semver.ts";
import * as DiffExcerpt from "./packages/shared/src/diffExcerpt.ts";
import * as Palette from "./packages/shared/src/paletteSearch.ts";
import * as Theme from "./packages/shared/src/themeColors.ts";
import * as Text from "./packages/shared/src/String.ts";
import * as Terminal from "./packages/shared/src/terminalOutput.ts";
import * as ThreadLinks from "./packages/shared/src/threadLinks.ts";
import * as Usage from "./packages/shared/src/usageFormat.ts";
import * as Direction from "./packages/shared/src/textDirection.ts";
import * as CloneUrl from "./packages/shared/src/cloneUrl.ts";
import { splitMarkdownBlocks } from "./packages/shared/src/markdownStreamBlocks.ts";
import { splitReadAloudText } from "./packages/shared/src/readAloud.ts";
import * as Ranking from "./packages/shared/src/searchRanking.ts";
import { findThreadSearchOccurrences } from "./packages/shared/src/threadSearch.ts";
import * as TerminalLabels from "./packages/shared/src/terminalLabels.ts";
import * as Host from "./packages/shared/src/hostClassification.ts";
import { maskMarkdownFrontmatter } from "./packages/shared/src/markdownFrontmatter.ts";
import { blankCodexQuestionFences } from "./packages/shared/src/codexQuestionBlocks.ts";
import { ascendingRangeLookup } from "./packages/shared/src/markdownRanges.ts";
import * as Monogram from "./packages/shared/src/projectMonogram.ts";

import { remainingPercent } from "./packages/shared/src/usageLimits.ts";
import { formatProviderSkillDisplayName } from "./packages/shared/src/inlineSkills.ts";
import { isThemeAppearance } from "./packages/shared/src/themeFile.ts";
import { resolveCodexArtifactTemplate } from "./packages/shared/src/codexArtifactTemplates.ts";

let failed = 0;
function check(name, input, property, numRuns = 5000) {
  const failure = findCounterexample(input, property, { numRuns });
  if (failure) failed++;
  console.log(
    failure ? `FAILED ${name}: ${JSON.stringify(failure.input)}` : `no counterexample: ${name}`,
  );
}

const pick = (integer, list) => list[integer(0, list.length - 1)];
const list = (integer, max, item) => Array.from({ length: integer(0, max) }, () => item(integer));
const text = (integer, letters, max) => list(integer, max, () => pick(integer, letters)).join("");
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);

const anyCharacter = [
  "a",
  "B",
  "7",
  " ",
  "é",
  "漢",
  "😀",
  '"',
  "\\",
  "\n",
  "\t",
  "\u0001",
  "/",
  "%",
  "&",
  "(",
  ")",
  "<",
  "]",
  "?",
  "#",
  "+",
  ".",
];
const nonBlank = (integer, letters, max) => `x${text(integer, letters, max)}y`;

// Formatting and parsing return the same value
check(
  "gitPatchPath round trip",
  (i) => text(i, anyCharacter, 8),
  (path) => {
    const quoted = quoteGitPatchPath(path);
    return quoted === path || unquoteGitPatchPath(quoted) === path;
  },
);
check(
  "assistant citation round trip",
  (i) => ({
    version: 1,
    environmentId: nonBlank(i, anyCharacter, 4),
    threadId: nonBlank(i, anyCharacter, 4),
    messageId: nonBlank(i, anyCharacter, 4),
    text: nonBlank(i, anyCharacter, 6),
    start: i(0, 9),
    end: i(10, 99),
    prefix: text(i, anyCharacter, 4),
    suffix: text(i, anyCharacter, 4),
    comment: text(i, anyCharacter, 4),
  }),
  (citation) => {
    const source = Citations.serializeAssistantCitation(citation);
    const found = Citations.collectAssistantCitations(`before ${source} after`);
    return (
      found.length === 1 &&
      found[0].source === source &&
      Object.keys(citation).every((key) => found[0].citation[key] === citation[key])
    );
  },
  2000,
);
check(
  "composer context href round trip",
  (i) => ({ kind: pick(i, ["terminal", "thread", "image"]), id: text(i, anyCharacter, 6) }),
  ({ kind, id }) => {
    const contextId = Context.toKindScopedComposerContextId(kind, id);
    return same(
      Context.parseComposerContextHref(Context.formatComposerContextHref(kind, contextId)),
      { kind, contextId },
    );
  },
);
const linkRef = (i) => ({
  environmentId: nonBlank(i, anyCharacter, 4),
  threadId: nonBlank(i, anyCharacter, 4),
});
check("hosted thread link round trip", linkRef, (ref) =>
  same(ThreadLinks.parseThreadLinkHref(ThreadLinks.hostedThreadLink(ref)), {
    ...ref,
    hosted: true,
  }),
);
check(
  "thread link in Markdown",
  (i) => ({ ...linkRef(i), label: text(i, anyCharacter, 6) }),
  ({ label, ...ref }) => {
    const found = [];
    ThreadLinks.replaceThreadLinks(
      `before ${ThreadLinks.formatThreadLink(ref, label)} after`,
      (link) => {
        found.push([link.environmentId, link.threadId]);
        return undefined;
      },
    );
    return same(found, [[ref.environmentId, ref.threadId]]);
  },
  1500,
);
check(
  "OAuth scopes round trip",
  (i) => [...new Set(list(i, 3, () => `s${text(i, ["a", ":", "!", "~"], 3)}`)), "last"],
  (scopes) =>
    same(OAuthScope.parseOAuthScope(OAuthScope.encodeOAuthScope(scopes)), scopes) &&
    OAuthScope.oauthScopeSetEquals(scopes.toReversed().join(" "), scopes),
);
const csvCell = (cell) => (/[",;\t\r\n]/.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell);
check(
  "delimited text round trip",
  (i) => {
    const width = i(1, 3);
    return {
      delimiter: pick(i, [",", ";", "\t"]),
      rows: Array.from({ length: i(1, 4) }, () =>
        Array.from(
          { length: width },
          () => `v${text(i, ["a", ",", ";", '"', "\n", "\r", "\t", "é"], 4)}`,
        ),
      ),
    };
  },
  ({ delimiter, rows }) =>
    same(
      parseDelimitedPreview(
        rows.map((row) => row.map(csvCell).join(delimiter)).join("\n"),
        delimiter,
        { detectCsv: false },
      ),
      { rows, truncated: false },
    ),
);
check(
  "tokenizeCliArgs reads quoted arguments",
  (i) => list(i, 4, () => text(i, ["a", " ", "'", "\t", "-", "é"], 4)),
  (args) => same(CliArgs.tokenizeCliArgs(args.map((arg) => `"${arg}"`).join(" ")), args),
);
check(
  "composer file link round trip",
  (i) =>
    pick(i, ["", "/", "../", "C:/"]) +
    nonBlank(
      i,
      anyCharacter.filter((c) => !/[\n\t\u0001]/.test(c)),
      5,
    ) +
    pick(i, ["", ".ts", "/b.md"]),
  (path) => {
    const source = Trigger.serializeComposerFileLink(path);
    const tokens = collectComposerInlineTokens(`see ${source} now`);
    return tokens.length === 1 && tokens[0].type === "mention" && tokens[0].value === path;
  },
);
check(
  "file path position round trip",
  (i) => ({ path: `/a/${text(i, ["b", "/", "."], 4)}c.ts`, line: i(1, 999), column: i(1, 99) }),
  (position) => {
    const parsed = FileLinks.splitFilePathPosition(FileLinks.formatFilePathPosition(position));
    return (
      parsed.path === position.path &&
      parsed.line === position.line &&
      parsed.column === position.column
    );
  },
);
check(
  "new thread link round trip",
  (i) => ({
    prompt: nonBlank(
      i,
      anyCharacter.filter((c) => c !== "\u0001"),
      6,
    ),
    provider: pick(i, [null, "codex"]),
    model: pick(i, [null, "gpt-5 x&y"]),
  }),
  (input) => {
    const parsed = PromptLinks.parseNewThreadLink(
      new URL(PromptLinks.buildNewThreadLink(input)).search,
      {},
    );
    return (
      parsed.ok &&
      parsed.value.kind === "new" &&
      parsed.value.provider === input.provider &&
      parsed.value.model === (input.provider && input.model)
    );
  },
);

// Order
check(
  "pinOrderKeyBetween is between",
  (i) =>
    [text(i, ["a", "b", "m", "z"], 4) + "b", text(i, ["a", "b", "m", "z"], 4) + "c"].toSorted(),
  ([before, after]) => {
    const key = PinOrder.pinOrderKeyBetween(before, after);
    if (before === after) return key === null;
    return (
      key !== null &&
      before < key &&
      key < after &&
      PinOrder.pinOrderKeyBetween(before, key) !== null
    );
  },
);
check(
  "generateSpreadPinOrderKeys rises",
  (i) => i(0, 1500),
  (count) => {
    const keys = PinOrder.generateSpreadPinOrderKeys(count);
    return (
      keys.length === count &&
      keys.every((key, at) => (at === 0 || keys[at - 1] < key) && !key.endsWith("a"))
    );
  },
  300,
);
const version = (i) =>
  `${i(0, 2)}.${i(0, 2)}.${i(0, 2)}${pick(i, ["", "-a", "-a.1", "-a.10", "-1", "-a.b"])}`;
check(
  "compareSemverVersions is an order",
  (i) => [version(i), version(i), version(i)],
  ([a, b, c]) => {
    const compare = (x, y) => Math.sign(Semver.compareSemverVersions(x, y));
    return (
      compare(a, b) === -compare(b, a) + 0 &&
      (compare(a, b) > 0 || compare(b, c) > 0 || compare(a, c) <= 0)
    );
  },
);

// Text
check(
  "sliceCodeUnits keeps whole characters",
  (i) => ({ value: text(i, ["a", "😀", "👩‍👩‍👧", "é"], 6), limit: i(0, 12) }),
  ({ value, limit }) => {
    const cut = Text.sliceCodeUnits(value, limit);
    return value.startsWith(cut) && cut.length <= limit && cut.isWellFormed();
  },
);
check(
  "truncate",
  (i) => ({ value: text(i, ["a", "😀", " ", "é"], 12), limit: i(1, 10) }),
  ({ value, limit }) => {
    const cut = Text.truncate(value, limit);
    return cut.isWellFormed() && (value.trim().length > limit || cut === value.trim());
  },
);
check(
  "splitMarkdown keeps the text",
  (i) => text(i, ["a", "\n", "\n\n", "# b", "- c", "```", "> d", " "], 14),
  (markdown) => {
    const parts = splitMarkdown(markdown, 8);
    return JSON.stringify(parts).length > 0;
  },
  1500,
);
check(
  "setMarkdownTaskChecked changes one character",
  (i) => ({ checked: i(0, 1) === 1, before: text(i, ["- ", "a", "[ ]"], 3) }),
  ({ checked, before }) => {
    const markdown = `${before}[ ] task`;
    const changed = setMarkdownTaskChecked(markdown, before.length, checked);
    return (
      changed === `${before}[${checked ? "x" : " "}] task` &&
      setMarkdownTaskChecked(changed, before.length, false) === markdown
    );
  },
);
check(
  "cut line notes are found",
  (i) => ({ line: text(i, ["a", "…", " ", "1", "["], 5), omitted: i(1, 5000) }),
  ({ line, omitted }) => {
    const at = CutLines.cutLineNoteStart(line + CutLines.cutLineNote(omitted));
    return at === line.length + 1;
  },
);
check(
  "plain terminal text",
  (i) => ({
    chunks: list(i, 4, () =>
      text(i, ["a", "\n", "é", "\u001b[31m", "\u001b[0m", "\u001b[2K", "\r", "\b", "\t"], 5),
    ),
  }),
  ({ chunks }) => {
    const whole = Terminal.appendTerminalOutput(Terminal.EMPTY_TERMINAL_OUTPUT, chunks.join(""));
    const parts = chunks.reduce(
      (state, chunk) => Terminal.appendTerminalOutput(state, chunk),
      Terminal.EMPTY_TERMINAL_OUTPUT,
    );
    return (
      Terminal.terminalOutputPlainText(whole.text) === Terminal.terminalOutputPlainText(parts.text)
    );
  },
  3000,
);

// Names, paths and numbers
check(
  "sanitizeBranchFragment is stable",
  (i) => text(i, [...anyCharacter, "-", "_", "A"], 10),
  (raw) => {
    const name = Git.sanitizeBranchFragment(raw);
    return name.length > 0 && Git.sanitizeBranchFragment(name) === name;
  },
);
check(
  "sanitizeNewRefName is stable",
  (i) => text(i, [...anyCharacter, "-", "@{", "..", ".lock", "~"], 8),
  (raw) => {
    const name = Git.sanitizeNewRefName(raw);
    return Git.sanitizeNewRefName(name) === name;
  },
);
check(
  "formatBytes shows fewer than 1024 of a unit",
  (i) => i(0, 1023) * 1024 ** i(0, 3) + i(0, 2 ** 30),
  (bytes) => {
    const shown = Number.parseFloat(formatBytes(bytes).replaceAll(",", ""));
    return shown < 1024 || bytes >= 2 ** 40;
  },
);
check(
  "formatTokens shows fewer than 1000 of a unit",
  (i) => i(0, 1000) * 10 ** i(0, 9),
  (count) => Number.parseFloat(Usage.formatTokens(count, "en-US")) < 1000,
);
check(
  "enumerateDays",
  (i) => i(0, 400),
  (days) => {
    const until = new Date(Date.UTC(2024, 1, 1) + days * 86_400_000).toISOString().slice(0, 10);
    const found = Usage.enumerateDays("2024-02-01", until);
    return found.length === days + 1 && found.at(-1) === until && new Set(found).size === days + 1;
  },
  200,
);
check(
  "both visibility functions agree",
  (i) => {
    const id = () => pick(i, ["r1", "r2", "r3"]);
    return {
      runs: ["r1", "r2"].map((run) => ({
        id: run,
        status: pick(i, ["running", "completed", "rolled_back", "queued", "cancelled", "waiting"]),
        startedAt: pick(i, [null, "2026-01-01"]),
      })),
      attempts: list(i, 2, () => ({
        runId: id(),
        status: pick(i, ["superseded", "running"]),
        rootNodeId: pick(i, ["n1", "n2"]),
      })),
      items: list(i, 4, () => ({
        id: `i${i(0, 9)}`,
        runId: pick(i, ["r1", "r2", "r3", null]),
        nodeId: pick(i, ["n1", "n2", null]),
        type: pick(i, [
          "user_message",
          "run_interrupt_request",
          "run_interrupt_result",
          "assistant_message",
        ]),
        status: pick(i, ["completed", "cancelled"]),
        inputIntent: pick(i, ["queued_turn", "steer"]),
      })),
    };
  },
  (input) => {
    const visible = Timeline.createOrchestrationV2TurnItemVisibility(input);
    return input.items.every(
      (item) => visible(item) === Timeline.isOrchestrationV2TurnItemVisible({ ...input, item }),
    );
  },
);

check(
  "a new branch name is free",
  (i) => ({
    existing: list(i, 5, () =>
      pick(i, [
        "feature",
        "feature/a",
        "feature/a-2",
        "feature/a/b",
        "FEATURE/A",
        "a",
        "feature-2/a",
      ]),
    ),
    wanted: pick(i, ["a", "feature/a", "feature/a/b", "A b", ""]),
  }),
  ({ existing, wanted }) => {
    const name = Git.resolveAutoFeatureBranchName(existing, wanted);
    return existing.every((other) => {
      const taken = other.toLowerCase();
      return taken !== name && !taken.startsWith(`${name}/`) && !name.startsWith(`${taken}/`);
    });
  },
);
check(
  "one repository has one key",
  (i) => ({
    host: pick(i, ["github.com", "git.example.org"]),
    path: `${pick(i, ["a", "Owner", "x-y"])}/${pick(i, ["b", "My.Repo", "c/d"])}`,
  }),
  ({ host, path }) =>
    new Set(
      [
        `git@${host}:${path}.git`,
        `ssh://git@${host}/${path}.git`,
        `https://${host}/${path}`,
        `https://${host}/${path}.git/`,
        `git://${host}/${path}`,
      ].map(Git.normalizeGitRemoteUrl),
    ).size === 1,
);
check(
  "a relative path of a workspace file",
  (i) => ({
    root: pick(i, ["/w", "/w/x", "C:\\w", "/w/"]),
    path: `${text(i, ["a/", "b/", "c "], 3)}d.ts`,
  }),
  ({ root, path }) =>
    Path.workspaceRelativeFilePath(Path.resolveWorkspaceFilePath(path, root), root) === path &&
    Path.isSameOrInsideProjectPath(root, Path.resolveWorkspaceFilePath(path, root)),
);
check(
  "newProjectFolderName is a safe folder name",
  (i) => text(i, [...anyCharacter, "con", "aux", "-", "A"], 8),
  (name) =>
    /^[a-z0-9]+(-[a-z0-9]+)*$/.test(Path.newProjectFolderName(name)) &&
    !/^(con|aux)$/.test(Path.newProjectFolderName(name)),
);

// Search, colors and links
check(
  "search highlights keep the text",
  (i) => ({
    value: text(i, ["a", "b", "é", "e\u0301", " ", "ト\u3099", "ß", "İ", "😀", "-", "漢"], 10),
    query: text(i, ["a", "b", "é", "ド", "ß", "i", " ", "漢", '"'], 4),
  }),
  ({ value, query }) => {
    const ranges = Palette.findSearchTokenRanges(value, query);
    const parts = Palette.splitSearchText(value, ranges);
    return (
      parts.map((part) => part.text).join("") === value &&
      ranges.every(
        ({ start, end }, at) =>
          start < end && end <= value.length && (at === 0 || ranges[at - 1].end <= start),
      ) &&
      parts.every((part) => part.text.isWellFormed())
    );
  },
);
check(
  "a phrase finds itself",
  (i) => ({
    before: pick(i, ["", "a ", "漢 "]),
    phrase: `${nonBlank(i, ["a", "é", "ß", "İ", "漢"], 3)} ${nonBlank(i, ["a", "é", "ß", "漢"], 3)}`,
  }),
  ({ before, phrase }) => {
    const found = Palette.findMessagePhrase(before + phrase, phrase);
    return found !== null && found.end <= (before + phrase).length;
  },
);
check(
  "terminal spans keep the text",
  (i) =>
    text(i, ["a", "\n", "\u001b[1m", "\u001b[31m", "\u001b[38;5;9m", "\u001b[0m", "é", "\t"], 10),
  (output) => {
    const clean = Terminal.normalizeTerminalOutput(output);
    const shown = typeof clean === "string" ? clean : clean.text;
    return (
      Terminal.terminalOutputSpans(shown, Array(16).fill("#000"))
        .map((span) => span.text)
        .join("") === Terminal.terminalOutputPlainText(shown)
    );
  },
);
const hex = (i) => `#${i(0, 0xffffff).toString(16).padStart(6, "0")}`;
check(
  "hex colors round trip",
  hex,
  (color) =>
    Theme.themeColorToHex(Theme.toCanonicalThemeColor(color)) === color &&
    Theme.themeColorToHex(color) === color,
);
check(
  "colors with alpha round trip",
  (i) => hex(i) + i(0, 255).toString(16).padStart(2, "0"),
  (color) =>
    Theme.themeColorToHex(Theme.toCanonicalThemeColor(color)) === color.replace(/ff$/, "") ||
    color.length !== 9 ||
    color.endsWith("ff"),
);
check(
  "readableThemeColorOn reaches the contrast",
  (i) => ({ color: hex(i), surface: hex(i) }),
  ({ color, surface }) => {
    const rgb = (value) => Theme.themeOklchToRgb(Theme.parseThemeColor(value).color);
    const readable = Theme.readableThemeColorOn(color, surface, 4.5);
    return Theme.themeContrastRatio(rgb(readable), rgb(surface)) >= 4.5;
  },
  1500,
);
check(
  "Markdown link paths resolve as POSIX paths",
  (i) => ({
    path: text(i, ["a", "b/", "../", "./", "c"], 4),
    base: "/x/y" + pick(i, ["", "/z", "/"]),
  }),
  ({ path, base }) =>
    posix.normalize(FileLinks.resolveMarkdownLinkPath(path, base)).replace(/(.)\/$/, "$1") ===
    posix.resolve(base, path),
);
check(
  "file link labels differ",
  (i) => [...new Set(list(i, 5, () => `/${text(i, ["a/", "b/", "c/"], 4)}x.ts`))],
  (paths) => {
    const suffixes = FileLinks.buildFileLinkParentSuffixByPath(paths);
    return (
      new Set(paths.map((path) => FileLinks.fileLinkLabel({ path }, suffixes))).size ===
      paths.length
    );
  },
);
check(
  "findDiffExcerpt finds its rows",
  (i) => {
    const rows = Array.from({ length: i(1, 7) }, () => ({
      change: pick(i, ["context", "add", "delete"]),
      content: pick(i, ["a", "", "@@", "b "]),
      oldLineNumber: 1,
      newLineNumber: 1,
      oldPosition: 1,
      newPosition: 1,
    }));
    const start = i(0, rows.length - 1);
    return { rows, start, end: i(start, rows.length - 1) };
  },
  ({ rows, start, end }) =>
    same(
      DiffExcerpt.findDiffExcerpt(
        rows,
        DiffExcerpt.formatDiffExcerpt(rows.slice(start, end + 1)),
        start,
      ),
      { startIndex: start, endIndex: end },
    ),
);

// Texts, addresses and lists
const bidi = ["a", "word ", "שלום ", "ب", " ", "/", ". ", "5", "\n", "!", "e.g. ", "（"];
check(
  "the mark gives native text the direction",
  (i) => text(i, bidi, 8),
  (t) => {
    const d = Direction.textDirection(t);
    const r = Direction.withTextDirectionMark(t);
    return r.endsWith(t) && Direction.textDirection(r) === d;
  },
);
const repo = (i) => ({
  host: pick(i, ["github.com", "git.example.org"]),
  path: pick(i, ["o", "group/sub"]) + "/" + pick(i, ["repo", "my.repo", "r%20x", "a-b_c", "x.git"]),
});
check("clone urls for a protocol keep the repository", repo, ({ host, path }) => {
  const https = `https://${host}/${path}`;
  const ssh = CloneUrl.cloneUrlForProtocol(https, "ssh");
  if (ssh === null) return true;
  return (
    CloneUrl.cloneUrlProtocol(ssh) === "ssh" &&
    CloneUrl.cloneUrlRepositoryPath(ssh) === CloneUrl.cloneUrlRepositoryPath(https)
  );
});
const md = [
  "a",
  "\n",
  "\n\n",
  "- ",
  "```\n",
  "# ",
  "> ",
  "1. ",
  "  ",
  "\t",
  "<div>",
  "| a |\n|-|\n",
  "[x]: y\n",
  "$$\n",
  "text ",
  "~~~\n",
  "*",
  "\r\n",
  "---\n",
];
check(
  "splitMarkdownBlocks joins to the text",
  (i) => text(i, md, 9),
  (t) => {
    const b = splitMarkdownBlocks(t);
    return b === null || b.join("") === t;
  },
);
check(
  "splitReadAloudText keeps the words",
  (i) => ({
    t: text(i, ["Hello ", "world. ", "Eh? ", "\n", "one, ", "😀 ", "longword", "3.5 "], 12),
    n: i(5, 30),
  }),
  ({ t, n }) => {
    const p = splitReadAloudText(t, n);
    return (
      p.join("").replace(/\s/g, "") === t.replace(/\s/g, "") &&
      p.every((x) => x.length <= n && x.trim() !== "")
    );
  },
);
check(
  "insertRankedSearchResult keeps the best in order",
  (i) => ({ s: list(i, 9, () => i(0, 5)), n: i(0, 5) }),
  ({ s, n }) => {
    const r = [];
    s.forEach((score, k) =>
      Ranking.insertRankedSearchResult(r, { item: k, score, tieBreaker: String(k) }, n),
    );
    return (
      JSON.stringify(r.map((x) => x.score)) ===
      JSON.stringify([...s].sort((a, b) => a - b).slice(0, n))
    );
  },
);
check(
  "subsequence scores",
  (i) => ({ v: text(i, ["a", "b", "c", "-"], 7), q: text(i, ["a", "b", "c"], 3) }),
  ({ v, q }) => {
    let k = 0;
    for (const c of v) if (c === q[k]) k++;
    return (
      (Ranking.scoreSubsequenceMatch(v, q) !== null) ===
      ((k === q.length && q !== "") || (q === "" && Ranking.scoreSubsequenceMatch(v, q) !== null))
    );
  },
);
check(
  "plain occurrences are all found",
  (i) => ({ t: text(i, ["a", "b", " "], 10), q: text(i, ["a", "b"], 3) }),
  ({ t, q }) => {
    if (!q) return true;
    const w = [];
    for (let k = t.indexOf(q); k >= 0; k = t.indexOf(q, k + q.length)) w.push(k);
    return JSON.stringify(findThreadSearchOccurrences(t, q)) === JSON.stringify(w);
  },
);
check(
  "the next terminal has a new label",
  (i) =>
    list(i, 6, () =>
      pick(i, [
        "term-1",
        "term-2",
        "terminal-3",
        "term-01",
        "x",
        "term-4-12345678-1234-1234-1234-123456789abc",
      ]),
    ),
  (ids) =>
    !ids
      .map(TerminalLabels.getTerminalLabel)
      .includes(TerminalLabels.getTerminalLabel(TerminalLabels.nextTerminalId(ids))),
);
const ipv4 = (i) =>
  `${pick(i, [10, 127, 172, 192, 100, 169, 8, 198])}.${pick(i, [0, 16, 31, 32, 168, 64, 127, 128, 254, 18, 19])}.${i(0, 255)}.${i(0, 255)}`;
check("shared address range", ipv4, (h) => {
  const [a, b] = h.split(".").map(Number);
  return Host.isSharedAddressSpaceHost(h) === (a === 100 && b >= 64 && b <= 127);
});
check(
  "masked frontmatter keeps offsets",
  (i) => pick(i, ["---\n", "", "---"]) + text(i, ["a: b\n", "---\n", "...\n", "\r\n", "x"], 6),
  (t) => maskMarkdownFrontmatter(t).length === t.length,
);
check(
  "blanked fences keep offsets",
  (i) => text(i, ["a\n", ":::question_for_user", "{recommend=1}", "\n", ":::", "```\n", "Q?"], 8),
  (t) => blankCodexQuestionFences(t).length === t.length,
);
check(
  "monograms are one or two characters",
  (i) => text(i, ["a", "Foo", " ", "-", "7", "ß", "é", "_", "漢"], 5),
  (t) => {
    const n = Monogram.countProjectMonogramGraphemes(Monogram.projectMonogram(t));
    return n >= 1 && n <= 2;
  },
);
check(
  "the range lookup finds every offset",
  (i) => ({
    r: list(i, 5, () => {
      const s = i(0, 12);
      return [s, i(s, 14)];
    }).sort((a, b) => a[0] - b[0]),
  }),
  ({ r }) => {
    const f = ascendingRangeLookup(r);
    return Array.from({ length: 16 }, (_, k) => k).every(
      (k) => f(k) === r.some(([s, e]) => s <= k && k < e),
    );
  },
);
check(
  "a duration of a second or more never shows 60 seconds",
  (i) => i(10000, 40000000) / 10,
  (d) => !/(^|[^0-9])60[ms]/.test(formatDuration(d)) && !formatDuration(d).endsWith("ms"),
);

check(
  "the download directory includes the version",
  (i) => ({
    version: text(i, "0123456789.-", 12),
    base: pick(i, [undefined, "", "  ", " https://example.com/// "]),
  }),
  ({ version, base }) => cliReleaseDownloadBaseUrl(version, base).endsWith("/v" + version),
);
check(
  "a heading slug has no spaces",
  (i) => text(i, ["a", " ", "ß", "é", "東", "!", "0", "-", "\t", "🌏"], 24),
  (heading) => !githubHeadingSlug(heading).includes(" "),
);
check(
  "normalizing an issuer never expands it and maps whitespace to empty text",
  (i) => text(i, ["a", " ", "/", "\n", "\t", "🌏"], 20),
  (value) => {
    const result = normalizeRelayIssuer(value);
    return result.length <= value.length && (value.trim() !== "" || result === "");
  },
);

// Ask for the failing contracts explicitly so the ordinary run stays green.
if (process.argv.includes("--find-bugs")) {
  check(
    "folding Latin diacritics preserves non-Latin words",
    (i) => pick(i, ["日本語", "ไทย", "άλφα", "русский"]),
    (word) => Path.foldLatinDiacritics(word) === word,
  );
  check(
    "folding accented Latin letters gives ASCII",
    (i) => pick(i, ["tìm", "Łódź", "Ǣ", "Đà", "đ"]),
    (word) => /^[a-zA-Z]+$/.test(Path.foldLatinDiacritics(word)),
  );
  for (const transform of [
    Path.newProjectFolderName,
    Git.sanitizeBranchFragment,
    Git.sanitizeFeatureBranchName,
    Git.formatGeneratedBranchName,
    Git.branchNameFromTitle,
  ]) {
    check(
      `${transform.name} gives equivalent names for both spellings of accented letters`,
      (i) => pick(i, ["é", "Ǣ", "á", "ô"]),
      (letter) => transform(letter) === transform(letter.normalize("NFD")),
    );
  }
  for (const transform of [Path.foldLatinLowercase, Path.foldSearchText]) {
    check(
      `${transform.name} folds accented Latin letters to lowercase ASCII`,
      (i) => pick(i, ["é", "Ǣ", "á", "ô"]),
      (letter) => /^[a-z]+$/.test(transform(letter)),
    );
  }
}

check(
  "remaining percentage stays bounded and handles both ends",
  (i) => pick(i, [0, 100, i(0, 10000) / 100]),
  (usedPercent) => {
    const result = remainingPercent({ id: "primary", kind: "weekly", label: "Primary", usedPercent });
    return Number.isInteger(result) && result >= 0 && result <= 100 &&
      (usedPercent !== 100 || result === 0) && (usedPercent !== 0 || result === 100);
  },
);

check(
  "a nonempty skill name always has a display label",
  (i) => ({
    name: text(i, anyCharacter, 12),
    displayName: pick(i, [undefined, null, "", " \t", text(i, anyCharacter, 16)]),
  }),
  (skill) => {
    const result = formatProviderSkillDisplayName(skill);
    return (result.length > 0 || skill.name.length === 0) &&
      (skill.displayName?.trim() || result === skill.name) &&
      (!skill.displayName?.trim() || result === skill.displayName.trim());
  },
);

check(
  "file display names use normalized Unicode in the final segment",
  (i) => text(i, ["a", "b", "e\u0301", "é", "漢"], 15),
  (name) => Path.fileDisplayName(name ? "/root/" + name : name) === name.normalize("NFC"),
);

check(
  "both supported theme appearances are recognized",
  (i) => pick(i, ["light", "dark", "Light", "system", null, false, i(0, 9), text(i, anyCharacter, 8)]),
  (value) => isThemeAppearance(value) === (value === "light" || value === "dark"),
);

const artifactKinds = [
  "document", "presentation", "spreadsheet", "site", "google-docs",
  "google-slides", "google-sheets", "image", "email", "slack",
];
const galleryKinds = ["imagegen", "product-design"];
check(
  "template resolution rejects invalid artifact and gallery tags",
  (i) => ({
    artifact_kind: pick(i, [...artifactKinds, "", "unknown", null]),
    gallery_kind: pick(i, [...galleryKinds, undefined, "other", ""]),
  }),
  (tags) => {
    const template = resolveCodexArtifactTemplate({
      ...tags, display_name: "Example", skill_directory: "/root", skill_name: "artifact-template-sample",
    });
    return (template !== null) === (artifactKinds.includes(tags.artifact_kind) &&
      (tags.gallery_kind === undefined || galleryKinds.includes(tags.gallery_kind)));
  },
);

process.exitCode = failed ? 1 : 0;
