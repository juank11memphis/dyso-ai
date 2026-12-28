import { planAgentInstructions, hasOwnInstructions, AGENTS, CLAUDE } from "./agent-instructions.js";
import { planAgentSettings, CLAUDE_SETTINGS, CODEX_CONFIG, MCP } from "./agent-settings.js";
import { Changes } from "./changes.js";
import { ownedFiles, skills, version } from "./harness.js";
import { readInstallRecord, RECORD_PATH, writeInstallRecord } from "./install-record.js";
import { planOwnedFiles } from "./owned-files.js";
import { Repository } from "./repository.js";
import { CLAUDE_SKILLS, planSkills, SHARED_SKILLS } from "./skills.js";
import { lineEnding } from "./text.js";

export { version };

const GITIGNORE = ".gitignore";
const LOCAL_SETTINGS = ".claude/settings.local.json";

const skillFiles = [SHARED_SKILLS, CLAUDE_SKILLS].flatMap((home) =>
  skills.flatMap(({ name, files }) => files.map(({ path }) => `${home}/${name}/${path}`)),
);

export const needs = Object.freeze({
  files: Object.freeze([
    RECORD_PATH, AGENTS, CLAUDE, GITIGNORE, MCP, CLAUDE_SETTINGS, CODEX_CONFIG,
    ...ownedFiles.map(({ path }) => path),
    ...skillFiles,
  ]),
  folders: Object.freeze([SHARED_SKILLS, CLAUDE_SKILLS]),
});

export function plan({ files, entries, recordAs = version }) {
  const repository = new Repository({ files, entries });
  const changes = new Changes(repository);
  const previous = readInstallRecord(repository.text(RECORD_PATH));

  const installedSkills = planSkills(repository, changes, previous.skills);
  const installedFiles = planOwnedFiles(repository, changes, previous.files);
  planAgentInstructions(repository, changes);
  planAgentSettings(repository, changes);
  planGitignore(repository, changes);
  changes.write(RECORD_PATH, writeInstallRecord({ version: recordAs, skills: installedSkills, files: installedFiles }));

  return {
    version,
    changes: changes.list,
    notAdded: changes.notAdded,
    hadOwnInstructions: hasOwnInstructions(repository),
  };
}

function planGitignore(repository, changes) {
  const text = repository.text(GITIGNORE) ?? "";
  if (text.split(/\r?\n/).includes(LOCAL_SETTINGS)) return;
  const ending = lineEnding(text);
  const gap = text === "" || text.endsWith("\n") ? "" : ending;
  changes.write(GITIGNORE, `${text}${gap}${LOCAL_SETTINGS}${ending}`);
}
