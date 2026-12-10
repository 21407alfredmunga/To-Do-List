import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));

function walk(dir: string, files: string[] = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".next" || entry.name === ".git") continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path, files);
    else files.push(path);
  }
  return files;
}

describe("credential and secret handling", () => {
  it("does not track environment files or private keys", () => {
    const tracked = execFileSync("git", ["ls-files"], { cwd: root, encoding: "utf8" }).split("\n");
    const secrets = tracked.filter((file) => /(^|\/)\.env($|\.)/.test(file) && !file.endsWith(".env.example"));
    const keys = tracked.filter((file) => /\.(pem|key)$/.test(file));
    assert.deepEqual(secrets, []);
    assert.deepEqual(keys, []);
  });

  it("keeps passwords in Supabase Auth and out of the application schema", () => {
    const sql = readFileSync(join(root, "supabase/migrations/20261210090000_create_lists_and_items.sql"), "utf8");
    assert.match(sql, /enable row level security/);
    assert.match(sql, /lists_select_own/);
    assert.match(sql, /items_select_own/);
    assert.match(sql, /items_update_own/);
    assert.doesNotMatch(sql, /\bpassword\b/i);
    assert.match(sql, /references auth\.users/);
  });

  it("does not log passwords or embed a service-role key", () => {
    const files = walk(join(root, "src")).filter((file) => /\.(ts|tsx)$/.test(file));
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      assert.doesNotMatch(text, /sb_secret_/);
      assert.doesNotMatch(text, /SUPABASE_SERVICE_ROLE/);
      assert.doesNotMatch(text, /console\.(log|debug|info|error|warn)\([^)]*password/i);
    }
  });
});
