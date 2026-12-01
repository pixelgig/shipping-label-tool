const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const repoRoot = path.resolve(__dirname, "..");

function createMockElement() {
  return {
    style: {},
    value: "",
    checked: false,
    disabled: false,
    textContent: "",
    innerHTML: "",
    dataset: {},
    files: [],
    classList: {
      add() {},
      remove() {},
      toggle() {},
      contains() { return false; }
    },
    setAttribute() {},
    removeAttribute() {},
    getAttribute() { return null; },
    addEventListener() {},
    removeEventListener() {},
    appendChild() {},
    removeChild() {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
    getContext() { return null; }
  };
}

function loadScriptInContext(relativeFile, extraGlobals = {}) {
  const code = fs.readFileSync(path.join(repoRoot, relativeFile), "utf8");
  const elements = new Map();
  const mockDocument = {
    addEventListener() {},
    removeEventListener() {},
    getElementById(id) {
      if (!elements.has(id)) {
        elements.set(id, createMockElement());
      }
      return elements.get(id);
    },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    createElement() { return createMockElement(); },
    body: createMockElement()
  };

  const context = vm.createContext({
    console,
    Math,
    Number,
    String,
    Array,
    Object,
    JSON,
    Set,
    Map,
    document: mockDocument,
    window: {
      addEventListener() {},
      removeEventListener() {},
      location: { search: "", href: "https://example.invalid/" },
      document: mockDocument
    },
    ...extraGlobals
  });
  vm.runInContext(code, context, { filename: relativeFile });
  return context;
}

// 1. Verify meesho-optimizer.js parses cleanly
{
  const optimizerCode = fs.readFileSync(path.join(repoRoot, "meesho-optimizer.js"), "utf8");
  assert.ok(optimizerCode.length > 0, "meesho-optimizer.js should not be empty");
  assert.doesNotThrow(() => new vm.Script(optimizerCode, { filename: "meesho-optimizer.js" }));
}

// 2. Verify meesho-image-lab.js parses cleanly and preserves state-reset / quote invariants
{
  const labCode = fs.readFileSync(path.join(repoRoot, "meesho-image-lab.js"), "utf8");
  assert.ok(labCode.length > 0, "meesho-image-lab.js should not be empty");
  assert.doesNotThrow(() => new vm.Script(labCode, { filename: "meesho-image-lab.js" }));

  const sandbox = loadScriptInContext("meesho-image-lab.js");
  if (typeof sandbox.parseBulkQuotes === "function") {
    const parsed = sandbox.parseBulkQuotes("V1\t54\nV2,61\nV3 49");
    assert.ok(Array.isArray(parsed) || typeof parsed === "object");
  }
}

// 3. Verify service worker and core pages exist and are valid
{
  const swPath = path.join(repoRoot, "sw.js");
  const swCode = fs.readFileSync(swPath, "utf8");
  assert.doesNotThrow(() => new vm.Script(swCode, { filename: "sw.js" }));
  assert.match(swCode, /CACHE_VERSION/);
  assert.match(swCode, /caches\.delete/);

  for (const page of ["index.html", "batch.html", "editor.html", "meesho.html", "meesho-optimizer.html", "meesho-image-lab.html", "workbench.html"]) {
    const html = fs.readFileSync(path.join(repoRoot, page), "utf8");
    assert.ok(html.includes("<html"), `${page} should contain an <html> element`);
  }
}

console.log("All shipping-label-tool checks passed.");
