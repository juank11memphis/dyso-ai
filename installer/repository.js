import { posix } from "node:path";

const TYPES = ["file", "folder", "link"];

/** What the caller said the repository has. Nothing here reads the disk. */
export class Repository {
  #texts;
  #entries;

  constructor({ files, entries }) {
    if (!files || typeof files !== "object") throw new TypeError("files must be an object of path to text");
    if (!Array.isArray(entries)) throw new TypeError("entries must be an array");
    for (const entry of entries) {
      if (!TYPES.includes(entry.type)) throw new TypeError(`${entry.path} has an unknown type: ${entry.type}`);
      if (entry.type === "link" && typeof entry.target !== "string") throw new TypeError(`${entry.path} is a link without a target`);
    }
    this.#texts = new Map(Object.entries(files));
    this.#entries = new Map([...this.#texts.keys()].map((path) => [path, { path, type: "file" }]));
    for (const entry of entries) this.#entries.set(entry.path, entry);
  }

  typeOf(path) {
    if (this.#entries.has(path)) return this.#entries.get(path).type;
    return this.pathsUnder(path).length > 0 ? "folder" : undefined;
  }

  /** The text of a file, or undefined when there is no file at that path. */
  text(path) {
    if (this.typeOf(path) !== "file") return undefined;
    if (!this.#texts.has(path)) throw new Error(`the repository has ${path}, but its text was not given`);
    return this.#texts.get(path);
  }

  /** The path that a link leads to, from the root of the repository. */
  linkedPath(path) {
    const entry = this.#entries.get(path);
    if (entry?.type !== "link") return undefined;
    return posix.join(posix.dirname(path), entry.target).replace(/\/$/, "");
  }

  /** Files and links inside a folder, at any depth. */
  pathsUnder(folder) {
    return [...this.#entries.values()]
      .filter(({ path, type }) => type !== "folder" && path.startsWith(`${folder}/`))
      .map(({ path }) => path);
  }

  /** Why nothing can be put inside this folder, or undefined when it can. */
  folderObstacle(folder) {
    const parts = folder === "." ? [] : folder.split("/");
    for (let end = 1; end <= parts.length; end++) {
      const path = parts.slice(0, end).join("/");
      const type = this.typeOf(path);
      if (type === "link") return `${path} is a link in this repository.`;
      if (type === "file") return `${path} is a file in this repository, not a folder.`;
    }
    return undefined;
  }

  /** Why a file cannot be written at this path, or undefined when it can. */
  fileObstacle(path) {
    const type = this.typeOf(path);
    if (type === "link") return `${path} is a link in this repository.`;
    if (type === "folder") return `${path} is a folder in this repository.`;
    return this.folderObstacle(posix.dirname(path));
  }
}
