import { isDeepStrictEqual } from "node:util";

export const isTable = (value) => value !== null && typeof value === "object" && !Array.isArray(value) && !(value instanceof Date);

// Half of two definitions of one server would break it, so a server is added whole or not at all.
const isServer = (path) => path.length === 2 && ["mcpServers", "mcp_servers"].includes(path[0]);

/**
 * Compares the repository's settings with dyso-ai's. `missing` holds what can be added without
 * touching a value of the repository; `conflicts` the paths where the repository's value stays.
 */
export function findMissingSettings(theirs, ours, path = []) {
  if (isTable(theirs) && isTable(ours)) {
    const found = Object.entries(ours).map(([key, value]) =>
      Object.hasOwn(theirs, key)
        ? findMissingSettings(theirs[key], value, [...path, key])
        : { missing: [{ path: [...path, key], value }], conflicts: [] },
    );
    const missing = found.flatMap((part) => part.missing);
    const conflicts = found.flatMap((part) => part.conflicts);
    if (isServer(path) && missing.length + conflicts.length > 0) return { missing: [], conflicts: [path] };
    return { missing, conflicts };
  }
  if (Array.isArray(theirs) && Array.isArray(ours)) {
    const items = ours.filter((item) => !theirs.some((their) => isDeepStrictEqual(their, item)));
    return { missing: items.length > 0 ? [{ path, items }] : [], conflicts: [] };
  }
  return { missing: [], conflicts: isDeepStrictEqual(theirs, ours) ? [] : [path] };
}

/** A copy of the settings with the missing ones added. */
export function addSettings(settings, missing) {
  const result = structuredClone(settings);
  for (const { path, value, items } of missing) {
    const parent = path.slice(0, -1).reduce((table, key) => table[key], result);
    const key = path.at(-1);
    if (items) parent[key].push(...items);
    else parent[key] = value;
  }
  return result;
}
