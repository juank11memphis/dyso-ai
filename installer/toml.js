import { isDeepStrictEqual } from "node:util";
import { addSettings, isTable } from "./missing-settings.js";
import { lineEnding } from "./text.js";
import { parse } from "./vendor/smol-toml/parse.js";

/** Tables become ordinary objects, so that they can be compared. */
const toPlain = (value) => {
  if (Array.isArray(value)) return value.map(toPlain);
  return isTable(value) ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, toPlain(item)])) : value;
};

export const parseToml = (text) => toPlain(parse(text, { integersAsBigInt: "asNeeded" }));

/**
 * Adds settings to TOML text without rewriting the lines it has. Returns undefined when the result
 * would not mean exactly "what was there plus these settings", such as when a table is written inline.
 */
export function addToToml(text, missing) {
  if (missing.some(({ items }) => items)) return undefined;
  const result = [...groupByTable(missing)].reduce(insertLines, text);
  try {
    return isDeepStrictEqual(parseToml(result), addSettings(parseToml(text), missing)) ? result : undefined;
  } catch {
    return undefined;
  }
}

function groupByTable(missing) {
  const tables = new Map();
  const add = (path, value) => {
    if (isTable(value)) {
      for (const [key, item] of Object.entries(value)) add([...path, key], item);
      return;
    }
    const table = path.slice(0, -1).map(writeKey).join(".");
    tables.set(table, [...(tables.get(table) ?? []), `${writeKey(path.at(-1))} = ${JSON.stringify(value)}`]);
  };
  for (const { path, value } of missing) add(path, value);
  return tables;
}

const writeKey = (key) => (/^[A-Za-z0-9_-]+$/.test(key) ? key : JSON.stringify(key));

function insertLines(text, [table, lines]) {
  const ending = lineEnding(text);
  const block = lines.join(ending) + ending;
  if (table === "") return block + (text.trimStart().startsWith("[") ? ending : "") + text;

  const existing = text.split(/(?<=\n)/);
  const header = existing.findIndex((line) => line.replace(/#.*/, "").replace(/\s/g, "") === `[${table}]`);
  if (header === -1) {
    const gap = text === "" ? "" : text.endsWith("\n") ? ending : ending + ending;
    return `${text}${gap}[${table}]${ending}${block}`;
  }
  if (!existing[header].endsWith("\n")) existing[header] += ending;
  return existing.toSpliced(header + 1, 0, block).join("");
}
