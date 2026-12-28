import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { needs, plan } from "./index.js";

const template = readFileSync(new URL("../templates/AGENTS.md", import.meta.url), "utf8");
const section = template.slice(template.indexOf("<!-- dyso-ai:start"), template.indexOf("<!-- dyso-ai:end -->") + "<!-- dyso-ai:end -->".length);

const file = (path) => ({ path, type: "file" });
const folder = (path) => ({ path, type: "folder" });
const link = (path, target) => ({ path, type: "link", target });
const run = (files = {}, entries = []) => plan({ files, entries: [...Object.keys(files).map(file), ...entries] });
const written = (result, path) => result.changes.find((change) => change.path === path && change.action === "write")?.content;
const changeAt = (result, path) => result.changes.find((change) => change.path === path);
const reasonsFor = (result, path) => result.notAdded.filter((item) => item.path === path);
const record = (...lines) => ["version=1.0.0", ...lines, ""].join("\n");

/** The repository as it is after applying a plan. */
function apply(files, entries, result) {
  const nextFiles = { ...files };
  const nextEntries = new Map(entries.map((entry) => [entry.path, entry]));
  for (const change of result.changes) {
    delete nextFiles[change.path];
    nextEntries.delete(change.path);
    if (change.action === "write") nextFiles[change.path] = change.content;
    if (change.action === "link") nextEntries.set(change.path, link(change.path, change.target));
  }
  return [nextFiles, [...nextEntries.values()]];
}

describe("AGENTS.md", () => {
  it("is the complete one when the repository has none", () => {
    assert.equal(written(run(), "AGENTS.md"), template);
  });

  it("keeps all its content and gets one marked section", () => {
    const own = "# Ours\n\nUse tabs.\n";
    assert.equal(written(run({ "AGENTS.md": own }), "AGENTS.md"), `${own}\n${section}\n`);
  });

  it("changes only between the markers in an update", () => {
    const own = "# Ours\n\n<!-- dyso-ai:start. Old. -->\nold steps\n<!-- dyso-ai:end -->\n\n## After\n\nUse tabs.\n";
    assert.equal(written(run({ "AGENTS.md": own }), "AGENTS.md"), `# Ours\n\n${section}\n\n## After\n\nUse tabs.\n`);
  });

  it("keeps Windows line endings", () => {
    const text = written(run({ "AGENTS.md": "# Ours\r\n" }), "AGENTS.md");
    assert.ok(text.startsWith("# Ours\r\n\r\n<!--"));
    assert.doesNotMatch(text, /[^\r]\n/);
  });

  for (const [name, own] of [
    ["has no end", "<!-- dyso-ai:start -->\nmine\n"],
    ["has no start", "mine\n<!-- dyso-ai:end -->\n"],
    ["is in the wrong order", "<!-- dyso-ai:end -->\nmine\n<!-- dyso-ai:start -->\n"],
    ["is there twice", "<!-- dyso-ai:start -->\n<!-- dyso-ai:end -->\nmine\n<!-- dyso-ai:start -->\n<!-- dyso-ai:end -->\n"],
  ]) {
    it(`is left alone and reported when the pair of markers ${name}`, () => {
      const result = run({ "AGENTS.md": own });
      assert.equal(changeAt(result, "AGENTS.md"), undefined);
      assert.equal(reasonsFor(result, "AGENTS.md").length, 1);
    });
  }

  it("gets the section in CLAUDE.md when it is a link to it", () => {
    const result = run({ "CLAUDE.md": "Ours\n" }, [link("AGENTS.md", "CLAUDE.md")]);
    assert.equal(written(result, "CLAUDE.md"), `Ours\n\n${section}\n`);
    assert.equal(changeAt(result, "AGENTS.md"), undefined);
  });
});

describe("AGENTS.md from before the markers", () => {
  const earlier = readFileSync(new URL("./fixtures/agents-before-markers.md", import.meta.url), "utf8");

  it("gets the marked section in place of sections nobody edited", () => {
    const result = run({ "AGENTS.md": earlier });
    const text = written(result, "AGENTS.md");
    assert.equal(text.split("## Implementing a BRD").length, 2);
    assert.equal(text.split("## Where to find things").length, 2);
    assert.equal(text.replace(section, ""), earlier.replace(/## Where to find things[\s\S]*?(?=\n\n## Security)/, ""));
    assert.deepEqual(result.notAdded, []);
  });

  it("keeps a section somebody edited, and reports it", () => {
    const result = run({ "AGENTS.md": earlier.replace("- the code checks in `docs/code-checks.md`", "- `pnpm check`") });
    const text = written(result, "AGENTS.md");
    assert.ok(text.includes("- `pnpm check`"));
    assert.ok(text.includes(section));
    assert.match(reasonsFor(result, "AGENTS.md")[0].what, /Implementing a BRD/);
  });
});

describe("CLAUDE.md", () => {
  it("refers to AGENTS.md when the repository has none", () => {
    assert.equal(written(run(), "CLAUDE.md"), "@AGENTS.md\n");
  });

  it("keeps all its content and gets the missing reference", () => {
    assert.equal(written(run({ "CLAUDE.md": "Be brief." }), "CLAUDE.md"), "Be brief.\n\n@AGENTS.md\n");
  });

  it("gets the reference when it only names AGENTS.md as code", () => {
    assert.ok(written(run({ "CLAUDE.md": "See `@AGENTS.md`.\n" }), "CLAUDE.md").endsWith("\n\n@AGENTS.md\n"));
  });

  for (const [name, files, entries] of [
    ["already refers to it", { "CLAUDE.md": "Hi\n@AGENTS.md\n" }, []],
    ["is a link to it", { "AGENTS.md": "Hi\n" }, [link("CLAUDE.md", "AGENTS.md")]],
  ]) {
    it(`stays as it is when it ${name}`, () => {
      const result = run(files, entries);
      assert.equal(changeAt(result, "CLAUDE.md"), undefined);
      assert.deepEqual(reasonsFor(result, "CLAUDE.md"), []);
    });
  }
});

describe("skills", () => {
  const mine = ".agents/skills/deploy/SKILL.md";
  const claudeMine = ".claude/skills/deploy/SKILL.md";

  it("of the repository stay, and .claude/skills links to the shared folder when missing", () => {
    const result = run({}, [file(mine)]);
    assert.equal(changeAt(result, mine), undefined);
    assert.ok(written(result, ".agents/skills/dyso-clean-code/SKILL.md"));
    assert.deepEqual(changeAt(result, ".claude/skills"), { action: "link", path: ".claude/skills", target: "../.agents/skills", replaces: false });
  });

  it("are linked one by one into a real .claude/skills folder", () => {
    const result = run({}, [file(claudeMine)]);
    assert.equal(changeAt(result, claudeMine), undefined);
    assert.equal(changeAt(result, ".claude/skills"), undefined);
    assert.equal(changeAt(result, ".claude/skills/dyso-clean-code").target, "../../.agents/skills/dyso-clean-code");
  });

  it("go into .claude/skills when .agents/skills is a link to it", () => {
    const result = run({}, [link(".agents/skills", "../.claude/skills"), folder(".claude/skills"), file(claudeMine)]);
    assert.ok(written(result, ".claude/skills/dyso-clean-code/SKILL.md"));
    assert.ok(result.changes.every(({ path, action }) => action !== "link" && !path.startsWith(".agents/")));
  });

  it("with old names are removed only when dyso-ai installed them", () => {
    const old = ".agents/skills/clean-code/SKILL.md";
    const theirs = ".agents/skills/code-reviewer/SKILL.md";
    const result = run({ ".dyso-ai-version": record("skill=clean-code") }, [file(old), file(theirs), folder(".claude/skills"), link(".claude/skills/clean-code", "../../.agents/skills/clean-code")]);
    const deleted = result.changes.filter(({ action }) => action === "delete").map(({ path }) => path);
    assert.deepEqual(deleted, [old, ".claude/skills/clean-code"]);
  });

  it("of the repository with a dyso-ai name are kept and reported", () => {
    const path = ".agents/skills/dyso-clean-code/SKILL.md";
    const result = run({ [path]: "mine" });
    assert.equal(changeAt(result, path), undefined);
    assert.equal(reasonsFor(result, ".agents/skills/dyso-clean-code").length, 1);
    assert.ok(!written(result, ".dyso-ai-version").includes("skill=dyso-clean-code\n"));
  });

  it("are replaced whole in an update", () => {
    const path = ".agents/skills/dyso-clean-code/SKILL.md";
    const gone = ".agents/skills/dyso-clean-code/old.md";
    const result = run({ ".dyso-ai-version": record("skill=dyso-clean-code"), [path]: "older", [gone]: "x" });
    assert.equal(changeAt(result, path).replaces, true);
    assert.equal(changeAt(result, gone).action, "delete");
  });

  it("are reported when a link leads .claude/skills somewhere else", () => {
    const result = run({}, [link(".claude/skills", "../elsewhere")]);
    assert.equal(changeAt(result, ".claude/skills"), undefined);
    assert.equal(reasonsFor(result, ".claude/skills").length, 1);
  });
});

describe("agent settings", () => {
  const added = (path, own) => JSON.parse(written(run({ [path]: JSON.stringify(own) }), path));

  it("keep every value and get the missing ones", () => {
    const own = { mcpServers: { linear: { url: "x" } }, other: [1] };
    const result = added(".mcp.json", own);
    assert.deepEqual(result.mcpServers.linear, own.mcpServers.linear);
    assert.deepEqual(result.other, [1]);
    assert.ok(result.mcpServers.github);
  });

  it("keep the repository's own server whole, and report it", () => {
    const result = run({ ".mcp.json": '{"mcpServers":{"github":{"command":"gh-mcp"}}}' });
    assert.equal(changeAt(result, ".mcp.json"), undefined);
    assert.equal(reasonsFor(result, ".mcp.json")[0].what, "mcpServers.github");
  });

  it("add only the missing items to a list", () => {
    const { ask } = added(".claude/settings.json", { permissions: { ask: ["Bash(rm *)", "mcp__github__push_files"] } }).permissions;
    assert.equal(ask[0], "Bash(rm *)");
    assert.equal(ask.filter((tool) => tool === "mcp__github__push_files").length, 1);
    assert.ok(ask.includes("mcp__github__issue_write"));
  });

  for (const [rule, kept] of [
    ["mcp__github__push_files", ["mcp__github__push_files"]],
    ["mcp__github", ["mcp__github__push_files", "mcp__github__issue_write"]],
    ["mcp__github__*", ["mcp__github__push_files", "mcp__github__issue_write"]],
  ]) {
    it(`do not ask about what the repository already allows with ${rule}`, () => {
      const own = { permissions: { allow: [rule] } };
      const result = run({ ".claude/settings.json": JSON.stringify(own) });
      const { permissions } = JSON.parse(written(result, ".claude/settings.json") ?? JSON.stringify(own));
      assert.deepEqual(permissions.allow, [rule]);
      for (const tool of kept) {
        assert.ok(!permissions.ask?.includes(tool));
        assert.ok(result.notAdded.some(({ what }) => what.endsWith(tool)));
      }
    });
  }

  it("in TOML keep every line, comment and value, and get the missing ones", () => {
    const own = '# ours\nmodel = "x"\n\n[features]\napps = true # we need it\n\n[mcp_servers.linear]\nurl = "y"\n';
    const result = run({ ".codex/config.toml": own });
    const text = written(result, ".codex/config.toml");
    let from = 0;
    for (const line of own.split("\n").filter(Boolean)) {
      from = text.indexOf(line, from);
      assert.notEqual(from, -1, line);
    }
    assert.match(text, /\[features\]\n(?:.+\n)*?omit_skill_descriptions = false\n/);
    assert.match(text, /\[mcp_servers\.github\]\n/);
    assert.ok(text.indexOf("model_instructions_file") < text.indexOf("["));
    assert.deepEqual(reasonsFor(result, ".codex/config.toml").map(({ what }) => what), ["features.apps"]);
  });

  it("in a TOML inline table are left alone and reported", () => {
    const result = run({ ".codex/config.toml": "features = { apps = false }\n" });
    assert.equal(changeAt(result, ".codex/config.toml"), undefined);
    assert.ok(reasonsFor(result, ".codex/config.toml").length > 0);
  });

  for (const [path, text] of [[".mcp.json", '{ // comment\n"a": 1 }'], [".claude/settings.json", "[]"], [".codex/config.toml", "a = = 1"]]) {
    it(`are left alone and reported when ${path} cannot be read`, () => {
      const result = run({ [path]: text });
      assert.equal(changeAt(result, path), undefined);
      assert.equal(reasonsFor(result, path).length, 1);
    });
  }
});

describe("everything else in the repository", () => {
  const script = "scripts/check-acceptance-untouched.sh";

  it("stays, even beside dyso-ai's own files", () => {
    const paths = ["src/a.js", "docs/product-vision.md", "templates/code-layouts/ours.md"];
    const result = run({ ".dyso-ai-version": record() }, paths.map(file));
    for (const path of paths) assert.equal(changeAt(result, path), undefined);
  });

  it("keeps its own file where dyso-ai has one, now and in the next update", () => {
    const files = { [script]: "mine" };
    const first = run(files);
    assert.equal(changeAt(first, script), undefined);
    assert.equal(reasonsFor(first, script).length, 1);
    const [nextFiles, nextEntries] = apply(files, [], first);
    assert.equal(changeAt(run(nextFiles, nextEntries), script), undefined);
  });

  it("does not include dyso-ai's own files, which an update replaces", () => {
    const result = run({ ".dyso-ai-version": record(), [script]: "older" });
    assert.equal(changeAt(result, script).replaces, true);
    assert.equal(changeAt(result, script).executable, true);
  });

  it("is not deleted when the record names a file outside dyso-ai's folders", () => {
    const result = run({ ".dyso-ai-version": record("format=2", "file=src/a.js", "file=templates/../src/a.js", "skill=../../src", "skill=deploy/docs") }, [file("src/a.js"), file(".agents/skills/deploy/docs/a.md")]);
    assert.ok(result.changes.every(({ action }) => action !== "delete"));
  });

  it("is never written through a link", () => {
    const result = run({}, [link(".codex", "../shared"), link("scripts", "tools"), link(".mcp.json", "../shared.json")]);
    assert.ok(result.changes.every(({ path }) => !path.startsWith(".codex/") && !path.startsWith("scripts/")));
    assert.equal(reasonsFor(result, ".codex/config.toml").length, 1);
    assert.equal(reasonsFor(result, script).length, 1);
    assert.equal(changeAt(result, ".mcp.json"), undefined);
    assert.equal(reasonsFor(result, ".mcp.json").length, 1);
  });

  it("is not guessed when the text of a file was not given", () => {
    assert.throws(() => run({}, [file("AGENTS.md")]), /AGENTS\.md/);
  });
});

describe("the repository's own agent instructions", () => {
  for (const [name, files, expected] of [
    ["there are none", {}, false],
    ["dyso-ai wrote them", { "AGENTS.md": template, "CLAUDE.md": "@AGENTS.md\n" }, false],
    ["AGENTS.md has its own", { "AGENTS.md": "Ours" }, true],
    ["CLAUDE.md has its own", { "CLAUDE.md": "Ours\n@AGENTS.md\n" }, true],
  ]) {
    it(`are ${expected ? "" : "not "}reported when ${name}`, () => assert.equal(run(files).hadOwnInstructions, expected));
  }
});

it("changes nothing the second time", () => {
  const files = { "AGENTS.md": "Ours", "CLAUDE.md": "Ours", ".mcp.json": "{}", ".codex/config.toml": "[features]\napps = true\n", ".gitignore": "x" };
  const entries = [file(".claude/skills/own/SKILL.md")];
  const second = run(...apply(files, entries, run(files, entries)));
  assert.deepEqual(second.changes, []);
  assert.ok(second.notAdded.every(({ path }) => path === ".codex/config.toml"));
});

it("sees every path it changes in a new repository", () => {
  for (const { path } of run().changes) {
    assert.ok([...needs.files, ...needs.folders].includes(path), path);
  }
});
