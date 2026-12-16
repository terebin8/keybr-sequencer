const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");
const { createTracker, addSamples, wpm, generateWords } = require("./sequences.js");

test("tracks overlapping pairs and triples with elapsed time", () => {
  const tracker = createTracker();
  assert.deepEqual(tracker.record("I", 100), []);
  assert.deepEqual(tracker.record("o", 200), [{ sequence: "io", elapsed: 100, transitions: 1 }]);
  const samples = tracker.record("n", 400);
  assert.deepEqual(samples, [
    { sequence: "on", elapsed: 200, transitions: 1 },
    { sequence: "ion", elapsed: 300, transitions: 2 }
  ]);
  const stats = addSamples({}, samples);
  assert.equal(wpm(stats.ion), 80);
  assert.equal(stats.ion.count, 1);
});

test("breaks sequences on spaces, corrections, pauses and reset", () => {
  const tracker = createTracker();
  tracker.record("a", 100);
  tracker.record(" ", 200);
  assert.deepEqual(tracker.record("s", 300), []);
  assert.deepEqual(tracker.record("a", 2401), []);
  tracker.record("Backspace", 2500);
  assert.deepEqual(tracker.record("s", 2600), []);
  tracker.reset();
  assert.deepEqual(tracker.record("a", 2700), []);
});

test("aggregates weighted timings and rejects invalid samples", () => {
  const stats = addSamples({}, [
    { sequence: "as", elapsed: 100, transitions: 1 },
    { sequence: "as", elapsed: 300, transitions: 1 },
    { sequence: "bad!", elapsed: 20, transitions: 3 }
  ]);
  assert.equal(wpm(stats.as), 60);
  assert.equal(stats.as.count, 2);
  assert.equal(stats["bad!"], undefined);
});

test("generates only matching words and reports uncovered selections", () => {
  assert.deepEqual(generateWords(["as", "ION", "ito", "zz"], "Passion visitor basic passion"),
    { words: ["passion", "visitor", "basic"], missing: ["zz"] });
  assert.deepEqual(generateWords([], "basic"), { words: [], missing: [] });
});

test("tracker accepts only Keybr's practice input and resets after focus loss", () => {
  const handlers = {};
  const messages = [];
  class TextArea {
    constructor(practice) {
      this.parentElement = { style: practice
        ? { position: "absolute", inlineSize: "0px", blockSize: "0px" }
        : {} };
    }
    getAttribute(name) {
      return { autocapitalize: "off", autocorrect: "off", spellcheck: "false" }[name];
    }
  }
  const context = {
    Sequencer: { createTracker }, HTMLTextAreaElement: TextArea,
    document: { addEventListener: (name, handler) => { handlers[name] = handler; } },
    chrome: { runtime: { sendMessage: (message) => { messages.push(message); return Promise.resolve(); } } }
  };
  vm.runInNewContext(readFileSync(join(__dirname, "tracker.js"), "utf8"), context);
  const practice = new TextArea(true);
  const ordinary = new TextArea(false);
  const key = (target, value, timeStamp) => handlers.keydown({ target, key: value, timeStamp });
  key(practice, "i", 100);
  key(practice, "o", 200);
  key(practice, "n", 300);
  handlers.focusout({ target: practice });
  key(practice, "a", 400);
  key(ordinary, "s", 500);
  assert.deepEqual(messages.flatMap((message) => message.samples.map((sample) => sample.sequence)), ["io", "on", "ion"]);
});
