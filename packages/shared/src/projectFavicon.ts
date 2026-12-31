import { WORKSPACE_IMAGE_PREVIEW_EXTENSIONS } from "./mediaPreview.ts";

export const PROJECT_FAVICON_FALLBACK_MARKER = "project-favicon-missing";

export const PROJECT_FAVICON_EXTENSIONS = [...WORKSPACE_IMAGE_PREVIEW_EXTENSIONS, ".icns"] as const;

export function isProjectFaviconPath(path: string): boolean {
  const literalPath = path.toLowerCase();
  return PROJECT_FAVICON_EXTENSIONS.some((extension) => literalPath.endsWith(extension));
}

export function getProjectFaviconResourceKey(
  environmentId: string,
  workspaceRoot: string,
  faviconPath?: string | null,
) {
  return JSON.stringify([environmentId, workspaceRoot, faviconPath || null]);
}

// Lists read this for every row, and parsing with URL (a JS polyfill on Hermes) is slow and walks
// a whole inline data: favicon; the last path segment is all either caller needs.
/**
 * @ensures neverLonger: result.length <= url.length
 * @ensures aBareNameIsKept: implies(!url.includes("/") && !url.includes("?") && !url.includes("#"), result === url)
 */
function lastPathSegment(url: string): string {
  const beforeQuery = url.split("?")[0] ?? "";
  const path = beforeQuery.split("#")[0] ?? "";
  return path.slice(path.lastIndexOf("/") + 1);
}

export function getProjectFaviconCacheKey(
  environmentId: string,
  workspaceRoot: string,
  url: string,
) {
  return JSON.stringify([environmentId, workspaceRoot, lastPathSegment(url)]);
}

/**
 * @ensures implies(url === null || url === undefined || url === "", !result)
 * @ensures inlineImagesAreNot: implies(url !== null && url !== undefined && url.startsWith("data:"), !result)
 * @ensures theMarkerItself: implies(url === "project-favicon-missing", result)
 */
export function isProjectFaviconFallbackUrl(url: string | null | undefined): boolean {
  if (!url || url.startsWith("data:")) return false;
  return lastPathSegment(url) === PROJECT_FAVICON_FALLBACK_MARKER;
}
