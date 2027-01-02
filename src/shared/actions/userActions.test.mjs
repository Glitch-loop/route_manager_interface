import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("./userActions.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;

function createActions(get, post, setAuthTokenCookie) {
  const exports = {};
  runInNewContext(compiled, {
    exports,
    Error,
    require: (name) => {
      if (name === "@/infrastructure/datasources/BackendDatasource") return { apiClient: { get, post, setAuthTokenCookie } };
      throw new Error(`Unexpected import: ${name}`);
    },
  });
  return exports;
}

test("waits for the session cookie before returning a login token", async () => {
  let resolveCookie;
  let cookieToken;
  let completed = false;
  const actions = createActions(undefined, async (path, body) => {
    assert.equal(path, "/security/login");
    assert.equal(body.cellphone, "123");
    assert.equal(body.password, "password");
    return "token";
  }, (token) => {
    cookieToken = token;
    return new Promise((resolve) => { resolveCookie = resolve; });
  });
  const result = actions.login("123", "password").then((value) => {
    completed = true;
    return value;
  });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(cookieToken, "token");
  assert.equal(completed, false);
  resolveCookie();
  assert.equal(await result, "token");
});

test("does not report successful login when credentials or cookie storage fail", async () => {
  let cookieCalled = false;
  const noToken = createActions(undefined, async () => "", async () => { cookieCalled = true; });
  assert.equal(await noToken.login("123", "bad"), null);
  const invalidToken = createActions(undefined, async () => ({ token: "token" }), async () => { cookieCalled = true; });
  assert.equal(await invalidToken.login("123", "bad"), null);
  assert.equal(cookieCalled, false);
  const failedCookie = createActions(undefined, async () => "token", async () => { throw new Error("cookie failed"); });
  assert.equal(await failedCookie.login("123", "password"), null);
});

test("returns the users from the backend response", async () => {
  const users = [{ id_user: "1", name: "Ana", cellphone: null, password: null, status: 1 }];
  const actions = createActions(async (path) => {
    assert.equal(path, "/users");
    return { data: users };
  });
  assert.equal(await actions.getAllUsers(), users);
});

test("reports user retrieval failures rather than returning an empty list", async () => {
  const actions = createActions(async () => { throw new Error("backend unavailable"); });
  await assert.rejects(actions.getAllUsers(), /Failed to retrieve users: backend unavailable/);
});
