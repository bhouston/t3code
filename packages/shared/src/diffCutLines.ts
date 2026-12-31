// A withheld file's diff line the server cut short ends in this note, which clients style apart.
const CUT_LINE_NOTE = / …\[[\d,]+ more characters\]$/;

export function cutLineNote(omittedCharacters: number): string {
  return ` …[${omittedCharacters.toLocaleString("en-US")} more characters]`;
}

/**
 * Where a cut line's note starts, past its leading space, or null for a whole line.
 * @ensures theNoteStartsAfterASpace: implies(result !== null, 1 <= result)
 * @ensures wholeLinesHaveNone: implies(!line.includes("more characters]"), result === null)
 */
export function cutLineNoteStart(line: string): number | null {
  const content = line.endsWith("\r") ? line.slice(0, -1) : line;
  if (!content.endsWith("more characters]")) return null;
  const note = content.match(CUT_LINE_NOTE);
  return note === null ? null : content.length - note[0].length + 1;
}

export function hasCutLines(patch: string): boolean {
  return new RegExp(CUT_LINE_NOTE.source, "m").test(patch);
}
