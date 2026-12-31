import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const require = createRequire(import.meta.url);
const source = readFileSync(new URL("./page.tsx", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;

function renderPage(hookState) {
  const exports = {};
  runInNewContext(compiled, {
    exports,
    require: (name) => {
      if (name === "@/shared/hooks/users/useUsers") return { useUsers: () => hookState };
      return require(name);
    },
  });
  return renderToStaticMarkup(createElement(exports.default));
}

test("renders users read-only and disables unsupported mutations", () => {
  const html = renderPage({
    users: [{ id_user: "1", name: "Ana", cellphone: null, password: "secret", status: 1 }],
    isLoading: false,
    error: null,
    fetchUsers: () => {},
  });
  assert.match(html, /Ana/);
  assert.match(html, /No disponible/);
  assert.doesNotMatch(html, /secret/);
  for (const label of ["Insertar", "Actualizar", "Eliminar"]) {
    assert.match(html, new RegExp(`<button[^>]*disabled[^>]*>${label}</button>`));
  }
});

test("shows a loading error rather than stale or empty-list content", () => {
  const html = renderPage({
    users: [{ id_user: "1", name: "Ana", cellphone: null }],
    isLoading: false,
    error: "failed",
    fetchUsers: () => {},
  });
  assert.match(html, /No se pudieron cargar los usuarios/);
  assert.doesNotMatch(html, /Ana|No hay usuarios/);
});
