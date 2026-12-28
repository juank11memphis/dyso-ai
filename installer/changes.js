/** Collects what to change in a repository and what could not be added. */
export class Changes {
  list = [];
  notAdded = [];
  #repository;

  constructor(repository) {
    this.#repository = repository;
  }

  /** Writes a file unless it is already like that. Says whether the repository will have it. */
  write(path, content, { what = path, executable = false } = {}) {
    const obstacle = this.#repository.fileObstacle(path);
    if (obstacle) return this.couldNotAdd(path, what, obstacle);
    const current = this.#repository.text(path);
    if (current !== content) {
      this.list.push({ action: "write", path, content, executable, replaces: current !== undefined });
    }
    return true;
  }

  /** Adds a link unless it is already there. Whatever else is at that path stays. */
  link(path, target, linkedPath, what) {
    if (this.#repository.linkedPath(path) === linkedPath) return true;
    const obstacle = this.#repository.typeOf(path)
      ? `The repository already has something else at ${path}.`
      : this.#repository.fileObstacle(path);
    if (obstacle) return this.couldNotAdd(path, what, obstacle);
    this.list.push({ action: "link", path, target, replaces: false });
    return true;
  }

  delete(path) {
    this.list.push({ action: "delete", path });
  }

  couldNotAdd(path, what, reason) {
    this.notAdded.push({ path, what, reason });
    return false;
  }
}
