import { createHash } from "node:crypto";
import { readHarnessFile } from "./harness.js";
import { appendBlock, lineEnding, withLineEnding } from "./text.js";

const START = /^<!-- dyso-ai:start\b.*$/gm;
const END = /^<!-- dyso-ai:end -->[ \t]*\r?$/gm;

// The same sections as earlier versions of dyso-ai wrote them, before they had markers.
const EARLIER_SECTIONS = {
  "Where to find things": [
    "f0806633a3f3b91e28a32bc2dacdb12a3345241831909bb6f7b75d1fd2f86609",
    "00dc5b1e13e5bdc1084672cfe05c72891283d1c344bb03e1a026acfded82efa4",
    "988e19c72b01f861dbc80522832d58cad4053abeeb241ba863dc0b48b39e308f",
  ],
  "Implementing a BRD": ["09f7a8704dcda55c39a0455abfb64dc2a6ca5d43d93b45f2a172c7a8c2623126"],
};

export const completeAgentsFile = readHarnessFile("templates/AGENTS.md");
const { start, end } = findMarkers(completeAgentsFile);
const section = `${completeAgentsFile.slice(start, end)}\n`;

/**
 * Puts the current section into existing agent instructions. Returns the new text, or the reason
 * it could not, and the headings of earlier sections that were edited and therefore stay.
 */
export function putPipelineSection(text) {
  const markers = findMarkers(text);
  if (markers.problem) return { reason: markers.problem };
  if (markers.found) {
    const current = withLineEnding(section.trimEnd(), lineEnding(text));
    return { text: text.slice(0, markers.start) + current + text.slice(markers.end), editedSections: [] };
  }
  const earlier = findEarlierSections(text);
  const unedited = earlier.filter(({ isEdited }) => !isEdited);
  const editedSections = earlier.filter(({ isEdited }) => isEdited).map(({ heading }) => heading);
  if (unedited.length === 0) return { text: appendBlock(text, section), editedSections };
  return { text: replaceSections(text, unedited), editedSections };
}

/** The text without dyso-ai's section, to tell what somebody else wrote. */
export function withoutPipelineSection(text) {
  const markers = findMarkers(text);
  return markers.found ? text.slice(0, markers.start) + text.slice(markers.end) : text;
}

function findMarkers(text) {
  const starts = [...text.matchAll(START)];
  const ends = [...text.matchAll(END)];
  if (starts.length === 0 && ends.length === 0) return { found: false };
  if (starts.length !== 1 || ends.length !== 1 || starts[0].index > ends[0].index) {
    return { found: false, problem: "Its dyso-ai:start and dyso-ai:end markers are not one pair in that order." };
  }
  return { found: true, start: starts[0].index, end: ends[0].index + ends[0][0].trimEnd().length };
}

function findEarlierSections(text) {
  return Object.entries(EARLIER_SECTIONS).flatMap(([heading, hashes]) => {
    const match = new RegExp(`^## ${heading}[ \\t]*\\r?$`, "m").exec(text);
    if (!match) return [];
    const next = text.slice(match.index + match[0].length).search(/^##? /m);
    const stop = next === -1 ? text.length : match.index + match[0].length + next;
    const body = text.slice(match.index, stop).trimEnd();
    return [{ heading, start: match.index, end: match.index + body.length, isEdited: !hashes.includes(hashOf(body)) }];
  });
}

const hashOf = (text) => createHash("sha256").update(withLineEnding(text, "\n")).digest("hex");

/** Puts the current section where the first of these was, and removes the others. */
function replaceSections(text, sections) {
  const [first, ...others] = sections.toSorted((a, b) => a.start - b.start);
  const current = withLineEnding(section.trimEnd(), lineEnding(text));
  const withoutOthers = others.reverse().reduce((result, { start, end }) => {
    return result.slice(0, start) + result.slice(end).replace(/^(\r?\n)+/, "");
  }, text);
  return withoutOthers.slice(0, first.start) + current + withoutOthers.slice(first.end);
}
