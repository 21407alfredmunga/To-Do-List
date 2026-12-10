import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readAuthFields, validateAuthFields } from "../src/features/auth/validation.ts";

function fields(email: string, password: string) {
  const formData = new FormData();
  formData.set("email", email);
  formData.set("password", password);
  return readAuthFields(formData);
}

describe("validateAuthFields", () => {
  it("rejects a blank email and a blank password", () => {
    const errors = validateAuthFields(fields("  ", ""), "login");
    assert.equal(errors.email, "Enter your email address.");
    assert.equal(errors.password, "Enter your password.");
  });

  it("rejects an invalid email", () => {
    const errors = validateAuthFields(fields("not-an-email", "long-enough"), "login");
    assert.match(errors.email ?? "", /valid email/i);
  });

  it("normalizes a valid login", () => {
    const parsed = fields(" Ada@Example.com ", "secret");
    assert.deepEqual(parsed, { email: "ada@example.com", password: "secret" });
    assert.deepEqual(validateAuthFields(parsed, "login"), {});
  });

  it("rejects a short signup password and keeps the password untrimmed", () => {
    assert.match(validateAuthFields(fields("ada@example.com", "short"), "signup").password ?? "", /8 characters/);
    const parsed = fields("ada@example.com", "  longer ");
    assert.equal(parsed.password, "  longer ");
    assert.deepEqual(validateAuthFields(parsed, "signup"), {});
  });
});
