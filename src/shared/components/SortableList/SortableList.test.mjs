import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import * as helpers from "@dnd-kit/helpers";
import ts from "typescript";

const source = readFileSync(new URL("./SortableList.tsx", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;
const exports = {};
const element = (type, props) => ({ type, props });
runInNewContext(compiled, {
  exports,
  require: (name) => {
    if (name === "react/jsx-runtime") return { jsx: element, jsxs: element };
    if (name === "@dnd-kit/helpers") return helpers;
    if (name === "@dnd-kit/react") return { DragDropProvider: "provider" };
    if (name === "@dnd-kit/react/sortable") {
      return { useSortable: () => ({ ref: () => {}, handleRef: () => {}, isDragging: false }) };
    }
    throw new Error(`Unexpected import: ${name}`);
  },
});

const items = [{ id: "a", label: "Agua" }, { id: "b", label: "Jugo" }];
const ids = (list) => Array.from(list, (item) => item.id);

test("arrow buttons reorder items and disable movement beyond the list", () => {
  let changed;
  const tree = exports.default({ items, onOrderChange: (value) => { changed = value; } });
  const rows = tree.props.children.props.children.map((row) => row.type(row.props));
  const firstButtons = rows[0].props.children[1].props.children;
  const lastButtons = rows[1].props.children[1].props.children;
  assert.equal(firstButtons[0].props.disabled, true);
  assert.equal(lastButtons[1].props.disabled, true);
  firstButtons[1].props.onClick();
  assert.deepEqual(ids(changed), ["b", "a"]);
});

test("dragging reports the new order, while canceled or disabled drags do not", () => {
  const changes = [];
  const onOrderChange = (value) => changes.push(ids(value));
  const drag = { canceled: false, operation: { source: { id: "a", index: 1 }, target: { id: "b" } } };
  exports.default({ items, onOrderChange }).props.onDragEnd(drag);
  assert.deepEqual(changes, [["b", "a"]]);
  exports.default({ items, onOrderChange }).props.onDragEnd({ ...drag, canceled: true });
  exports.default({ items, onOrderChange, disabled: true }).props.onDragEnd(drag);
  assert.equal(changes.length, 1);
});
