import { readHarnessFile } from "./harness.js";
import { addSettings, findMissingSettings, isTable } from "./missing-settings.js";
import { lineEnding, withLineEnding } from "./text.js";
import { addToToml, parseToml } from "./toml.js";

export const MCP = ".mcp.json";
export const CLAUDE_SETTINGS = ".claude/settings.json";
export const CODEX_CONFIG = ".codex/config.toml";

const json = { name: "JSON", parse: JSON.parse, add: addToJson };
const toml = { name: "TOML", parse: parseToml, add: addToToml };

export function planAgentSettings(repository, changes) {
  planSettings(MCP, json, repository, changes);
  planSettings(CLAUDE_SETTINGS, json, repository, changes, leaveDecidedPermissions);
  planSettings(CODEX_CONFIG, toml, repository, changes);
}

function planSettings(path, format, repository, changes, adapt = (theirs, ours) => ({ ours, decided: [] })) {
  const harnessText = readHarnessFile(path);
  const text = repository.text(path);
  if (text === undefined) {
    changes.write(path, harnessText);
    return;
  }
  const theirs = readTable(text, format);
  if (!theirs) {
    changes.couldNotAdd(path, "dyso-ai's settings", `The file is not valid ${format.name}, so it was left alone.`);
    return;
  }
  const { ours, decided } = adapt(theirs, format.parse(harnessText));
  const { missing, conflicts } = findMissingSettings(theirs, ours);
  for (const setting of [...conflicts.map((conflict) => conflict.join(".")), ...decided]) {
    changes.couldNotAdd(path, setting, "The repository already sets this differently, and its value was kept.");
  }
  if (missing.length === 0) return;
  const result = format.add(text, missing);
  if (result !== undefined) {
    changes.write(path, result);
    return;
  }
  for (const setting of missing) {
    changes.couldNotAdd(path, setting.path.join("."), "It cannot be added without rewriting what the file has.");
  }
}

function readTable(text, format) {
  try {
    const value = format.parse(text);
    return isTable(value) ? value : undefined;
  } catch {
    return undefined;
  }
}

function addToJson(text, missing) {
  const indent = /^([ \t]+)"/m.exec(text)?.[1] ?? "  ";
  const result = JSON.stringify(addSettings(JSON.parse(text), missing), null, indent);
  return withLineEnding(result, lineEnding(text)) + (/\r?\n$/.exec(text)?.[0] ?? "");
}

/** Claude Code asks before it allows, so asking for a tool the repository allows would undo its choice. */
function leaveDecidedPermissions(theirs, ours) {
  const allowed = Array.isArray(theirs.permissions?.allow) ? theirs.permissions.allow : [];
  const isDecided = (tool) => {
    const server = tool.split("__").slice(0, 2).join("__");
    return [tool, server, `${server}__*`].some((rule) => allowed.includes(rule));
  };
  const { ask, ...otherPermissions } = ours.permissions;
  const undecided = ask.filter((tool) => !isDecided(tool));
  const permissions = undecided.length > 0 ? { ...otherPermissions, ask: undecided } : otherPermissions;
  return { ours: { ...ours, permissions }, decided: ask.filter(isDecided).map((tool) => `permissions.ask: ${tool}`) };
}
