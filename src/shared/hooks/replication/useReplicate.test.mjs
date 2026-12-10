import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("./useReplicate.tsx", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;

const steps = ["start", "stores", "transactions", "inventory", "dayOperations", "finish"];
const rows = [
  { payload: { kind: "workday", id_work_day: "workday-1" } },
  { payload: { kind: "store" } },
  { payload: { kind: "transaction" } },
  { payload: { kind: "inventory" } },
  { payload: { kind: "dayOperation" } },
];

function createReplication(failures = []) {
  const calls = [];
  const notifications = [];
  const invoke = async (step) => {
    calls.push(step);
    if (failures.includes(step)) throw new Error(`${step} failed`);
  };
  const modules = {
    "@/shared/actions/locationActions": { upsertStores: () => invoke("stores") },
    "@/shared/actions/transactionActions": { upsertRouteTransactions: () => invoke("transactions") },
    "@/shared/actions/inventoryOperationActions": { upsertInventoryOperations: () => invoke("inventory") },
    "@/shared/actions/workShiftActions": {
      upsertWorkdayInformations: (_rows, starting) => invoke(starting ? "start" : "finish"),
      upsertDayOperations: () => invoke("dayOperations"),
    },
    "@/shared/guards/server-models/isStoreServerModel": { isStoreServerModel: (p) => p.kind === "store" },
    "@/shared/guards/server-models/isDayOperationServerModel": { isDayOperationServerModel: (p) => p.kind === "dayOperation" },
    "@/shared/guards/server-models/isWorkDayInformationServerModel": { isWorkDayInformationServerModel: (p) => p.kind === "workday" },
    "@/shared/guards/server-models/isRouteTransactionServerModel": { isRouteTransactionServerModel: (p) => p.kind === "transaction" },
    "@/shared/guards/server-models/isInventoryOperationServerModel": { isInventoryOperationServerModel: (p) => p.kind === "inventory" },
    "./parseBackupCsv": { parseBackupCsv: () => rows },
  };
  const exports = {};
  runInNewContext(compiled, {
    exports,
    require: (name) => {
      assert.ok(name in modules, `Unexpected import: ${name}`);
      return modules[name];
    },
    console: { log() {}, error() {} },
  });
  return {
    calls,
    notifications,
    run: () => exports.default().replicateWorkDayShift("csv", (message, type) => notifications.push({ message, type })),
  };
}

test("synchronizes all concepts in order and reports progress", async () => {
  const replication = createReplication();
  await replication.run();
  assert.deepEqual(replication.calls, steps);
  assert.equal(replication.notifications.filter(({ type }) => type === "info").length, 7);
  assert.equal(replication.notifications.filter(({ type }) => type === "error").length, 0);
});

test("reports each failed concept, continues, and rejects the file", async () => {
  for (const step of steps) {
    const replication = createReplication([step]);
    await assert.rejects(replication.run(), /No se pudieron sincronizar todos los conceptos/);
    assert.deepEqual(replication.calls, steps);
    assert.equal(replication.notifications.filter(({ type }) => type === "error").length, 1, step);
  }
  const replication = createReplication(["stores", "inventory"]);
  await assert.rejects(replication.run(), /No se pudieron sincronizar todos los conceptos/);
  assert.deepEqual(replication.calls, steps);
  assert.equal(replication.notifications.filter(({ type }) => type === "error").length, 2);
});
