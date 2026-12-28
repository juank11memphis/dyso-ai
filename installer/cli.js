#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { existsSync, realpathSync, statSync } from "node:fs";
import { join } from "node:path";
import { applyChanges, readRepository } from "./disk.js";
import { harnessRoot } from "./harness.js";
import { plan, version } from "./index.js";
import { RECORD_PATH } from "./install-record.js";

const git = (...args) => execFileSync("git", ["-C", harnessRoot, ...args], { encoding: "utf8" }).trim();

/** Only an unmodified release is recorded as its plain number. Any other clone gets a suffix. */
function versionToRecord() {
  if (!existsSync(join(harnessRoot, ".git"))) return version;
  const isModified = git("status", "--porcelain") !== "";
  if (!isModified && git("tag", "--points-at", "HEAD").split("\n").includes(`v${version}`)) return version;
  return `${version}-dev.${git("rev-parse", "--short", "HEAD")}${isModified ? ".dirty" : ""}`;
}

function describe({ action, path, target, replaces }) {
  if (action === "delete") return `  removed: ${path}`;
  if (action === "link") return `  linked: ${path} -> ${target}`;
  return `  ${replaces ? "updated" : "added"}: ${path}`;
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

function install(target) {
  const recordAs = versionToRecord();
  const repository = readRepository(target);
  const installed = /^version=(.*)$/m.exec(repository.files[RECORD_PATH] ?? "")?.[1];
  console.log(installed ? `Updating dyso-ai in ${target}: ${installed} -> ${recordAs}` : `Installing dyso-ai ${recordAs} in ${target}`);

  const { changes, notAdded, hadOwnInstructions } = plan({ ...repository, recordAs });
  applyChanges(target, changes);
  console.log(changes.length > 0 ? changes.map(describe).join("\n") : "  nothing to change");

  const attention = notAdded.map(({ path, what, reason }) => `- ${path}: could not add ${what}. ${reason}`);
  if (hadOwnInstructions) attention.push("- Check your own agent instructions for contradictions with dyso-ai's.");
  if (!existsSync(join(target, ".git"))) attention.push("- This is not a git repository, so you can't review the changes with git.");
  if (attention.length > 0) console.log(`\nNeeds your attention:\n${attention.join("\n")}`);
  console.log("\nNext: set GITHUB_PERSONAL_ACCESS_TOKEN, review the changes with git, and commit them.");
}

const [target] = process.argv.slice(2);
if (!target) fail("usage: install.sh <target-repo>");
if (!statSync(target, { throwIfNoEntry: false })?.isDirectory()) fail(`not a directory: ${target}`);
if (realpathSync(target) === realpathSync(harnessRoot)) fail("target is the harness itself");
install(realpathSync(target));
