"use strict";

importScripts("sequences.js");

let pending = Promise.resolve();
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== "samples" || !Array.isArray(message.samples) ||
      !sender.tab || !/^https:\/\/(www\.)?keybr\.com\//.test(sender.url || "")) return;
  pending = pending.catch(() => {}).then(async () => {
    const { stats = {} } = await chrome.storage.local.get("stats");
    Sequencer.addSamples(stats, message.samples);
    await chrome.storage.local.set({ stats });
  });
  pending.then(() => sendResponse({ ok: true }), () => sendResponse({ ok: false }));
  return true;
});
