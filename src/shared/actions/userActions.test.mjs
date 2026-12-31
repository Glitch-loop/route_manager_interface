import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("./userActions.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;

function createActions(get) {
  const exports = {};
  runInNewContext(compiled, {
    exports,
    Error,
    require: (name) => {
      if (name === "@/infrastructure/datasources/BackendDatasource") return { apiClient: { get } };
      throw new Error(`Unexpected import: ${name}`);
    },
  });
  return exports;
}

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
