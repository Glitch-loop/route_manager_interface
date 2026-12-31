import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("./productUtils.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const exports = {};
runInNewContext(compiled, { exports, Date, Error });

test("selects the latest unscoped price, ignoring newer scoped prices", () => {
  const prices = [
    { price: 5, created_at: "2026-01-01T00:00:00Z" },
    { price: 7, created_at: "2026-02-01T00:00:00Z" },
    { price: 9, created_at: "2026-03-01T00:00:00Z", id_client: "client" },
    { price: 10, created_at: "invalid", id_location: "location" },
    { price: 11, created_at: "2026-05-01T00:00:00Z", id_route_day: "route" },
  ];
  assert.equal(exports.getLatestBasePrice(prices), prices[1]);
  assert.equal(exports.getLatestBasePrice([prices[2]]), undefined);
});

test("reports invalid creation dates for base prices", () => {
  assert.throws(
    () => exports.getLatestBasePrice([{ price: 5, created_at: "invalid" }]),
    /fecha inválida/,
  );
});
