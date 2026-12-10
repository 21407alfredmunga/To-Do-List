import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { mapAuthError, parseCredentials, safeNextPath } from "../src/features/auth/validation.ts";

describe("parseCredentials", () => {
  it("rejects a blank email and a blank password", () => {
    assert.equal(parseCredentials("  ", "secret", "login").ok, false);
    assert.equal(parseCredentials("ada@example.com", "", "login").ok, false);
  });

  it("rejects an invalid email", () => {
    const result = parseCredentials("not-an-email", "secret", "login");
    assert.equal(result.ok, false);
  });

  it("normalizes a valid login", () => {
    assert.deepEqual(parseCredentials(" Ada@Example.com ", "secret", "login"), {
      ok: true,
      email: "ada@example.com",
      password: "secret",
    });
  });

  it("rejects a short signup password and keeps the password untrimmed", () => {
    assert.equal(parseCredentials("ada@example.com", "short", "signup").ok, false);
    assert.deepEqual(parseCredentials("ada@example.com", "  longer ", "signup"), {
      ok: true,
      email: "ada@example.com",
      password: "  longer ",
    });
  });
});

describe("safeNextPath", () => {
  it("allows a list path and rejects anything else", () => {
    assert.equal(safeNextPath("/lists"), "/lists");
    assert.equal(safeNextPath("/lists/550e8400-e29b-41d4-a716-446655440000"), "/lists/550e8400-e29b-41d4-a716-446655440000");
    assert.equal(safeNextPath("https://evil.example/lists"), "/lists");
    assert.equal(safeNextPath("//evil.example"), "/lists");
    assert.equal(safeNextPath("/login"), "/lists");
    assert.equal(safeNextPath(null), "/lists");
  });
});

describe("mapAuthError", () => {
  it("uses clear messages for wrong credentials and duplicate accounts", () => {
    assert.equal(mapAuthError("invalid_credentials", "Invalid login credentials", "login"), "Email or password is incorrect.");
    assert.match(mapAuthError("user_already_exists", "User already registered", "signup"), /already exists/i);
    assert.equal(mapAuthError(undefined, "database timeout", "signup"), "Could not create the account. Try again.");
  });
});
