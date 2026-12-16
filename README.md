# Keybr Sequence Trainer

A Chromium browser extension that collects letter-sequence timings during Keybr practice and helps prepare targeted custom-text lessons. It is not affiliated with keybr.com.

## Install

1. Download this repository.
2. Open `chrome://extensions`, enable **Developer mode**, and choose **Load unpacked**.
3. Select the repository folder, then open or reload [Keybr](https://www.keybr.com/). Pin the extension if desired.

## Use

1. Type normally in Keybr's practice exercise. Open the extension to see measured two- and three-letter sequences, slowest first.
2. Enter a WPM threshold and choose **Select slow** to select measured sequences strictly below it. Check or uncheck individual entries, or add a two- or three-letter sequence manually.
3. Edit the word bank if needed, then generate and copy the practice text. Paste it into Keybr's **Settings → Lesson → Custom text** and practice with that lesson mode. Unmatched sequences are listed so you can add suitable words to the bank.

Timings are based on the letters actually typed, not Keybr's correctness data: mistakes may produce different sequences. WPM uses the standard five characters per word and the average time between successive letters within each sequence. Spaces, corrections, focus changes, and pauses over two seconds break a sequence. Only Latin letters and physical key events are currently supported; custom Keybr layout emulation and IME input may differ from the recorded keys.

The extension listens only on Keybr and only in its hidden practice text input. Sequence aggregates, selections, and the word bank are stored locally in the browser; they are not sent elsewhere. Keybr changes to its practice input may require an extension update. Removing the extension removes its stored data.

Run the dependency-free checks with `node --test sequences.test.js`.