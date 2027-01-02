import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("./LoginForm.tsx", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;

function createForm(authenticate) {
  const states = [];
  let index = 0;
  const navigation = [];
  const exports = {};
  const element = (type, props) => ({ type, props });
  runInNewContext(compiled, {
    exports,
    require: (name) => {
      if (name === "react/jsx-runtime") return { jsx: element, jsxs: element };
      if (name === "react") return { useState: (initial) => {
        const current = index++;
        if (!(current in states)) states[current] = initial;
        return [states[current], (value) => { states[current] = value; }];
      } };
      if (name === "next/navigation") return { useRouter: () => ({
        replace: (path) => navigation.push(path),
        refresh: () => navigation.push("refresh"),
      }) };
      if (name === "@/app/login/actions") return { authenticate };
      throw new Error(`Unexpected import: ${name}`);
    },
  });
  function render() {
    index = 0;
    return exports.default({ destination: "/" }).props.children;
  }
  function setCredentials(cellphone, password) {
    const children = render().props.children;
    children[1].props.children[1].props.onChange({ target: { value: cellphone } });
    children[2].props.children[1].props.onChange({ target: { value: password } });
  }
  return { render, setCredentials, navigation };
}

test("submits entered credentials and navigates after successful login", async () => {
  const calls = [];
  let resolveLogin;
  const form = createForm((cellphone, password) => {
    calls.push([cellphone, password]);
    return new Promise((resolve) => { resolveLogin = resolve; });
  });
  form.setCredentials(" 123 ", " password ");
  const submission = form.render().props.onSubmit({ preventDefault() {} });
  assert.equal(form.render().props.children[4].props.disabled, true);
  assert.deepEqual(calls, [["123", " password "]]);
  assert.equal(form.navigation.length, 0);
  resolveLogin(true);
  await submission;
  assert.deepEqual(form.navigation, ["/", "refresh"]);
});

test("displays an error and stays on login when authentication fails", async () => {
  const form = createForm(async () => false);
  form.setCredentials("123", "wrong");
  await form.render().props.onSubmit({ preventDefault() {} });
  const children = form.render().props.children;
  assert.equal(children[3].props.role, "alert");
  assert.equal(children[4].props.disabled, false);
  assert.equal(form.navigation.length, 0);
});
