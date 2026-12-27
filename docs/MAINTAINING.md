# Wordtrail

An IELTS practice app that takes you from B2 to C1 words along a trail of levels. Each set of words is a place with nine levels and stars, and the last level is a checkpoint. Two bridges are courses on connectors (although, despite, however, unless and so on), and the campfire teaches phrases for the speaking test and for essays. Each ends in a test. You can start in any place. A pet hatches from an egg and grows with your points; you can name it, colour it and dress it with things you open with stars. It also has games, practice for listening, reading, writing and speaking, a progress page, and a guide to booking the real test on the official websites.

## Open it

Double-click `index.html` in any modern browser. There is nothing to install. The voices are files in `audio/`, so they work offline and sound the same on every device.

Progress is saved in the browser you use. Clearing that browser's data deletes it. The Progress page can save a copy to a file and open it again, on this device or another one.

## Online

The app is at https://wafa-lgtm.github.io/wordtrail/. There is no server: after the first visit it is saved on the device and works offline (`sw.js`). The Download button shows how much is saved and installs the app. After a commit, run `sh tools/publish.sh` to update it.

## Add a new set of words

1. Add the set to the end of `js/words.js`. It needs at least 9 words, and no word may be in two sets.
2. Add its word family to `FAMILY` in the same file, and draw a picture for each new word in `js/pictures.js`.
3. Delete sounds you no longer need and make the new ones with `python tools/make-audio.py MODEL_FOLDER`. The top of that file says what it needs.
4. Run `node test.js`. It reports anything missing.

The connectors and phrases are in `js/connectors.js`. Sets 4 and 5, and many words in sets 6 and 7, come from Academic Word List families. A place shows the listening and the reading with the same number as its set. The exercises and the official links are in `js/content.js`. All practice texts are original.

## Voices

The voices are Emma and George, two British voices from [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), an open speech model with an Apache 2.0 licence. Single words are spoken from the dictionary sounds written in `js/words.js`, so nothing is left to guess. Sentences are read by an automatic dictionary; the sounds it gets wrong for British English are corrected in `MENDED` in `tools/make-audio.py`. If you record a clip again, also raise the number in `VOICES` in `sw.js`, so that devices replace the old one.
