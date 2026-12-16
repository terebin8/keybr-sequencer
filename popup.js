"use strict";

const defaultWords = `about above across action after again against also always another
around ask basic basis basket because before begin best better between beyond
castle change class coast contain continue create decision direction discuss
distance education emotion enough evening example family fast fashion fiction
finish first focus forest friend future grass great hand happy history house
important inside just language last later learn least lesson letter light listen
little machine make master nation natural necessary next notice often other
outside passion pattern people place plant practice question quick reason
relation result river school science season second sentence simple sister
smooth sound special station story study subject success system teacher
their there thing think through time together train transition travel under
understand useful usual visitor vision water while with without world write`;

const elements = Object.fromEntries(
  ["threshold", "select-slow", "clear", "sequences", "add-form", "add-sequence",
    "words", "generate", "output", "copy", "status"].map((id) => [id, document.getElementById(id)])
);
let stats = {};
let selected = new Set();
let extra = new Set();

function render() {
  const names = [...new Set([...Object.keys(stats), ...extra, ...selected])];
  names.sort((a, b) => {
    if (!stats[a]) return stats[b] ? 1 : a.localeCompare(b);
    if (!stats[b]) return -1;
    return Sequencer.wpm(stats[a]) - Sequencer.wpm(stats[b]) || a.localeCompare(b);
  });
  elements.sequences.replaceChildren();
  if (!names.length) {
    elements.sequences.textContent = "No sequences yet. Practice on Keybr or add one below.";
    return;
  }
  for (const name of names) {
    const label = document.createElement("label");
    label.className = "sequence";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = selected.has(name);
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) selected.add(name);
      else selected.delete(name);
      saveChoices();
    });
    const text = document.createElement("span");
    text.textContent = `[${name}]`;
    const speed = document.createElement("span");
    speed.textContent = stats[name] ? `${Sequencer.wpm(stats[name]).toFixed(1)} WPM · ${stats[name].count} samples` : "Not measured";
    label.append(checkbox, text, speed);
    elements.sequences.append(label);
  }
}

function saveChoices() {
  elements.output.value = "";
  elements.status.textContent = "";
  chrome.storage.local.set({ selected: [...selected], extra: [...extra] });
}

elements["select-slow"].addEventListener("click", () => {
  const threshold = Number(elements.threshold.value);
  if (!Number.isFinite(threshold) || threshold <= 0) {
    elements.status.textContent = "Enter a WPM threshold greater than zero.";
    return;
  }
  selected = new Set(Object.keys(stats).filter((name) => Sequencer.wpm(stats[name]) < threshold));
  saveChoices();
  render();
});

elements.clear.addEventListener("click", () => {
  selected.clear();
  saveChoices();
  render();
});

elements["add-form"].addEventListener("submit", (event) => {
  event.preventDefault();
  const value = elements["add-sequence"].value.toLowerCase();
  if (!/^[a-z]{2,3}$/.test(value)) return;
  extra.add(value);
  selected.add(value);
  elements["add-sequence"].value = "";
  saveChoices();
  render();
});

elements.words.addEventListener("change", () => {
  chrome.storage.local.set({ wordBank: elements.words.value });
});
elements.words.addEventListener("input", () => {
  elements.output.value = "";
  elements.status.textContent = "";
});

elements.generate.addEventListener("click", () => {
  const result = Sequencer.generateWords([...selected], elements.words.value);
  elements.output.value = result.words.join(" ");
  if (!selected.size) elements.status.textContent = "Select at least one sequence.";
  else if (result.missing.length) elements.status.textContent = `No words found for: ${result.missing.join(", ")}. Add words to the word bank.`;
  else elements.status.textContent = `${result.words.length} matching words generated.`;
});

elements.copy.addEventListener("click", async () => {
  if (!elements.output.value) {
    elements.status.textContent = "Generate practice text first.";
    return;
  }
  try {
    await navigator.clipboard.writeText(elements.output.value);
    elements.status.textContent = "Copied. Paste into Keybr’s Custom text lesson.";
  } catch {
    elements.output.focus();
    elements.output.select();
    elements.status.textContent = "Copy the selected text manually.";
  }
});

chrome.storage.local.get(["stats", "selected", "extra", "wordBank"]).then((data) => {
  stats = data.stats || {};
  selected = new Set(data.selected || []);
  extra = new Set(data.extra || []);
  elements.words.value = data.wordBank ?? defaultWords;
  render();
});
