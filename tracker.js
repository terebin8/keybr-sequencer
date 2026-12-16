"use strict";

const tracker = Sequencer.createTracker();
let activeInput = null;

function isPracticeInput(element) {
  const parent = element && element.parentElement;
  return element instanceof HTMLTextAreaElement &&
    element.getAttribute("autocapitalize") === "off" &&
    element.getAttribute("autocorrect") === "off" &&
    element.getAttribute("spellcheck") === "false" &&
    parent && parent.style.position === "absolute" &&
    parent.style.inlineSize === "0px" && parent.style.blockSize === "0px";
}

document.addEventListener("keydown", (event) => {
  if (!isPracticeInput(event.target)) {
    tracker.reset();
    activeInput = null;
    return;
  }
  if (activeInput !== event.target) {
    tracker.reset();
    activeInput = event.target;
  }
  if (event.repeat || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) {
    tracker.reset();
    return;
  }
  const samples = tracker.record(event.key, event.timeStamp);
  if (samples.length) chrome.runtime.sendMessage({ type: "samples", samples }).catch(() => {});
}, true);

document.addEventListener("focusout", (event) => {
  if (event.target === activeInput) {
    tracker.reset();
    activeInput = null;
  }
}, true);
