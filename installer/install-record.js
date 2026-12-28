/** Reads and writes .dyso-ai-version, which records what dyso-ai installed. */
export const RECORD_PATH = ".dyso-ai-version";

// Up to 1.0.0 the record did not list these files, although every installation had them.
const FILES_BEFORE_FORMAT_2 = ["scripts/check-acceptance-untouched.sh", "templates/code-layouts/ddd-hexagonal.md"];

const SKILL_NAME = /^[a-z0-9][a-z0-9-]*$/;
// The record decides what an update may delete, so a path outside dyso-ai's folders is ignored.
const OWNED_FILE = /^(scripts|templates)(\/[A-Za-z0-9_-][A-Za-z0-9._-]*)+$/;

export function readInstallRecord(text) {
  if (text === undefined) return { skills: [], files: [] };
  const lines = text.split(/\r?\n/);
  const values = (key) => lines.filter((line) => line.startsWith(`${key}=`)).map((line) => line.slice(key.length + 1).trim());
  return {
    skills: values("skill").filter((name) => SKILL_NAME.test(name)),
    files: values("format").includes("2") ? values("file").filter((path) => OWNED_FILE.test(path)) : FILES_BEFORE_FORMAT_2,
  };
}

export function writeInstallRecord({ version, skills, files }) {
  return [
    "# Written by dyso-ai's installer. Run it again to update; don't edit by hand.",
    `version=${version}`,
    "format=2",
    ...skills.map((name) => `skill=${name}`),
    ...files.map((path) => `file=${path}`),
    "",
  ].join("\n");
}
