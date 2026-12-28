import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** The folder of dyso-ai itself. */
export const harnessRoot = fileURLToPath(new URL("..", import.meta.url)).replace(/[\\/]$/, "");

export const readHarnessFile = (path) => readFileSync(`${harnessRoot}/${path}`, "utf8");

const listFiles = (folder) =>
  readdirSync(`${harnessRoot}/${folder}`, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : 1))
    .flatMap((entry) => (entry.isDirectory() ? listFiles(`${folder}/${entry.name}`) : [`${folder}/${entry.name}`]));

export const { version } = JSON.parse(readHarnessFile("package.json"));

const SKILLS = ".agents/skills";

/** Each skill, with its files' paths inside its own folder. */
export const skills = readdirSync(`${harnessRoot}/${SKILLS}`)
  .sort()
  .map((name) => ({
    name,
    files: listFiles(`${SKILLS}/${name}`).map((path) => ({
      path: path.slice(`${SKILLS}/${name}/`.length),
      content: readHarnessFile(path),
    })),
  }));

/** Files outside the skills that belong to dyso-ai in every repository. */
export const ownedFiles = ["scripts/check-acceptance-untouched.sh", ...listFiles("templates/code-layouts")].map((path) => ({
  path,
  content: readHarnessFile(path),
  executable: path.endsWith(".sh"),
}));
