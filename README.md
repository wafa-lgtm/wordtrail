# Wordtrail

An IELTS practice app that takes learners from B2 to C1 vocabulary along a trail of short levels. It works offline and needs no account.

**[Open the app](https://wafa-lgtm.github.io/wordtrail/)**

![The trail: levels, points and a pet that hatches as you learn](docs/screenshots/trail.png)

| Words with spaced review | Games |
|---|---|
| ![Word list with audio and progress dots](docs/screenshots/words.png) | ![Ten vocabulary games](docs/screenshots/games.png) |

## The problem

Vocabulary learned from lists is quickly forgotten, and it is hard to know what to review and when. Wordtrail splits words into small sets, tests them in several ways, and brings each word back just as it is due.

## Who it is for

People preparing for IELTS who are around B2 level and want to reach C1.

## Features

- **69 words** in seven sets, each with a picture, a recorded voice, the stressed syllable and examples
- **Word families:** 86 related forms (rely, reliability, reliably), with a game to practise them
- **Your own words:** add any word you meet, and it joins the review and the games
- **Courses** on 16 connectors (although, despite, unless...) and 12 phrases for speaking and essays
- **90 levels** with stars, ending in checkpoints
- **Games:** pairs, memory, quick answers, mixed quiz, letters, spelling, word family, sentences, dictation and speaking
- **Spelling help** that marks the exact letters you missed. British and American spelling both count
- **Pronunciation:** a slow voice, record and compare, and a check of whether your browser understands you
- **Practice** for listening, reading, writing and speaking. Tap a studied word in a text to see its meaning
- **Spaced review** with questions that get harder as a word gets stronger, a streak with a weekly rest day, a daily goal and a progress page
- **A pet** that hatches and grows with your points
- **Download button:** installs the app on a phone or computer and shows when everything is saved for use without internet
- **A guide** to booking the real test on the official websites

## Technologies

HTML, CSS and JavaScript with no framework, a service worker for offline use, and Node.js for the content check. The voices were generated with Python and [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), an open speech model.

## How it works

| File | Role |
|---|---|
| `js/words.js`, `js/connectors.js`, `js/content.js` | Learning content, kept apart from the code |
| `js/logic.js` | Rules with no page access: review dates, streaks, stars, answer checking |
| `js/games.js`, `js/skills.js`, `js/pages.js` | Exercises, skills practice and pages |
| `js/pet.js`, `js/pictures.js` | The pet and the word pictures, drawn in code |
| `sw.js` | Saves the app and its voices for offline use |
| `tools/make-audio.py` | Creates the voice files |

- **Spaced review.** A correct answer brings a word back after 1, 3, 7, 14, then 30 days. A mistake makes it due again today. New words come back as choices; strong ones must be written from memory. Answering early does not move a word forward.
- **Recorded voices.** Browser voices differ from one device to another, so the app uses 685 audio files that sound the same everywhere. Only the words you add yourself use the voice of your device.
- **Offline.** After one visit the service worker keeps the pages and all the voices (about 12 MB) on the device. If a download stops, it goes on from the same place.
- **Safe updates.** The service worker never mixes old and new files after an update.

## Run it locally

Download the repository and open `index.html`. There is nothing to install. For offline mode, serve the folder instead:

```bash
python3 -m http.server 8000
```

## Testing

```bash
node test.js
```

This checks the content and the learning rules, and reports anything missing, such as a word without a picture or a voice. Current result: `OK: 69 words, 16 connectors, 12 phrases, 86 family words, 90 levels, 685 sounds`.

## Known limitations

- Progress is saved only in the browser you use. Clearing its data deletes it, so the Progress page can save a copy to a file and open it on another device.
- On iPhone and iPad an installed web app starts with empty progress, because Apple keeps it apart from the browser. The Download button offers to save a copy first.
- The speech check uses the speech service of your browser, which may send your voice to its maker. Not every browser has one. Recordings for "Record and compare" never leave the device.
- 69 words is a starting set, not a full IELTS syllabus.
- The app does not mark writing or speaking the way an examiner would, and does not predict a band score.
- It is not affiliated with IELTS.

## Add a set of words

1. Add the set to the end of `js/words.js`. It needs at least 9 words, and no word may be in two sets.
2. Add its word family to `FAMILY` in the same file, and draw a picture for each new word in `js/pictures.js`.
3. Create the voices with `python tools/make-audio.py MODEL_FOLDER`. The top of that file says what it needs.
4. Run `node test.js`.

## Development

Wafaa Berbache found the problem, worked out the solution and tested the result. The app was built with AI assistance. All practice texts are original. The Kokoro voices, Emma and George, are under the Apache 2.0 licence.
