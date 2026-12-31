import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("./productActions.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;

function createActions() {
  const calls = [];
  let failure;
  const apiClient = Object.fromEntries(["post", "patch", "delete"].map((method) => [
    method,
    async (...args) => {
      calls.push([method, ...args]);
      if (failure) throw failure;
    },
  ]));
  const exports = {};
  runInNewContext(compiled, {
    exports,
    Error,
    encodeURIComponent,
    require: (name) => name === "@/infrastructure/datasources/BackendDatasource" ? { apiClient } : {},
  });
  return { actions: exports, calls, fail: () => { failure = new Error("backend unavailable"); } };
}

const plain = (value) => JSON.parse(JSON.stringify(value));

test("creates products and prices without server-generated fields", async () => {
  const { actions, calls } = createActions();
  await actions.insertProduct({
    product_name: "Agua", cost: 5, quantity_presentation: 600, order_to_show: 1,
    id_measurement_unit: "unit", base_price: 8,
  });
  await actions.insertProductPrice("product/1", { price: 9 });
  assert.deepEqual(plain(calls), [
    ["post", "/products", {
      product_name: "Agua", cost: 5, quantity_presentation: 600, order_to_show: 1,
      id_measurement_unit: "unit", base_price: 8,
    }],
    ["post", "/products/product%2F1/prices", { price: 9 }],
  ]);
});

test("updates product fields and changes product status", async () => {
  const { actions, calls } = createActions();
  await actions.updateProduct({
    id_product: "product/1", product_name: "Agua", cost: 5, quantity_presentation: 600,
    order_to_show: 2, id_measurement_unit: "unit", barcode: "", product_status: 1, product_price: [],
  });
  await actions.deactivateProduct("product/1");
  await actions.reactivateProduct("product/1");
  assert.deepEqual(plain(calls), [
    ["patch", "/products/product%2F1", {
      product_name: "Agua", cost: 5, quantity_presentation: 600, order_to_show: 2,
      id_measurement_unit: "unit", barcode: "",
    }],
    ["patch", "/products/product%2F1/deactivate"],
    ["patch", "/products/product%2F1/reactivate"],
  ]);
});

test("surfaces product and price creation failures", async () => {
  const { actions, fail } = createActions();
  fail();
  await assert.rejects(actions.insertProduct({}), /Failed to insert product: backend unavailable/);
  await assert.rejects(actions.insertProductPrice("product", { price: 9 }), /Failed to insert product price: backend unavailable/);
});
