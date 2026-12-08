import { strict as assert } from "node:assert";
import { test } from "node:test";
import Papa from "papaparse";
import { parseBackupCsv } from "./parseBackupCsv.ts";

const headers = [
  "phase_order", "phase_name", "entity_name", "row_order", "record_id",
  "is_synced", "is_deleted", "updated_at", "payload",
];
const row = [
  "2", "transactions_and_inventory", "route_transactions", "1", "00123",
  "0", "0", "2026-07-28T19:58:30", JSON.stringify({ text: "comma, quote \" and\nnewline", code: "001" }),
];
const csv = (rows) => Papa.unparse({ fields: headers, data: rows });

test("parses quoted JSON and retains string values and row order", () => {
  const second = ["3", "descriptions", "id_transaction_description", "2", "002", "", "", "", '{"id":"002"}'];
  const result = parseBackupCsv(`${csv([row, second])}\r\n\r\n`);
  assert.equal(result.length, 2);
  assert.deepEqual(result[0], {
    phase_order: 2,
    phase_name: "transactions_and_inventory",
    entity_name: "route_transactions",
    row_order: 1,
    record_id: "00123",
    is_synced: 0,
    is_deleted: 0,
    updated_at: "2026-07-28T19:58:30",
    payload: { text: "comma, quote \" and\nnewline", code: "001" },
  });
  assert.equal(result[1].record_id, "002");
  assert.equal(result[1].is_synced, null);
  assert.equal(result[1].is_deleted, null);
  assert.equal(result[1].updated_at, null);
});

test("rejects malformed rows, invalid JSON and missing headers", () => {
  assert.throws(() => parseBackupCsv("phase_order,payload\n1,{}"), /missing columns/);
  assert.throws(() => parseBackupCsv(csv([])), /no rows/);
  assert.throws(() => parseBackupCsv(csv([[...row.slice(0, 8), "{"]])), /invalid payload JSON/);
  assert.throws(() => parseBackupCsv(csv([[...row.slice(0, 8), "null"]])), /payload must be a JSON object/);
  assert.throws(() => parseBackupCsv(csv([["2x", ...row.slice(1)]])), /phase_order must be an integer/);
  assert.throws(() => parseBackupCsv(`${csv([row])}\n1,too,few`), /Invalid backup CSV/);
});

test("accepts a UTF-8 BOM and rejects duplicate headers", () => {
  assert.equal(parseBackupCsv(`\uFEFF${csv([row])}`)[0].record_id, "00123");
  assert.throws(
    () => parseBackupCsv(`${headers.join(",")},payload\n${Papa.unparse([row.concat("{}")])}`),
    /duplicate column names/,
  );
});
