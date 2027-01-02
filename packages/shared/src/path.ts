/**
 * @ensures letterColonSeparator: result === (value.length >= 2 && ((value.charCodeAt(0) >= 65 && value.charCodeAt(0) <= 90) || (value.charCodeAt(0) >= 97 && value.charCodeAt(0) <= 122)) && value[1] === ":" && (value.length === 2 || value[2] === "/" || value[2] === "\\"))
 * @ensures posixPathsAreNot: implies(value.startsWith("/"), !result)
 */
export function isWindowsDrivePath(value: string): boolean {
  return /^[a-zA-Z]:([/\\]|$)/.test(value);
}

/** Git Bash, which runs Claude Code's Bash tool on Windows, writes `C:\x` as `/c/x`. */
export function gitBashPathToWindows(path: string): string {
  return path.replace(/^\/([a-zA-Z])(?:\/|$)/, (_, drive: string) => `${drive.toUpperCase()}:/`);
}

/** @ensures result === (value.length >= 2 && value[0] === "\\" && value[1] === "\\") */
export function isUncPath(value: string): boolean {
  return value.startsWith("\\\\");
}

/**
 * Windows treats `/` and `\` alike, so any two leading separators name a UNC
 * or device path. Touching one makes Windows sign in to that host with the
 * user's NTLM credentials, so agent-authored paths must not reach one.
 * @ensures twoSeparatorsOfEitherKind: result === (value.length >= 2 && (value[0] === "/" || value[0] === "\\") && (value[1] === "/" || value[1] === "\\"))
 */
export function isNetworkPath(value: string): boolean {
  return /^[\\/]{2}/.test(value);
}

/**
 * A `\\wsl.localhost\<distro>` or `\\wsl$\<distro>` share: a WSL distro's files seen from Windows over 9P.
 * @ensures implies(value === "\\\\wsl.localhost\\Ubuntu\\home" || value === "\\\\wsl$\\Ubuntu", result) && implies(value === "/home/ada" || value === "C:\\repo", !result)
 * @ensures implies(value === "", !result)
 */
export function isWslSharePath(value: string): boolean {
  return /^[\\/]{2}(?:[?.][\\/]UNC[\\/])?wsl(?:\.localhost|\$)[\\/]/i.test(value.trim());
}

/** @ensures uncOrDrive: result === (value.startsWith("\\\\") || (value.length >= 2 && ((value.charCodeAt(0) >= 65 && value.charCodeAt(0) <= 90) || (value.charCodeAt(0) >= 97 && value.charCodeAt(0) <= 122)) && value[1] === ":" && (value.length === 2 || value[2] === "/" || value[2] === "\\"))) */
export function isWindowsAbsolutePath(value: string): boolean {
  return isUncPath(value) || isWindowsDrivePath(value);
}

/**
 * @ensures startsWithADot: implies(result, value.startsWith("."))
 * @ensures dotFilesAreNot: implies(value === ".env" || value === ".github" || value === "...", !result)
 * @ensures implies(value === "." || value === ".." || value.startsWith("./") || value.startsWith("../"), result)
 * @ensures bothSeparators: implies(value.startsWith(".\\") || value.startsWith("..\\"), result)
 */
export function isExplicitRelativePath(value: string): boolean {
  return (
    value === "." ||
    value === ".." ||
    value.startsWith("./") ||
    value.startsWith("../") ||
    value.startsWith(".\\") ||
    value.startsWith("..\\")
  );
}

/**
 * @ensures implies(value === "/" || value === "\\", result)
 * @ensures bareDriveIsNoRoot: implies(value.length === 2, !result)
 * @ensures driveRoot: implies(value.length > 1, result === (value.length === 3 && ((value.charCodeAt(0) >= 65 && value.charCodeAt(0) <= 90) || (value.charCodeAt(0) >= 97 && value.charCodeAt(0) <= 122)) && value[1] === ":" && (value[2] === "/" || value[2] === "\\")))
 */
function isRootPath(value: string): boolean {
  // Bare C: means the current directory on C, not its root; require the drive separator.
  return value === "/" || value === "\\" || /^[a-zA-Z]:[/\\]$/.test(value);
}

/**
 * @ensures neverEmptiesAPath: implies(value.length > 0, result.length > 0)
 * @ensures neverLonger: result.length <= value.length
 * @ensures rootsAreKept: implies(value === "/" || value === "\\" || value === "C:\\" || value === "C:", result === value)
 * @ensures cleanPathsAreKept: implies(value === "/repo" || value === "/repo/src" || value === "/repository" || value === "C:\\Repo", result === value)
 */
function trimTrailingPathSeparators(value: string): string {
  if (value.length === 0 || isRootPath(value) || /^[a-zA-Z]:$/.test(value)) {
    return value;
  }
  const trimmed = value.startsWith("/")
    ? value.replace(/\/+$/g, "")
    : value.replace(/[\\/]+$/g, "");
  if (trimmed.length === 0) {
    return value;
  }
  return /^[a-zA-Z]:$/.test(trimmed) ? `${trimmed}\\` : trimmed;
}

/**
 * @ensures cleanPathsAreKept: implies(value === "/repo" || value === "/repository" || value === "/", result === value)
 * @ensures implies(value.trim().length > 0, result.length > 0)
 * @ensures implies(value.trim() === "", result === "")
 */
export function normalizeProjectPathForDispatch(value: string): string {
  return trimTrailingPathSeparators(value.trim());
}

/** @ensures implies(value.trim() === "", result === "") */
export function normalizeProjectPathForComparison(value: string): string {
  const normalized = normalizeProjectPathForDispatch(value);
  if (isWindowsDrivePath(normalized) || isUncPath(normalized)) {
    return normalized.replaceAll("/", "\\").toLowerCase();
  }
  return normalized;
}

/** Whether `target` is `root` or a path inside it, under {@link normalizeProjectPathForComparison}. */
export function isSameOrInsideProjectPath(root: string, target: string): boolean {
  const rootKey = normalizeProjectPathForComparison(root);
  const targetKey = normalizeProjectPathForComparison(target);
  if (targetKey === rootKey) return true;
  const separator = isWindowsAbsolutePath(rootKey) ? "\\" : "/";
  return targetKey.startsWith(rootKey.endsWith(separator) ? rootKey : `${rootKey}${separator}`);
}

/** @ensures implies(value === "/", result === "/") */
export function normalizeFileMetadataPath(value: string): string {
  const trimmed = value.trim();
  return isWindowsDrivePath(trimmed) || isUncPath(trimmed)
    ? normalizeProjectPathForComparison(trimmed)
    : trimTrailingPathSeparators(value);
}

// Windows refuses these as file names, with or without an extension.
const WINDOWS_RESERVED_NAME = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/;

// Latin letters NFKD leaves whole (ł, ø, ß) or splits with a spacing mark (Ŀ, ŉ).
const LATIN_FOLDS: Record<string, string> = {
  Ŀ: "L",
  ŀ: "l",
  ŉ: "n",
  Đ: "D",
  đ: "d",
  Ð: "D",
  ð: "d",
  ß: "ss",
  ẞ: "SS",
  Ł: "L",
  ł: "l",
  Ø: "O",
  ø: "o",
  Æ: "AE",
  æ: "ae",
  Œ: "OE",
  œ: "oe",
  Þ: "TH",
  þ: "th",
  Ħ: "H",
  ħ: "h",
  ı: "i",
  ĸ: "q",
  Ŋ: "N",
  ŋ: "n",
  Ŧ: "T",
  ŧ: "t",
};
const LATIN_FOLD_PATTERN = new RegExp(`[${Object.keys(LATIN_FOLDS).join("")}]`, "g");

/** Folds accented Latin letters to ASCII ("tìm" -> "tim"); other scripts pass through. */
export function foldLatinDiacritics(text: string): string {
  if (!/[^\x00-\x7f]/.test(text)) return text;
  return text
    .replace(LATIN_FOLD_PATTERN, (letter) => LATIN_FOLDS[letter] ?? letter)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "");
}

/** Lowercases and folds accented Latin letters, leaving marks on other scripts intact. */
export function foldLatinLowercase(text: string): string {
  if (!/[^\x00-\x7f]/.test(text)) return text.toLowerCase();
  return text
    .toLowerCase()
    .normalize("NFC")
    .replace(/\p{Script=Latin}\p{M}*/gu, (letter) => foldLatinDiacritics(letter));
}

/**
 * `foldLatinLowercase` for matching: a query ending in Σ lowercases to final ς, names keep σ, and
 * smart punctuation types a curly apostrophe where a name has a straight one.
 */
export function foldSearchText(text: string): string {
  return foldLatinLowercase(text)
    .replace(/ς/g, "σ")
    .replace(/[\u2018\u2019]/g, "'");
}

export function newProjectFolderName(name: string): string {
  const slug = foldLatinDiacritics(name)
    .toLowerCase()
    .replace(/['‘’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+/, "")
    .slice(0, 64)
    .replace(/-+$/, "");
  if (slug.length === 0) return "project";
  return WINDOWS_RESERVED_NAME.test(slug) ? `${slug}-project` : slug;
}

const SLASH_PREFIXED_WINDOWS_DRIVE_PATTERN = /^\/[A-Za-z]:[\\/]/;

/**
 * Browser URL parsers write `C:/foo` as `/C:/foo` for file URLs.
 * @ensures onlyTheSlashGoes: result === path || (path.startsWith("/") && result === path.slice(1) && result[1] === ":")
 * @ensures implies(!path.startsWith("/"), result === path)
 */
export function stripSlashPrefixedWindowsDrive(path: string): string {
  return SLASH_PREFIXED_WINDOWS_DRIVE_PATTERN.test(path) ? path.slice(1) : path;
}

/**
 * @ensures implies(!path.startsWith("/"), !result)
 * @ensures networkPathsAreNot: implies(path.startsWith("//") || path.startsWith("/\\"), !result)
 * @ensures drivesAreNot: implies(path.startsWith("/C:/") || path.startsWith("/C:\\"), !result)
 * @ensures allOthersAre: implies(path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/\\") && path.charAt(2) !== ":", result)
 */
export function isPosixAbsolutePath(path: string): boolean {
  return (
    path.startsWith("/") && !isNetworkPath(path) && !SLASH_PREFIXED_WINDOWS_DRIVE_PATTERN.test(path)
  );
}

/** @ensures neverLongerThanThePath: result.length <= path.length */
export function fileBasename(path: string): string {
  const isPosix = isPosixAbsolutePath(path);
  const trimmed = isPosix ? path.replace(/\/+$/, "") : path.replace(/[/\\]+$/, "");
  if (trimmed.length === 0) return path;
  const separatorIndex = isPosix
    ? trimmed.lastIndexOf("/")
    : Math.max(trimmed.lastIndexOf("/"), trimmed.lastIndexOf("\\"));
  return separatorIndex >= 0 ? trimmed.slice(separatorIndex + 1) : trimmed;
}

/** A path's last segment composed to NFC for display: macOS stores many names in NFD.
 * @ensures path.length !== 0 || result.length === 0
 */
export function fileDisplayName(path: string): string {
  return fileBasename(path).normalize("NFC");
}

export function workspaceRelativeFilePath(
  path: string,
  workspaceRoot: string | null | undefined,
): string | null {
  if (!workspaceRoot) return null;
  const caseInsensitive =
    isWindowsAbsolutePath(stripSlashPrefixedWindowsDrive(workspaceRoot)) ||
    (isNetworkPath(workspaceRoot) && isUncPath(path));
  const normalizedPath = caseInsensitive
    ? stripSlashPrefixedWindowsDrive(path.replaceAll("\\", "/"))
    : path;
  const normalizedRoot = (
    caseInsensitive
      ? stripSlashPrefixedWindowsDrive(workspaceRoot.replaceAll("\\", "/"))
      : workspaceRoot
  ).replace(/\/+$/, "");
  const pathForCompare = caseInsensitive ? normalizedPath.toLowerCase() : normalizedPath;
  const rootForCompare = caseInsensitive ? normalizedRoot.toLowerCase() : normalizedRoot;
  if (pathForCompare.replace(/\/+$/, "") === rootForCompare) return ".";
  if (!pathForCompare.startsWith(`${rootForCompare}/`)) return null;
  const relativePath = normalizedPath.slice(normalizedRoot.length + 1).replace(/^\/+/, "");
  // `/repo/../x` starts with the root but escapes it; the server rejects that as a workspace path.
  let depth = 0;
  const segments = relativePath.split("/");
  /**
   * @invariant 0 <= index && index <= segments.length && 0 <= depth && depth <= index
   * @decreases segments.length - index
   */
  for (let index = 0; index < segments.length; index += 1) {
    const segment = segments[index]!;
    if (segment === "..") depth -= 1;
    else if (segment.length > 0 && segment !== ".") depth += 1;
    if (depth < 0) return null;
  }
  return relativePath;
}

/** @ensures posixUncOrDrive: result === (value.startsWith("/") || value.startsWith("\\\\") || (value.length >= 2 && ((value.charCodeAt(0) >= 65 && value.charCodeAt(0) <= 90) || (value.charCodeAt(0) >= 97 && value.charCodeAt(0) <= 122)) && value[1] === ":" && (value.length === 2 || value[2] === "/" || value[2] === "\\"))) */
export function isAbsolutePath(value: string): boolean {
  return value.startsWith("/") || isWindowsAbsolutePath(value);
}

/**
 * Both ~/ and ~\ home prefixes are expanded by the destination server.
 * @ensures homePathsCount: implies(value.startsWith("~/") || value.startsWith("~\\"), result)
 * @ensures implies(value.startsWith("/"), result)
 * @ensures bareTildeIsNone: implies(value === "~", !result)
 */
export function isHostPath(value: string): boolean {
  return isAbsolutePath(value) || value.startsWith("~/") || value.startsWith("~\\");
}

// Finder and Explorer copy a path ready for a shell: `'/a b'`, `/a\'s\ b`, or `"C:\a b"`.
// Explorer's `"C:\"` ends in a backslash, so Windows paths are matched before shell escapes are.
const QUOTED_PATH_AT_END =
  /(?:'((?:[^']|'\\'')+)'|"([a-zA-Z]:[^"]*|\\\\[^"]*)"|"((?:[^"\\]|\\[\s\S])+)")\s*$/;
const SHELL_ESCAPE = /\\([\s'"\\()[\]{}<>|&;$`!*?#~^=,])/g;
// Inside POSIX double quotes a backslash only escapes these; `"\q"` keeps its backslash.
const DOUBLE_QUOTED_ESCAPE = /\\(["\\$`])/g;

// Folder browsers only navigate `~/` home paths, so a pasted `~\` path is not a replacement.
/**
 * @ensures implies(value.startsWith("/") || value.startsWith("~/"), result)
 * @ensures implies(value.startsWith("~\\"), !result)
 */
function isPastedFolderPath(value: string): boolean {
  return isAbsolutePath(value) || value.startsWith("~/");
}

/**
 * What a folder box holds after a change. A full path pasted into it replaces the box, even after
 * the text already there, because `~/'/a b'` would create that nested folder.
 */
export function resolvePastedPath(previous: string, next: string): string {
  const isTyping = next.startsWith(previous)
    ? next.length === previous.length + 1
    : previous.startsWith(next);
  if (isTyping) return next;

  const match = QUOTED_PATH_AT_END.exec(next);
  // Text before the quote that wasn't in the box is a search, not a folder to paste after.
  if (match && previous.startsWith(next.slice(0, match.index).trimEnd())) {
    const quoted =
      match[1]?.replaceAll("'\\''", "'") ??
      match[2] ??
      match[3]?.replace(DOUBLE_QUOTED_ESCAPE, "$1") ??
      "";
    if (isPastedFolderPath(quoted)) return quoted;
  }

  // Without a trailing separator, `/a` then `/a/b` is a longer path, not one pasted after a folder.
  const afterFolder = /[/\\]$/.test(previous) && next.startsWith(previous);
  const path = afterFolder ? next.slice(previous.length) : next;
  if (!isPastedFolderPath(path)) return next;
  // `\` separates folders in Windows paths, so it only escapes in `/` and `~/` paths.
  if (isWindowsAbsolutePath(path)) return path;
  // A //host/share (or /\host/share, as Windows reads either separator) is ambiguous without the
  // destination platform, so keep its `\,` rather than strip a possible Windows separator.
  // Host names cannot contain a comma, which keeps the POSIX `/\,dir` escape decoding.
  const hasNetworkShare = /^\/[/\\][^/\\,]+[/\\]+[^/\\]+(?:[/\\]|$)/.test(path);
  return path.replace(SHELL_ESCAPE, (match, char: string) =>
    char === "," && hasNetworkShare ? match : char,
  );
}

/**
 * @ensures absolutePathsAreKept: implies(path.startsWith("/") || path.startsWith("~/"), result === path)
 * @ensures theRootComesFirst: implies(workspaceRoot === "/repo" && path === "src/a.ts", result === "/repo/src/a.ts")
 * @ensures theFileNameIsKept: result.length >= path.length
 */
export function resolveWorkspaceFilePath(path: string, workspaceRoot: string): string {
  if (isAbsolutePath(path) || path.startsWith("~/") || path.startsWith("~\\")) return path;
  const isWindows = isWindowsAbsolutePath(workspaceRoot);
  const base = isWindows ? workspaceRoot.replace(/[/\\]+$/, "") : workspaceRoot.replace(/\/+$/, "");
  return isWindows ? `${base}\\${path.replaceAll("/", "\\")}` : `${base}/${path}`;
}
