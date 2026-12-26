import assert from "node:assert/strict";
import test from "node:test";
import { resolveOrigin } from "../src/lib/origin.ts";

const vercelDomain = "example.vercel.app";

test("the live Vercel deployment uses its production domain when no address is configured", () => {
  assert.equal(resolveOrigin({ vercelEnv: "production", vercelDomain }), "https://example.vercel.app");
  assert.equal(resolveOrigin({ configured: "", vercelEnv: "production", vercelDomain }), "https://example.vercel.app");
  assert.equal(resolveOrigin({ configured: "http://localhost:3000", vercelEnv: "production", vercelDomain }), "https://example.vercel.app");
});

test("a configured HTTPS address wins and loses any path", () => {
  assert.equal(resolveOrigin({ configured: "https://www.example.org/", vercelEnv: "production", vercelDomain }), "https://www.example.org");
});

test("preview and local copies have no public address", () => {
  assert.equal(resolveOrigin({ vercelEnv: "preview", vercelDomain }), undefined);
  assert.equal(resolveOrigin({ vercelEnv: "production" }), undefined);
  for (const configured of [undefined, "", "not a url", "http://example.org", "http://localhost:3000", "https://localhost:3000", "https://127.0.0.1"]) assert.equal(resolveOrigin({ configured }), undefined, String(configured));
});
