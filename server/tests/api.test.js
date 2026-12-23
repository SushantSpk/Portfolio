require("./helpers/testEnv");

const { after, before, describe, test } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const app = require("../index");
const { getSupabase } = require("../config/supabase");

const validMessage = {
  name: "Test Visitor",
  email: "visitor@example.com",
  company: "",
  message: "I would like to talk about a project.",
};

describe("public API", () => {
  test("health check answers without configuration details", async () => {
    const res = await request(app).get("/api/health");
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { status: "ok" });
  });

  test("sends security headers and hides the framework", async () => {
    const res = await request(app).get("/api/health");
    assert.equal(res.headers["x-content-type-options"], "nosniff");
    assert.ok(res.headers["content-security-policy"]);
    assert.equal(res.headers["x-powered-by"], undefined);
  });

  test("only allows the configured site to call it from a browser", async () => {
    const res = await request(app).get("/api/health").set("Origin", "https://attacker.example");
    assert.equal(res.headers["access-control-allow-origin"], "http://localhost:5173");
  });

  test("unknown routes get a JSON 404", async () => {
    const res = await request(app).get("/api/does-not-exist");
    assert.equal(res.status, 404);
    assert.deepEqual(res.body, { error: "Route not found." });
  });
});

describe("contact form", () => {
  test("rejects invalid input and names the fields", async () => {
    const res = await request(app)
      .post("/api/contact")
      .send({ ...validMessage, email: "not-an-email", message: "short" });
    assert.equal(res.status, 400);
    assert.deepEqual(res.body.details.map((detail) => detail.field).sort(), ["email", "message"]);
  });

  test("answers bots that fill the hidden field without storing anything", async () => {
    // The test database address is unreachable, so a 201 proves no insert was attempted.
    const res = await request(app)
      .post("/api/contact")
      .send({ ...validMessage, website: "https://spam.example" });
    assert.equal(res.status, 201);
    assert.deepEqual(res.body, { message: "Message received." });
  });
});

describe("admin API", () => {
  const auth = getSupabase().auth;
  const realGetUser = auth.getUser;

  // Stands in for Supabase Auth: each token maps to a signed-in user (or none).
  before(() => {
    auth.getUser = async (token) => {
      const users = {
        "admin-token": { email: "Admin@Example.com" },
        "visitor-token": { email: "someone@example.com" },
      };
      return users[token]
        ? { data: { user: users[token] }, error: null }
        : { data: { user: null }, error: new Error("invalid JWT") };
    };
  });

  after(() => {
    auth.getUser = realGetUser;
  });

  test("session check needs a login and is never cached", async () => {
    const res = await request(app).get("/api/admin/session");
    assert.equal(res.status, 401);
    assert.equal(res.headers["cache-control"], "no-store");
  });

  test("rejects an invalid or expired session", async () => {
    const res = await request(app).get("/api/admin/session").set("Authorization", "Bearer expired-token");
    assert.equal(res.status, 401);
  });

  test("turns away signed-in users who are not the admin", async () => {
    const res = await request(app).get("/api/admin/session").set("Authorization", "Bearer visitor-token");
    assert.equal(res.status, 403);
  });

  test("confirms the admin, ignoring letter case in the email", async () => {
    const res = await request(app).get("/api/admin/session").set("Authorization", "Bearer admin-token");
    assert.equal(res.status, 200);
    assert.equal(res.body.email, "Admin@Example.com");
    assert.equal(res.headers["cache-control"], "no-store");
  });

  for (const [method, path] of [
    ["put", "/api/admin/profile"],
    ["get", "/api/admin/messages"],
    ["post", "/api/admin/projects"],
    ["delete", "/api/admin/projects/some-id"],
    ["post", "/api/admin/upload"],
  ]) {
    test(`${method.toUpperCase()} ${path} needs a login`, async () => {
      const res = await request(app)[method](path);
      assert.equal(res.status, 401);
    });
  }
});
