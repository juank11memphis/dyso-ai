export const lineEnding = (text) => (text.includes("\r\n") ? "\r\n" : "\n");

export const withLineEnding = (text, ending) => text.replace(/\r?\n/g, ending);

/** Adds a block at the end, after an empty line, and leaves the text before it as it is. */
export function appendBlock(text, block) {
  if (text === "") return block;
  const ending = lineEnding(text);
  const gap = text.endsWith(ending + ending) ? "" : text.endsWith(ending) ? ending : ending + ending;
  return text + gap + withLineEnding(block, ending);
}
