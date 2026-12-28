import { chmodSync, lstatSync, mkdirSync, readdirSync, readFileSync, readlinkSync, rmdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { needs } from "./index.js";

/** Reads from a folder on disk what the installer needs to see. */
export function readRepository(root) {
  const entries = new Map();
  const files = {};
  const look = (path) => {
    if (!entries.has(path)) entries.set(path, readEntry(root, path));
    return entries.get(path);
  };
  /** Stops at the first link or missing folder, so nothing is read through a link. */
  const reach = (path) => {
    const parts = path.split("/");
    for (let end = 1; end < parts.length; end++) {
      if (look(parts.slice(0, end).join("/"))?.type !== "folder") return undefined;
    }
    return look(path);
  };
  const listFolder = (path) => {
    for (const name of readdirSync(join(root, path))) {
      const inside = `${path}/${name}`;
      if (look(inside)?.type === "folder") listFolder(inside);
    }
  };
  for (const path of needs.folders) if (reach(path)?.type === "folder") listFolder(path);
  for (const path of needs.files) if (reach(path)?.type === "file") files[path] = readFileSync(join(root, path), "utf8");
  return { files, entries: [...entries.values()].filter(Boolean) };
}

function readEntry(root, path) {
  const stats = lstatSync(join(root, path), { throwIfNoEntry: false });
  if (!stats) return undefined;
  if (stats.isSymbolicLink()) return { path, type: "link", target: readlinkSync(join(root, path)) };
  return { path, type: stats.isDirectory() ? "folder" : "file" };
}

export function applyChanges(root, changes) {
  for (const change of changes) {
    const path = join(root, change.path);
    if (change.action === "delete") {
      rmSync(path);
      removeEmptyFolders(root, dirname(change.path));
      continue;
    }
    mkdirSync(dirname(path), { recursive: true });
    if (change.action === "link") {
      symlinkSync(change.target, path);
      continue;
    }
    writeFileSync(path, change.content);
    if (change.executable) chmodSync(path, 0o755);
  }
}

function removeEmptyFolders(root, folder) {
  if (folder === "." || needs.folders.includes(folder) || readdirSync(join(root, folder)).length > 0) return;
  rmdirSync(join(root, folder));
  removeEmptyFolders(root, dirname(folder));
}
