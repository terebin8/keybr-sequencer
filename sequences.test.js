const { test } = require("node:test");
const assert = require("node:assert/strict");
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
