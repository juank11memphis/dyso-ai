/** The dyso-ai version that this package contains, such as `1.1.0`. */
export declare const version: string;

/**
 * What `plan` needs to know about a repository, as paths from its root.
 * - `files`: files to read, when they exist.
 * - `folders`: folders to list, with everything inside them at any depth.
 */
export declare const needs: {
  readonly files: readonly string[];
  readonly folders: readonly string[];
};

export type Entry =
  | { path: string; type: "file" | "folder" }
  /** `target` is the link's own text, such as `../.agents/skills`. */
  | { path: string; type: "link"; target: string };

export type Change =
  /** `replaces` is true when the repository already has a file at this path. */
  | { action: "write"; path: string; content: string; executable: boolean; replaces: boolean }
  | { action: "link"; path: string; target: string; replaces: boolean }
  | { action: "delete"; path: string };

export type NotAdded = { path: string; what: string; reason: string };

export type Plan = {
  version: string;
  changes: Change[];
  notAdded: NotAdded[];
  /** Whether someone other than dyso-ai wrote agent instructions in the repository. */
  hadOwnInstructions: boolean;
};

/** Decides what to change in a repository to install or update dyso-ai. Changes nothing itself. */
export declare function plan(repository: {
  /** The text of each file in `needs.files` that exists. Leave links out. */
  files: Record<string, string>;
  /** What exists at each needed path, at each folder above one, and inside `needs.folders`. */
  entries: Entry[];
  /** The version to record in the repository, when it is not this package's release. */
  recordAs?: string;
}): Plan;
