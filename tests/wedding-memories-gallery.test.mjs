/* global Promise */
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const noop = () => undefined;

function load(path, dependencies = {}, globals = {}) {
  const code = ts.transpileModule(fs.readFileSync(path, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const compiled = { exports: {} };
  const require = (name) => {
    assert.ok(name in dependencies, `unexpected import ${name}`);
    return dependencies[name];
  };
  new Function("module", "exports", "require", ...Object.keys(globals), code)(
    compiled,
    compiled.exports,
    require,
    ...Object.values(globals)
  );
  return compiled.exports;
}

const preview = load("src/lib/wedding/memoriesPhotoPreview.ts");
const state = load("src/lib/wedding/memoriesGalleryState.ts");
const pagination = load("src/lib/wedding/memoriesPagination.ts");
const { createThumbnailLoader } = load(
  "src/lib/wedding/memoriesThumbnailLoader.ts"
);
const path =
  "weddings/faiz-harissa-groom/memoryAlbums/main/photos/guest/1/original";
const uploadKey = "00000000-0000-4000-8000-000000000001";
const tick = () => new Promise((resolve) => setTimeout(resolve, 5));

test("the thumbnail width covers the rendered device pixels", () => {
  assert.equal(preview.selectThumbnailWidth(118, 3), 384);
  assert.equal(preview.selectThumbnailWidth(118, 2), 256);
  assert.equal(preview.selectThumbnailWidth(172, 1), 256);
  assert.equal(preview.selectThumbnailWidth(170, 3), 512);
  assert.equal(preview.selectThumbnailWidth(400, 3), 512);
});

test("the thumbnail API accepts only exact, known parameters", () => {
  const parse = preview.parseThumbnailQuery;
  assert.ok(parse({ path, generation: "12" }));
  assert.equal(parse({ path, generation: "12", width: "384" }).width, 384);
  assert.equal(parse({ path, uploadKey, width: "256" }).uploadKey, uploadKey);
  for (const query of [
    { path },
    { path, uploadKey },
    { path, generation: "12", junk: "1" },
    { path, generation: "12", width: "300" },
    { path, generation: "12", width: "0384" },
    { path, generation: "12", width: ["384", "384"] },
    { path, generation: "12", uploadKey, width: "384" },
    { path, uploadKey: "short", width: "384" },
    { path, uploadKey, width: "384", junk: "1" },
    { path: `${path}/..`, generation: "12" },
  ])
    assert.equal(parse(query), undefined, JSON.stringify(query));
});

test("unchanged snapshots keep the same rows", () => {
  const rows = [{ id: "a", n: 1 }, { id: "b" }];
  assert.equal(pagination.mergeMemoryRows(rows, [{ id: "a", n: 1 }]), rows);
  assert.equal(pagination.appendMemoryRows(rows, [{ id: "b" }]), rows);
  assert.notEqual(pagination.mergeMemoryRows(rows, [{ id: "a", n: 2 }]), rows);
});

test("new photos wait while scrolled, older pages never do", () => {
  let held = state.holdNewPhotos(state.createArrivalState(), ["b", "c"], false);
  held = state.holdNewPhotos(held, ["a", "b", "c", "d"], true);
  assert.deepEqual([...held.held], ["a"]);
  held = state.holdNewPhotos(held, ["z", "a", "b", "c", "d"], true);
  assert.deepEqual([...held.held], ["z", "a"]);
  assert.deepEqual(
    [...state.holdNewPhotos(held, ["z", "a", "b"], false).held],
    []
  );
});

test("pages without a new filtered match are counted and reset", () => {
  let pages = { matched: 1, misses: 0 };
  for (let page = 0; page < state.emptyPageLimit; page++)
    pages = state.trackFilteredPage(pages, 1);
  assert.equal(pages.misses, state.emptyPageLimit);
  assert.equal(state.trackFilteredPage(pages, 2).misses, 0);
});

function loader(load, options = {}) {
  return createThumbnailLoader({
    load,
    peek: () => undefined,
    isMissing: (error) => error.message === "missing",
    isTimeout: () => false,
    concurrency: 2,
    retryDelay: 0,
    ...options,
  });
}

test("visible tiles load first and distant tiles are never fetched", async () => {
  const started = [];
  const queue = loader(
    async (request) => {
      started.push(request);
      return { blob: request };
    },
    { concurrency: 1 }
  );
  ["near", "far", "visible"].forEach((key, order) => {
    queue.register(key, key, order);
    queue.subscribe(key, noop);
  });
  queue.setDistance("near", 1);
  queue.setDistance("visible", 0);
  await tick();
  assert.deepEqual(started, ["visible", "near"]);
  assert.equal(queue.getState("far").status, "loading");
});

test("a failed tile retries once, tries the original, then waits", async () => {
  const calls = [];
  const queue = loader(async (request, { useOriginal }) => {
    calls.push(useOriginal);
    throw new Error("offline");
  });
  queue.register("a", {}, 0);
  queue.subscribe("a", noop);
  queue.setDistance("a", 0);
  await tick();
  await tick();
  await tick();
  assert.deepEqual(calls, [false, false, true]);
  assert.equal(queue.getState("a").offerOriginal, false);
  queue.retry("a");
  await tick();
  await tick();
  assert.equal(queue.getState("a").offerOriginal, true);
  queue.retry("a", true);
  await tick();
  assert.deepEqual(calls, [false, false, true, false, true, true]);
});

test("a thumbnail outage shows originals only for photos on screen", async () => {
  const originals = [];
  const queue = loader(async (request, { useOriginal }) => {
    if (!useOriginal) throw new Error("500");
    originals.push(request);
    return {};
  });
  ["visible", "near"].forEach((key, order) => {
    queue.register(key, key, order);
    queue.subscribe(key, noop);
    queue.setDistance(key, order);
  });
  await tick();
  await tick();
  await tick();
  assert.deepEqual(originals, ["visible"]);
  assert.equal(queue.getState("visible").status, "ready");
  assert.equal(queue.getState("near").status, "loading");
  queue.setDistance("near", 0);
  await tick();
  assert.deepEqual(originals, ["visible", "near"]);
  assert.equal(queue.getState("near").status, "ready");
});

test("a removed photo settles as missing without a retry", async () => {
  let calls = 0;
  const queue = loader(async () => {
    calls++;
    throw new Error("missing");
  });
  queue.register("a", {}, 0);
  queue.subscribe("a", noop);
  queue.setDistance("a", 0);
  await tick();
  assert.equal(queue.getState("a").status, "missing");
  assert.equal(calls, 1);
});

// The asset layer, with Storage, the network and the canvas replaced.
function loadAssets({ generation = "7", apiGeneration = "7" } = {}) {
  const requests = [];
  const respond = async (url) => {
    requests.push(url);
    if (url.startsWith("/api/"))
      return new Response("image", {
        headers: {
          "Content-Type": "image/webp",
          "X-Wedding-Photo-Generation": url.includes("uploadKey")
            ? apiGeneration
            : generation,
        },
      });
    if (generation === null) return new Response("", { status: 404 });
    return Response.json({ generation });
  };
  const canvas = () => ({
    width: 1,
    height: 1,
    toBlob: (done) => done(new Blob(["thumbnail"])),
  });
  const assets = load(
    "src/lib/wedding/memoriesPhotoAssets.ts",
    {
      "firebase/storage": {
        getBlob: () => assert.fail("downloaded an original"),
        getMetadata: () => assert.fail("used the SDK metadata read"),
        ref: () => ({}),
      },
      react: {},
      "./firebase": { getWeddingStorage: () => ({}) },
      "./memoriesRender": { renderWeddingPhoto: canvas },
      "./memoriesPhotoPreview": preview,
      "./memoriesPhotoTime": {
        resolveWeddingPhotoTimeFallback: () => ({ timeSource: "unknown" }),
      },
    },
    {
      fetch: respond,
      process: { env: {} },
      Image: class {
        decode() {
          return Promise.resolve();
        }
        removeAttribute = noop;
      },
    }
  );
  return { ...assets, requests };
}

const request = {
  originalPath: path,
  uploadKey,
  coupleNames: "A & B",
  film: "none",
};

test("a larger cached variant serves smaller requests only", async () => {
  const assets = loadAssets();
  await assets.getStyledPhotoAsset(
    { ...request, thumbnailWidth: 384 },
    "thumbnail"
  );
  const sent = assets.requests.length;
  await assets.getStyledPhotoAsset(
    { ...request, thumbnailWidth: 256 },
    "thumbnail"
  );
  assert.equal(assets.requests.length, sent);
  assert.ok(
    assets.peekStyledPhotoAsset(
      { ...request, thumbnailWidth: 384 },
      "thumbnail"
    )
  );
  // Home and album previews accept the 384px variant, but nothing smaller.
  assert.ok(assets.peekStyledPhotoAsset(request, "thumbnail"));
  const small = loadAssets();
  await small.getStyledPhotoAsset(
    { ...request, thumbnailWidth: 256 },
    "thumbnail"
  );
  assert.equal(small.peekStyledPhotoAsset(request, "thumbnail"), undefined);
});

test("a stale versioned preview is replaced by the current generation", async () => {
  const assets = loadAssets({ apiGeneration: "6" });
  await assets.getStyledPhotoAsset(
    { ...request, thumbnailWidth: 384 },
    "thumbnail"
  );
  assert.match(assets.requests.at(-1), /generation=7/);
});

test("a removed original is never shown from a cached preview", async () => {
  const assets = loadAssets({ generation: null });
  await assert.rejects(
    assets.getStyledPhotoAsset(
      { ...request, thumbnailWidth: 384 },
      "thumbnail"
    ),
    { code: "storage/object-not-found" }
  );
});

test("three failed tiles offer one retry that starts with thumbnails", async () => {
  let failing = true;
  const originals = [];
  const loader = createThumbnailLoader({
    load: async (request, { useOriginal }) => {
      originals.push(useOriginal);
      if (failing) throw new Error("offline");
      return {};
    },
    peek: () => undefined,
    isMissing: () => false,
    isTimeout: () => false,
    concurrency: 6,
    retryDelay: 0,
  });
  let notified = 0;
  loader.subscribeOutage(() => notified++);
  const keys = ["a", "b", "c"];
  const unsubscribe = keys.map((key, order) => {
    loader.register(key, {}, order);
    const stop = loader.subscribe(key, noop);
    loader.setDistance(key, 0);
    return stop;
  });
  await tick();
  await tick();
  assert.equal(loader.hasOutage(), true);
  assert.ok(notified > 0);

  // A tile leaving the grid no longer counts.
  unsubscribe[2]();
  loader.release("c");
  assert.equal(loader.hasOutage(), false);
  loader.register("c", {}, 2);
  loader.subscribe("c", noop);
  loader.setDistance("c", 0);
  await tick();
  await tick();
  assert.equal(loader.hasOutage(), true);

  failing = false;
  originals.length = 0;
  loader.retryFailed();
  assert.equal(loader.hasOutage(), false);
  await tick();
  assert.deepEqual(
    keys.map((key) => loader.getState(key).status),
    ["ready", "ready", "ready"]
  );
  assert.ok(originals.every((used) => used === false));
});

test("only the server can say the album is empty", () => {
  const feed = { rows: 0, fromServer: false, online: true, overdue: false };
  assert.equal(state.feedStatus("ready", feed), "loading");
  assert.equal(state.feedStatus("ready", { ...feed, overdue: true }), "error");
  assert.equal(
    state.feedStatus("loading", { ...feed, overdue: true }),
    "error"
  );
  assert.equal(
    state.feedStatus("ready", { ...feed, fromServer: true, overdue: true }),
    "ready"
  );
  assert.equal(state.feedStatus("ready", { ...feed, rows: 3 }), "ready");
  assert.equal(state.feedStatus("ready", { ...feed, online: false }), "error");
  assert.equal(state.feedStatus("error", { ...feed, rows: 3 }), "error");
});

test("an early Add a photo waits, then leads to the camera or Home", () => {
  assert.equal(state.contributionStep("loading", 20), "wait");
  assert.equal(state.contributionStep("ready", 1), "camera");
  assert.equal(state.contributionStep("ready", 0), "home");
  assert.equal(state.contributionStep("error", 20), "home");
});

test("a timed out thumbnail is left for the guest to retry", async () => {
  let calls = 0;
  let stalled = true;
  const loader = createThumbnailLoader({
    load: async () => {
      calls++;
      if (stalled) throw new Error("timeout");
      return {};
    },
    peek: () => undefined,
    isMissing: () => false,
    isTimeout: (error) => error.message === "timeout",
    concurrency: 6,
    retryDelay: 0,
  });
  loader.register("a", {}, 0);
  loader.subscribe("a", noop);
  loader.setDistance("a", 0);
  await tick();
  await tick();
  assert.equal(calls, 1);
  assert.equal(loader.getState("a").status, "error");
  stalled = false;
  loader.retry("a");
  await tick();
  assert.equal(loader.getState("a").status, "ready");
});

test("an album tile never loads the original without being asked", async () => {
  const calls = [];
  const queue = loader(async (request, { useOriginal }) => {
    calls.push(useOriginal);
    throw new Error("500");
  });
  queue.register("a", { manualOriginalOnly: true }, 0);
  queue.subscribe("a", noop);
  queue.setDistance("a", 0);
  await tick();
  await tick();
  assert.deepEqual(calls, [false, false]);
  assert.equal(queue.getState("a").status, "error");
  queue.retry("a");
  await tick();
  assert.equal(queue.getState("a").offerOriginal, true);
  queue.retry("a", true);
  await tick();
  assert.equal(calls.at(-1), true);
});

test("a loaded number is never presented as the total", () => {
  assert.equal(state.sharedPhotoLabel(1, false), "1 shared photo");
  assert.equal(state.sharedPhotoLabel(13, false, 99), "13 shared photos");
  assert.equal(state.sharedPhotoLabel(24, true), "");
  assert.equal(state.sharedPhotoLabel(24, true, 31), "31 shared photos");
});

test("an album tile drops another grid's queued original", async () => {
  const calls = [];
  const queue = loader(async (request, { useOriginal }) => {
    calls.push(useOriginal);
    throw new Error("500");
  });
  queue.register("a", {}, 0);
  queue.subscribe("a", noop);
  queue.setDistance("a", 1);
  await tick();
  await tick();
  // The original is queued until the tile is on screen.
  assert.deepEqual(calls, [false, false]);
  queue.register("a", { manualOriginalOnly: true }, 0);
  queue.setDistance("a", 0);
  await tick();
  assert.deepEqual(calls, [false, false]);
  assert.equal(queue.getState("a").status, "error");
  queue.retry("a");
  await tick();
  await tick();
  assert.equal(queue.getState("a").offerOriginal, true);
  assert.equal(calls.includes(true), false);
});

test("registering an album tile again keeps everything but a queued original", async () => {
  const album = { manualOriginalOnly: true };
  let finish;
  const gallery = async (failOriginal) => {
    const queue = loader((request, { useOriginal }) =>
      useOriginal && !failOriginal
        ? new Promise((resolve) => (finish = () => resolve({})))
        : Promise.reject(new Error("500"))
    );
    queue.register("a", {}, 0);
    queue.subscribe("a", noop);
    queue.setDistance("a", failOriginal ? 1 : 0);
    await tick();
    await tick();
    return queue;
  };
  const again = async (queue) => {
    queue.register("a", album, 0);
    await tick();
    return queue.getState("a");
  };

  // Queued: the original waits for the tile to be on screen.
  assert.equal((await again(await gallery(true))).status, "error");

  // Running, then succeeded.
  const queue = await gallery(false);
  assert.equal((await again(queue)).status, "loading");
  finish();
  await tick();
  assert.equal(queue.getState("a").status, "ready");
  // Ready.
  assert.equal((await again(queue)).status, "ready");

  // Asked for by the guest, and still queued.
  const asked = await gallery(true);
  asked.setDistance("a", 0);
  await tick();
  asked.retry("a");
  await tick();
  await tick();
  asked.retry("a", true);
  asked.register("a", album, 0);
  assert.equal(asked.getState("a").status, "loading");
});

test("one guest's album place is not handed to the next", () => {
  const memory = {
    album: {
      scroll: { photos: 400, uploads: 20 },
      arrivals: state.holdNewPhotos(
        state.holdNewPhotos(state.createArrivalState(), ["b"], false),
        ["a", "b"],
        true
      ),
    },
    totals: { all: 90, my: 31 },
  };
  const { scroll } = memory.album;
  state.claimAlbumMemory(memory, "");
  state.claimAlbumMemory(memory, "first");
  assert.equal(scroll.photos, 400);
  assert.equal(memory.totals.my, 31);
  state.claimAlbumMemory(memory, "");
  state.claimAlbumMemory(memory, "second");
  assert.deepEqual(scroll, { photos: 0, uploads: 0 });
  assert.equal(memory.album.arrivals.held.size, 0);
  assert.deepEqual(memory.totals, { all: 90 });
});
