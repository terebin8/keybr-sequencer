(function (root) {
  "use strict";

  function createTracker() {
    let history = [];
    return {
      reset() {
        history = [];
      },
      record(key, time) {
        if (!/^[a-z]$/i.test(key) || !Number.isFinite(time)) {
          history = [];
          return [];
        }
        const previous = history[history.length - 1];
        if (previous && (time <= previous.time || time - previous.time > 2000)) {
          history = [];
        }
        history.push({ key: key.toLowerCase(), time });
        history = history.slice(-3);
        const samples = [];
        for (const length of [2, 3]) {
          if (history.length >= length) {
            const part = history.slice(-length);
            samples.push({
              sequence: part.map((entry) => entry.key).join(""),
              elapsed: time - part[0].time,
              transitions: length - 1
            });
          }
        }
        return samples;
      }
    };
  }

  function addSamples(stats, samples) {
    for (const sample of samples) {
      if (!/^[a-z]{2,3}$/.test(sample.sequence) ||
          !Number.isFinite(sample.elapsed) || sample.elapsed <= 0 ||
          sample.transitions !== sample.sequence.length - 1) continue;
      const current = stats[sample.sequence] || { elapsed: 0, transitions: 0, count: 0 };
      stats[sample.sequence] = {
        elapsed: current.elapsed + sample.elapsed,
        transitions: current.transitions + sample.transitions,
        count: current.count + 1
      };
    }
    return stats;
  }

  function wpm(stat) {
    return stat.elapsed > 0 ? 12000 * stat.transitions / stat.elapsed : 0;
  }

  function generateWords(sequences, text) {
    const selected = [...new Set(sequences.map((s) => s.toLowerCase()).filter((s) => /^[a-z]{2,3}$/.test(s)))];
    const words = [...new Set((text.toLowerCase().match(/[a-z]+/g) || []))];
    const matches = words.filter((word) => selected.some((sequence) => word.includes(sequence)));
    const missing = selected.filter((sequence) => !matches.some((word) => word.includes(sequence)));
    return { words: matches, missing };
  }

  const api = { createTracker, addSamples, wpm, generateWords };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.Sequencer = api;
})(globalThis);
