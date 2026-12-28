import { completeAgentsFile, putPipelineSection, withoutPipelineSection } from "./pipeline-section.js";
import { appendBlock } from "./text.js";

export const AGENTS = "AGENTS.md";
export const CLAUDE = "CLAUDE.md";

const REFERENCE = "@AGENTS.md\n";
const REFERS_TO_AGENTS = /(^|\s)@(\.\/)?AGENTS\.md(?=\s|$)/;
const PIPELINE = "the instructions dyso-ai's pipeline needs";

/** Whether somebody other than dyso-ai wrote agent instructions in the repository. */
export function hasOwnInstructions(repository) {
  const isOwn = (path, ours) => {
    if (repository.typeOf(path) === "link") return ![AGENTS, CLAUDE].includes(repository.linkedPath(path));
    const text = repository.text(path);
    return text !== undefined && normalize(withoutPipelineSection(text)) !== normalize(withoutPipelineSection(ours));
  };
  return isOwn(AGENTS, completeAgentsFile) || isOwn(CLAUDE, REFERENCE);
}

const normalize = (text) => text.replace(/\s+/g, " ").trim();

export function planAgentInstructions(repository, changes) {
  const agentsIsLinkToClaude = repository.linkedPath(AGENTS) === CLAUDE && repository.typeOf(CLAUDE) === "file";
  if (agentsIsLinkToClaude) {
    planPipelineSection(CLAUDE, repository, changes);
    return;
  }
  planPipelineSection(AGENTS, repository, changes);
  if (repository.linkedPath(CLAUDE) !== AGENTS) planClaudeReference(repository, changes);
}

function planPipelineSection(path, repository, changes) {
  const current = repository.text(path);
  if (current === undefined) {
    changes.write(path, completeAgentsFile, { what: PIPELINE });
    return;
  }
  const { text, reason, editedSections } = putPipelineSection(current);
  if (reason) {
    changes.couldNotAdd(path, PIPELINE, reason);
    return;
  }
  changes.write(path, text, { what: PIPELINE });
  for (const heading of editedSections) {
    const why = "It was edited, so it was kept beside the new one. Move your edits outside the dyso-ai markers, then remove it.";
    changes.couldNotAdd(path, `a replacement for the older section "${heading}"`, why);
  }
}

function planClaudeReference(repository, changes) {
  const current = repository.text(CLAUDE);
  if (current !== undefined && REFERS_TO_AGENTS.test(current)) return;
  changes.write(CLAUDE, appendBlock(current ?? "", REFERENCE), { what: "the reference to AGENTS.md" });
}
