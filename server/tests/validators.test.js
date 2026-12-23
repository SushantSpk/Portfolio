const { describe, test } = require("node:test");
const assert = require("node:assert/strict");
const { contactSchema } = require("../validators/contact.validator");
const { optionalUrl } = require("../validators/common");

describe("contact form schema", () => {
  const valid = {
    name: "Test Visitor",
    email: "visitor@example.com",
    message: "I would like to talk about a project.",
  };

  test("accepts a normal message and trims it", () => {
    const result = contactSchema.safeParse({ ...valid, name: "  Test Visitor  " });
    assert.equal(result.success, true);
    assert.equal(result.data.name, "Test Visitor");
  });

  test("enforces the same limits as the form fields", () => {
    assert.equal(contactSchema.safeParse({ ...valid, name: "A" }).success, false);
    assert.equal(contactSchema.safeParse({ ...valid, name: "x".repeat(81) }).success, false);
    assert.equal(contactSchema.safeParse({ ...valid, email: "nope" }).success, false);
    assert.equal(contactSchema.safeParse({ ...valid, message: "Too short" }).success, false);
    assert.equal(contactSchema.safeParse({ ...valid, message: "x".repeat(3001) }).success, false);
  });
});

describe("optionalUrl", () => {
  test("accepts web links, paths on this site, anchors and empty values", () => {
    for (const value of ["", "https://example.com/case-study", "http://localhost:5173", "/assets/photo.webp", "#contact", "mailto:hello@example.com"]) {
      assert.equal(optionalUrl.safeParse(value).success, true, value);
    }
  });

  test("rejects script, data and protocol-relative URLs", () => {
    for (const value of ["javascript:alert(1)", "data:text/html,<script>alert(1)</script>", "ftp://example.com", "//attacker.example/x"]) {
      assert.equal(optionalUrl.safeParse(value).success, false, value);
    }
  });
});
