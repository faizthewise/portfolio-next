import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const source = fs.readFileSync(
  "src/lib/wedding/memoriesUploadStatus.ts",
  "utf8"
);
const output = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  },
}).outputText;
const module = { exports: {} };
new Function("module", "exports", output)(module, module.exports);
const {
  canResumePhotoUpload,
  getHomeUploadCounts,
  getPhotoUploadState,
  getUploadBadge,
  getUploadFailure,
} = module.exports;

const photo = new Blob(["fixture"], { type: "image/png" });
const status = (phase) => ({ status: phase, blob: photo });

test("home counts use the same actual photo phases as Album", () => {
  const counts = getHomeUploadCounts(
    [
      { id: "active", kind: "photo", ...status("Checking photo") },
      { id: "stale", kind: "photo", ...status("Checking photo") },
      { id: "pending", kind: "photo", ...status("Saved on this device") },
      { id: "missing", kind: "photo", status: "Uploading photo" },
      { id: "voice", kind: "audio", status: "Needs retry" },
    ],
    ["active"],
    true
  );
  assert.deepEqual(counts, {
    active: { photo: 1, audio: 0 },
    failed: { photo: 2, audio: 1 },
    waiting: { photo: 0, audio: 0 },
    ready: { photo: 1, audio: 0 },
  });
});

test("a durable Checking photo phase only looks active with a live task", () => {
  const job = status("Checking photo");
  const active = getPhotoUploadState(job, 34, true, true);
  assert.deepEqual(active, {
    group: "active",
    status: "Preparing your photo…",
  });
  const stale = getPhotoUploadState(job, 34, false, true);
  assert.equal(stale.group, "attention");
  assert.equal(stale.status, "Upload interrupted");
  assert.equal(stale.canRetry, true);
  assert.equal(stale.progress, undefined);
  assert.equal(canResumePhotoUpload(job), true);
});

test("confirmed transfer bytes enter an indeterminate acknowledgement stage", () => {
  assert.deepEqual(
    getPhotoUploadState(status("Uploading photo"), 41, true, true),
    {
      group: "active",
      status: "Uploading…",
      progress: 41,
    }
  );
  for (const args of [
    ["Uploading photo", 100],
    ["Confirming photo upload", undefined],
  ]) {
    assert.deepEqual(
      getPhotoUploadState(status(args[0]), args[1], true, true),
      {
        group: "active",
        status: "Confirming upload…",
      }
    );
  }
});

test("failed jobs keep safe guest copy and diagnostics without automatic permission retries", () => {
  const failure = getUploadFailure(
    Object.assign(new Error("denied at secret path"), {
      code: "storage/unauthorized",
    })
  );
  const job = {
    ...status("Needs retry"),
    error: failure.message,
    errorCode: failure.code,
  };
  const display = getPhotoUploadState(job, 40, false, true);
  assert.equal(display.status, "Couldn’t upload");
  assert.equal(display.canRetry, true);
  assert.equal(display.progress, undefined);
  assert.ok(!JSON.stringify(display).includes("secret path"));
  assert.equal(failure.code, "storage/unauthorized");
  assert.equal(canResumePhotoUpload(job), false);
});

test("offline and missing-media states stay separate from recoverable failures", () => {
  const network = {
    ...status("Needs retry"),
    errorCode: "storage/retry-limit-exceeded",
  };
  assert.equal(
    getPhotoUploadState(network, 52, false, false).status,
    "Waiting for connection"
  );
  assert.equal(
    getPhotoUploadState(status("Uploading photo"), 52, true, false).canRetry,
    undefined
  );
  assert.equal(canResumePhotoUpload(network), true);
  const missing = { status: "Checking photo" };
  const display = getPhotoUploadState(missing, undefined, false, true);
  assert.equal(display.status, "Photo unavailable");
  assert.equal(display.canRetry, undefined);
  assert.ok(!display.detail.includes("Saved on this device"));
  assert.equal(canResumePhotoUpload(missing), false);
});

test("multiple photos retain independent transfer and acknowledgement phases", () => {
  const jobs = [
    { id: "first", kind: "photo", ...status("Confirming photo upload") },
    { id: "second", kind: "photo", ...status("Uploading photo") },
    { id: "failed", kind: "photo", ...status("Needs retry") },
    { id: "voice", kind: "audio", status: "Uploading audio" },
  ];
  const live = ["first", "second", "voice"];
  assert.deepEqual(getHomeUploadCounts(jobs, live, true).active, {
    photo: 2,
    audio: 1,
  });
  assert.equal(
    getPhotoUploadState(jobs[0], 100, true, true).progress,
    undefined
  );
  assert.equal(getPhotoUploadState(jobs[1], 24, true, true).progress, 24);
  assert.deepEqual(
    getHomeUploadCounts(jobs.slice(1), live.slice(1), true).active,
    {
      photo: 1,
      audio: 1,
    }
  );
  assert.deepEqual(getHomeUploadCounts(jobs.slice(2), ["voice"], true).active, {
    photo: 0,
    audio: 1,
  });
  assert.equal(
    getPhotoUploadState(jobs[2], undefined, false, true).canRetry,
    true
  );
});

function mountUploadScreen(props) {
  const code = ts.transpileModule(
    fs.readFileSync(
      "src/components/wedding/memories/MemoryPhotoUploadScreen.tsx",
      "utf8"
    ),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
      },
    }
  ).outputText;
  const effects = [];
  const listeners = new Map();
  class Element {
    isConnected = true;
    focus() {
      this.focused = true;
    }
  }
  const previous = new Element();
  const dialog = Object.assign(new Element(), {
    showModal() {
      this.open = true;
    },
    close() {
      this.open = false;
    },
  });
  const jsx = (type, props) => ({ type, props });
  const dependencies = {
    react: {
      useRef: () => ({ current: dialog }),
      useEffect: (effect) => effects.push(effect),
    },
    "react-dom": { createPortal: (child) => child },
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "./MemoryPhotoUploadScreen.module.css": { default: {} },
  };
  const host = {
    addEventListener(type, handler, capture) {
      assert.equal(capture, true);
      listeners.set(type, handler);
    },
    removeEventListener(type, handler, capture) {
      assert.equal(capture, true);
      assert.equal(listeners.get(type), handler);
      listeners.delete(type);
    },
  };
  const module = { exports: {} };
  new Function(
    "module",
    "exports",
    "require",
    "document",
    "window",
    "HTMLElement",
    code
  )(
    module,
    module.exports,
    (name) => dependencies[name],
    { activeElement: previous, body: {} },
    host,
    Element
  );
  const tree = module.exports.MemoryPhotoUploadScreen(props);
  const cleanup = effects.map((effect) => effect());
  return {
    tree,
    cleanup: () => cleanup.forEach((dispose) => dispose()),
    dialog,
    previous,
    listeners,
  };
}

function elements(node, type) {
  if (!node || typeof node !== "object") return [];
  if (Array.isArray(node))
    return node.flatMap((child) => elements(child, type));
  return [
    ...(node.type === type ? [node] : []),
    ...elements(node.props?.children, type),
  ];
}

test("the upload screen announces preparation and shows actual per-photo progress", () => {
  const { tree, cleanup } = mountUploadScreen({
    preparing: true,
    jobs: [{ id: "first", status: "Uploading…", percent: 42 }],
  });
  assert.equal(tree.type, "dialog");
  assert.match(JSON.stringify(tree), /Keep this tab open/);
  assert.match(JSON.stringify(tree), /Preparing your photos/);
  assert.match(JSON.stringify(tree), /Uploading/);
  const progress = elements(tree, "progress");
  assert.deepEqual(
    progress.map((bar) => bar.props.value),
    [42]
  );
  assert.ok(
    elements(tree, "div").some(
      ({ props }) => props.role === "status" && props["aria-live"] === "polite"
    )
  );
  cleanup();
});

test("confirmation stays indeterminate and multiple photos have a live count", () => {
  const confirming = mountUploadScreen({
    preparing: false,
    jobs: [{ id: "first", status: "Confirming upload…" }],
  });
  assert.match(JSON.stringify(confirming.tree), /Confirming upload/);
  assert.equal(elements(confirming.tree, "progress")[0].props.value, undefined);
  confirming.cleanup();
  const multiple = mountUploadScreen({
    preparing: false,
    jobs: [
      { id: "first", status: "Confirming upload…" },
      { id: "second", status: "Uploading…", percent: 24 },
    ],
  });
  assert.match(JSON.stringify(multiple.tree), /photos being shared/);
  assert.equal(elements(multiple.tree, "progress").length, 0);
  multiple.cleanup();
});

test("the upload screen blocks Escape and native cancel, then closes and restores focus", () => {
  const { tree, cleanup, dialog, previous, listeners } = mountUploadScreen({
    preparing: true,
    jobs: [],
  });
  assert.equal(dialog.open, true);
  assert.equal(dialog.focused, true);
  let prevented = 0;
  let stopped = 0;
  const event = {
    key: "Escape",
    preventDefault() {
      prevented++;
    },
    stopImmediatePropagation() {
      stopped++;
    },
  };
  listeners.get("keydown")(event);
  tree.props.onCancel(event);
  assert.equal(prevented, 2);
  assert.equal(stopped, 1);
  cleanup();
  assert.equal(dialog.open, false);
  assert.equal(listeners.size, 0);
  assert.equal(previous.focused, true);
});

test("the Uploads badge counts only what needs the guest", () => {
  const items = (...groups) => groups.map((group) => ({ group }));
  assert.deepEqual(getUploadBadge(items("active", "waiting")), {
    count: 0,
    failed: false,
    label: "",
  });
  assert.deepEqual(getUploadBadge(items("attention", "draft", "draft")), {
    count: 3,
    failed: true,
    label: "1 needs attention, 2 ready to share",
  });
  assert.equal(getUploadBadge(items("draft")).failed, false);
});
