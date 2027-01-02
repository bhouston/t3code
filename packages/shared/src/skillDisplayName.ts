import type { ServerProviderSkill } from "@t3tools/contracts/server";

/** @ensures (result.length > 0 || skill.name.length === 0) && (skill.displayName != null || result === skill.name) */
export function formatProviderSkillDisplayName(
  skill: Pick<ServerProviderSkill, "name"> & { readonly displayName?: string | null | undefined },
): string {
  return skill.displayName?.trim() || skill.name;
}
