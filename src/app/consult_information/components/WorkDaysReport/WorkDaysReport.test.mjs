import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("./WorkDaysReport.tsx", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;

function findAll(node, type, found = []) {
  if (Array.isArray(node)) node.forEach((child) => findAll(child, type, found));
  else if (node?.props) {
    if (node.type === type) found.push(node);
    findAll(node.props.children, type, found);
  }
  return found;
}

function createReport(props) {
  const states = [];
  let index = 0;
  const exports = {};
  const element = (type, elementProps) => ({ type, props: elementProps });
  runInNewContext(compiled, {
    exports,
    require: (name) => {
      if (name === "react/jsx-runtime") return { jsx: element, jsxs: element };
      if (name === "react") return { useState: (initial) => {
        const current = index++;
        if (!(current in states)) states[current] = initial;
        return [states[current], (value) => {
          states[current] = typeof value === "function" ? value(states[current]) : value;
        }];
      } };
      if (name === "@mui/material") {
        return { Autocomplete: "Autocomplete", Button: "Button", Chip: "Chip", TextField: "TextField" };
      }
      if (name === "@/shared/components/DatePicker/DatePicker") return { default: "DatePicker" };
      if (name === "@/shared/hooks/users/useUsers") {
        return { useUsers: () => ({ users: [], isLoading: false, error: null }) };
      }
      throw new Error(`Unexpected import: ${name}`);
    },
  });
  return () => {
    index = 0;
    const tree = exports.default(props);
    return {
      select: findAll(tree, "Autocomplete")[0],
      picker: findAll(tree, "DatePicker")[0],
      buttons: findAll(tree, "Button"),
      chips: findAll(tree, "Chip"),
    };
  };
}

test("reports can be generated only with vendors and dates, up to 15 days", () => {
  const calls = [];
  const render = createReport({
    onGeneratePerformanceReport: (parameters) => calls.push(["performance", parameters]),
    onGenerateLogbooks: (parameters) => calls.push(["logbooks", parameters]),
  });
  const enabled = () => render().buttons.map((button) => !button.props.disabled);
  const vendor = { id_user: "1", name: "Ana" };

  assert.equal(render().picker.props.maxDates, 15);
  assert.deepEqual(enabled(), [false, false]);
  render().select.props.onChange(null, [vendor]);
  assert.deepEqual(enabled(), [false, false]);
  render().picker.props.setSelectedDates(["2026-03-01"]);
  assert.deepEqual(enabled(), [true, true]);

  render().buttons.forEach((button) => button.props.onClick());
  assert.deepEqual(calls.map(([name]) => name), ["performance", "logbooks"]);
  assert.deepEqual(Array.from(calls[1][1].vendors), [vendor]);

  render().chips[0].props.onDelete();
  assert.equal(render().chips.length, 0);
  assert.deepEqual(enabled(), [false, false]);
});
