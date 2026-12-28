import { ownedFiles } from "./harness.js";

/** Adds or replaces dyso-ai's own files, removes its old ones, and returns the paths it owns now. */
export function planOwnedFiles(repository, changes, previousFiles) {
  for (const path of previousFiles) {
    const isGone = !ownedFiles.some((file) => file.path === path);
    if (isGone && repository.typeOf(path) === "file") changes.delete(path);
  }
  return ownedFiles.filter((file) => planFile(file, repository, changes, previousFiles)).map(({ path }) => path);
}

function planFile({ path, content, executable }, repository, changes, previousFiles) {
  const isTheirs = repository.typeOf(path) === "file" && !previousFiles.includes(path) && repository.text(path) !== content;
  if (isTheirs) return changes.couldNotAdd(path, path, "The repository already has its own file at this path.");
  return changes.write(path, content, { executable });
}
