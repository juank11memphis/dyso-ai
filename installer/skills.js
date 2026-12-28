import { skills } from "./harness.js";

export const SHARED_SKILLS = ".agents/skills";
export const CLAUDE_SKILLS = ".claude/skills";

/** Adds or replaces dyso-ai's skills, removes its old ones, and returns the names it owns now. */
export function planSkills(repository, changes, previousSkills) {
  const home = skillsHome(repository);
  const obstacle = repository.folderObstacle(home);
  if (obstacle) {
    changes.couldNotAdd(home, "the dyso-ai skills", obstacle);
    return previousSkills;
  }
  for (const name of previousSkills) {
    if (!skills.some((skill) => skill.name === name)) removeSkill(name, home, repository, changes);
  }
  const installed = skills
    .filter((skill) => planSkill(skill, home, repository, changes, previousSkills.includes(skill.name)))
    .map(({ name }) => name);
  if (home === SHARED_SKILLS) linkForClaude(installed, repository, changes);
  return installed;
}

/** Codex reads .agents/skills. Some repositories keep the real folder in .claude/skills and link to it. */
function skillsHome(repository) {
  const sharedIsLinkToClaude = repository.linkedPath(SHARED_SKILLS) === CLAUDE_SKILLS;
  return sharedIsLinkToClaude && repository.typeOf(CLAUDE_SKILLS) === "folder" ? CLAUDE_SKILLS : SHARED_SKILLS;
}

function removeSkill(name, home, repository, changes) {
  for (const path of repository.pathsUnder(`${home}/${name}`)) changes.delete(path);
  const claudeLink = `${CLAUDE_SKILLS}/${name}`;
  if (repository.linkedPath(claudeLink) === `${SHARED_SKILLS}/${name}`) changes.delete(claudeLink);
}

function planSkill({ name, files }, home, repository, changes, isOurs) {
  const folder = `${home}/${name}`;
  const what = `the skill ${name}`;
  const obstacle = repository.folderObstacle(folder);
  if (obstacle) return changes.couldNotAdd(folder, what, obstacle);

  const extraPaths = repository.pathsUnder(folder).filter((path) => !files.some((file) => `${folder}/${file.path}` === path));
  const isSame = extraPaths.length === 0 && files.every((file) => repository.text(`${folder}/${file.path}`) === file.content);
  if (repository.typeOf(folder) && !isOurs && !isSame) {
    return changes.couldNotAdd(folder, what, "The repository already has its own skill with this name.");
  }
  for (const path of extraPaths) changes.delete(path);
  return files.map((file) => changes.write(`${folder}/${file.path}`, file.content)).every(Boolean);
}

/** Claude Code reads .claude/skills: link the whole folder, or each skill when the folder is the repository's own. */
function linkForClaude(names, repository, changes) {
  if (repository.typeOf(CLAUDE_SKILLS) !== "folder") {
    changes.link(CLAUDE_SKILLS, `../${SHARED_SKILLS}`, SHARED_SKILLS, "the dyso-ai skills for Claude Code");
    return;
  }
  for (const name of names) {
    const shared = `${SHARED_SKILLS}/${name}`;
    changes.link(`${CLAUDE_SKILLS}/${name}`, `../../${shared}`, shared, `the skill ${name} for Claude Code`);
  }
}
