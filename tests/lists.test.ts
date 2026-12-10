import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { openCountLabel, parseListId, parseListName } from "../src/features/lists/validation.ts";

describe("parseListName", () => {
  it("trims a usable name", () => {
    assert.deepEqual(parseListName("  Groceries  "), { ok: true, name: "Groceries" });
  });

  it("rejects an empty name", () => {
    const result = parseListName("");
    assert.equal(result.ok, false);
  });

  it("rejects a name that is only spaces", () => {
    const result = parseListName("   \n\t ");
    assert.equal(result.ok, false);
    if (!result.ok) assert.match(result.error, /spaces/i);
  });

  it("rejects a name longer than 100 characters", () => {
    const result = parseListName("a".repeat(101));
    assert.equal(result.ok, false);
  });

  it("accepts a name of exactly 100 characters", () => {
    const name = "a".repeat(100);
    assert.deepEqual(parseListName(name), { ok: true, name });
  });

  it("rejects a missing value", () => {
    assert.equal(parseListName(null).ok, false);
  });
});

describe("parseListId", () => {
  it("accepts a uuid", () => {
    const id = "550e8400-e29b-41d4-a716-446655440000";
    assert.deepEqual(parseListId(id), { ok: true, id });
  });

  it("rejects a guessed id", () => {
    assert.equal(parseListId("alice-list").ok, false);
    assert.equal(parseListId("../lists/1").ok, false);
  });
});

describe("openCountLabel", () => {
  it("describes open tasks", () => {
    assert.equal(openCountLabel(0), "No open tasks");
    assert.equal(openCountLabel(1), "1 open task");
    assert.equal(openCountLabel(2), "2 open tasks");
  });
});
