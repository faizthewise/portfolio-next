import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const source = readFileSync(
  "src/components/wedding/memories/useMemoryVoiceRecorder.ts",
  "utf8"
);
const { outputText } = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  },
});

async function record({
  userAgent = "iPhone",
  data = "voice",
  chunkType,
  unsupported,
} = {}) {
  const slots = [];
  let index = 0;
  const react = {
    useRef(initial) {
      return (slots[index++] ??= { current: initial });
    },
    useState(initial) {
      const slot = react.useRef(initial);
      return [
        slot.current,
        (value) => {
          slot.current =
            typeof value === "function" ? value(slot.current) : value;
        },
      ];
    },
    useCallback: (fn) => fn,
    useEffect() {},
  };
  let requested;
  let now = 0;
  class MediaRecorder {
    static isTypeSupported() {
      return true;
    }
    constructor(stream, options) {
      requested = options.mimeType;
    }
    start() {
      this.state = "recording";
      this.onstart();
    }
    stop() {
      this.state = "inactive";
      this.ondataavailable({
        data: new Blob([data], { type: chunkType ?? requested }),
      });
      this.onstop();
    }
  }
  const track = {
    readyState: "live",
    stop() {},
    addEventListener() {},
    removeEventListener() {},
  };
  const exports = {};
  runInNewContext(outputText, {
    exports,
    require: (id) => (id === "react" ? react : { AUDIO_MAX_SECONDS: 30 }),
    Blob,
    MediaRecorder,
    window: {
      MediaRecorder,
      setTimeout() {},
      clearTimeout() {},
      setInterval() {},
      clearInterval() {},
    },
    navigator: {
      userAgent,
      mediaDevices: {
        getUserMedia: async () => ({
          getTracks: () => [track],
          getAudioTracks: () => [track],
        }),
      },
    },
    document: {
      createElement: () => ({
        canPlayType: (type) => (type.startsWith(unsupported) ? "" : "probably"),
      }),
    },
    URL: { createObjectURL: () => "blob:clip", revokeObjectURL() {} },
    performance: { now: () => now },
  });
  function render() {
    index = 0;
    return exports.useMemoryVoiceRecorder();
  }
  render().start();
  await new Promise(setImmediate);
  now = 2000;
  render().stop();
  return { render, requested };
}

test("iPhone prefers playable MP4 and preserves the encoder's MIME type", async () => {
  const chunkType = "audio/mp4;codecs=mp4a.40.2";
  const { render, requested } = await record({ chunkType });
  assert.equal(requested, "audio/mp4;codecs=mp4a.40.2");
  const fallback = await record({ unsupported: "audio/mp4;codecs", chunkType });
  assert.equal(fallback.requested, "audio/mp4");
  assert.equal(fallback.render().recording.blob.type, chunkType);
  assert.equal(render().recording.blob.type, chunkType);
  assert.equal(
    (await record({ unsupported: "audio/mp4" })).requested,
    "audio/webm;codecs=opus"
  );
  assert.equal(
    (await record({ userAgent: "Android" })).requested,
    "audio/webm;codecs=opus"
  );
});

test("missing duration keeps the same clip through playback failure and retry", async () => {
  for (const duration of [0, NaN, Infinity]) {
    const { render } = await record();
    const { recording, checkPlayback } = render();
    checkPlayback(recording.url, duration);
    assert.equal(render().phase, "review");
    assert.equal(render().recording.playable, false);
    checkPlayback(recording.url, duration, true);
    assert.equal(render().recording.durationMs, 2000);
    assert.equal(render().recording.playable, true);
    checkPlayback(recording.url, NaN, false);
    assert.equal(render().recording.playable, false);
    checkPlayback(recording.url, duration, true);
    assert.equal(render().recording.blob, recording.blob);
    assert.equal(render().recording.playable, true);
  }
});

test("finite duration updates the timer and sharing waits for playback readiness", async () => {
  const { render } = await record();
  const { recording, checkPlayback } = render();
  checkPlayback(recording.url, 1.95);
  assert.equal(render().recording.durationMs, 1950);
  assert.equal(render().recording.playable, false);
  checkPlayback(recording.url, 1.95, true);
  assert.equal(render().recording.playable, true);
  render().reset();
  checkPlayback(recording.url, 1.95, true);
  assert.equal(render().recording, undefined);
});

test("empty or over-limit clips cannot be shared", async () => {
  const empty = await record({ data: "" });
  assert.equal(empty.render().phase, "idle");
  assert.match(empty.render().error, /playable audio/);
  const { render } = await record();
  render().checkPlayback(render().recording.url, 31, true);
  assert.equal(render().recording, undefined);
  assert.match(render().error, /too long/);
});
