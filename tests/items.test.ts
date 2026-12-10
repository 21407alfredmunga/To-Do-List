import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseDone, parseItemId, parseItemText } from "../src/features/items/validation.ts";

describe("parseItemText", () => {
  it("trims a usable task", () => {
    assert.deepEqual(parseItemText("  Buy milk  "), { ok: true, text: "Buy milk" });
  });

  it("rejects an empty task and a task that is only spaces", () => {
    assert.equal(parseItemText("").ok, false);
    const spaces = parseItemText(" \n\t ");
    assert.equal(spaces.ok, false);
    if (!spaces.ok) assert.match(spaces.error, /spaces/i);
  });

  it("rejects a task longer than 500 characters and accepts exactly 500", () => {
    assert.equal(parseItemText("a".repeat(501)).ok, false);
    const text = "a".repeat(500);
    assert.deepEqual(parseItemText(text), { ok: true, text });
  });
});

describe("parseItemId", () => {
  it("accepts a uuid and rejects a guessed id", () => {
    const id = "550e8400-e29b-41d4-a716-446655440000";
    assert.deepEqual(parseItemId(id), { ok: true, id });
    assert.equal(parseItemId("alice-item").ok, false);
  });
});

describe("parseDone", () => {
  it("accepts only true and false", () => {
    assert.deepEqual(parseDone("true"), { ok: true, isDone: true });
    assert.deepEqual(parseDone("false"), { ok: true, isDone: false });
    assert.equal(parseDone("1").ok, false);
    assert.equal(parseDone("done").ok, false);
  });
});
