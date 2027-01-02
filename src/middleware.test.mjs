import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const require = createRequire(import.meta.url);
const { NextRequest } = require("next/server");
const source = readFileSync(new URL("./middleware.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const exports = {};
runInNewContext(compiled, {
  exports,
  URL,
  require: (name) => {
    if (name === "@/shared/constants/auth") return { AUTH_COOKIE_NAME: "auth_token" };
    return require(name);
  },
});

test("redirects unauthenticated page requests to login", () => {
  for (const path of ["/", "/products", "/analytics?date=today"]) {
    const response = exports.middleware(new NextRequest(`https://example.test${path}`));
    assert.equal(response.status, 307);
    assert.equal(response.headers.get("location"), "https://example.test/login");
  }
});

test("allows login, API requests, and requests with a session cookie", () => {
  for (const path of ["/login", "/api/security/login"]) {
    const response = exports.middleware(new NextRequest(`https://example.test${path}`));
    assert.equal(response.headers.get("x-middleware-next"), "1");
  }
  const request = new NextRequest("https://example.test/products", {
    headers: { cookie: "auth_token=example" },
  });
  assert.equal(exports.middleware(request).headers.get("x-middleware-next"), "1");
});
