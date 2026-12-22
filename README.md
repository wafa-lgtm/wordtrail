# Wordtrail

An IELTS practice app that takes learners from B2 to C1 vocabulary along a trail of short levels. It works offline and needs no account.

**[Open the app](https://wafa-lgtm.github.io/wordtrail/)**

![The trail: levels, points and a pet that hatches as you learn](docs/screenshots/trail.png)

| Words with spaced review | Games |
|---|---|
| ![Word list with audio and progress dots](docs/screenshots/words.png) | ![Seven vocabulary games](docs/screenshots/games.png) |

## The problem

Vocabulary learned from lists is quickly forgotten, and it is hard to know what to review and when. Wordtrail splits words into small sets, tests them in several ways, and brings each word back just as it is due.

## Who it is for

People preparing for IELTS who are around B2 level and want to reach C1.

## Features

- **49 words** in five sets, each with a picture, a recorded voice and examples
- **Courses** on 16 connectors (although, despite, unless...) and 12 phrases for speaking and essays
- **72 levels** with stars, ending in checkpoints
- **Games:** pairs, memory, quick answers, mixed quiz, letters, sentences and dictation
- **Practice** for listening, reading, writing and speaking
- **Spaced review**, a streak with a weekly rest day, a daily goal and a progress page
- **A pet** that hatches and grows with your points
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

- **Spaced review.** A correct answer brings a word back after 1, 3, 7, 14, then 30 days. A mistake makes it due again today. Answering early does not move a word forward.
- **Recorded voices.** Browser voices differ from one device to another, so the app uses 376 audio files that sound the same everywhere.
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

This checks the content and the learning rules, and reports anything missing, such as a word without a picture or a voice. Current result: `OK: 49 words, 16 connectors, 12 phrases, 72 levels, 376 sounds`.

## Known limitations

- Progress is saved only in the browser you use. Clearing its data deletes it.
- 49 words is a starting set, not a full IELTS syllabus.
- The app does not mark writing or speaking the way an examiner would, and does not predict a band score.
- It is not affiliated with IELTS.

## Add a set of words

1. Add the set to the end of `js/words.js`. It needs at least 9 words, and no word may be in two sets.
2. Draw a picture for each new word in `js/pictures.js`.
3. Create the voices with `python tools/make-audio.py MODEL_FOLDER`. The top of that file says what it needs.
4. Run `node test.js`.

## Development

Wafaa Berbache found the problem, worked out the solution and tested the result. The app was built with AI assistance (Claude). All practice texts are original. The Kokoro voices, Emma and George, are under the Apache 2.0 licence.
