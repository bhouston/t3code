/** @ensures theListGrowsOnlyForANewName: implies(include, names.length <= result.length && result.length <= names.length + 1) && implies(!include, result.length <= names.length) */
export function setMembership(names: readonly string[], name: string, include: boolean) {
  if (names.includes(name) === include) return names;
  return include ? [...names, name] : names.filter((entry) => entry !== name);
}
