"""Makes the missing voice files in audio/ with Kokoro (Apache 2.0), on this computer.

Needs: pip install kokoro-onnx, ffmpeg, node, and a folder holding kokoro.onnx and voices.bin from
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
Run:   python tools/make-audio.py MODEL_FOLDER
"""
import json, pathlib, re, subprocess, sys
import numpy as np
from kokoro_onnx import Kokoro

root = pathlib.Path(__file__).resolve().parent.parent
models = pathlib.Path(sys.argv[1])
clips = json.loads(subprocess.run(["node", root / "tools/audio-list.js"], capture_output=True, check=True).stdout)
kokoro = Kokoro(str(models / "kokoro.onnx"), str(models / "voices.bin"))
VOICES = {"A": "bf_emma", "B": "bm_george"}
# Kokoro writes some English sounds with its own letters.
SOUNDS = [("eɪ", "A"), ("aɪ", "I"), ("aʊ", "W"), ("ɔɪ", "Y"), ("əʊ", "Q"), ("dʒ", "ʤ"), ("tʃ", "ʧ"), ("eə", "ɛː"), ("iə", "ɪə"), ("e", "ɛ"), ("r", "ɹ"), ("ɐ", "ə"), ("ᵻ", "ɪ")]


# What the automatic dictionary (espeak) gets wrong for British English: the long "a", wrong stress, and words that
# are said in two ways ("people use", "the use of"). Checked by reading every word it produced; check new ones the same way.
MENDED = [
    (r"ˈaft", "ˈɑːft"), (r"ˌaftən", "ˌɑːftən"), (r"ˈansə\b", "ˈɑːnsə"), (r"\bˈask", "ˈɑːsk"), (r"([kɡ][lɹ])ˈas(?!ɪk|t)", r"\1ˈɑːs"), (r"\b([lfp])ˈast(?!ɪ[^d])", r"\1ˈɑːst"),
    (r"pˈaspɔːt", "pˈɑːspɔːt"), (r"pˈaθ", "pˈɑːθ"), (r"plˈant", "plˈɑːnt"), (r"stˈaf", "stˈɑːf"), (r"ɡzˈamp", "ɡzˈɑːmp"), (r"dvˈant", "dvˈɑːnt"), (r"dɪmˈand", "dɪmˈɑːnd"),
    (r"ɛnhˈans", "ɪnhˈɑːns"), (r"kˈɒntɹast", "kˈɒntɹɑːst"), (r"təɡɹˌaf\b", "təɡɹˌɑːf"), (r"wˈeəɹaz", "weəɹˈaz"), (r"ɹɪsˈɪliən", "ɹɪzˈɪliən"), (r"antˈɪsɪpˈeɪʃ", "antˌɪsɪpˈeɪʃ"),
    (r"pəsˈuːt", "pəsjˈuːt"), (r"ɪvəlˈuːʃən", "ˌiːvəlˈuːʃən"), (r"dʒˈʌstɪfˌaɪəbəl", "dʒˌʌstɪfˈaɪəbəl"), (r"jˈuːzd tə", "jˈuːst tə"), (r"(pˈiːpəl|plˈiːz) jˈuːs\b", r"\1 jˈuːz"),
    (r"(mˈəʊst pˈiːpəl) ɹˈiːd njˈuːzpeɪpəz", r"\1 ɹˈɛd njˈuːzpeɪpəz"), (r"(ˈɪvɪti) dˈiːkɹiːsɪz", r"\1 dɪkɹˈiːsɪz"),
]


def from_text(text):
    phonemes = kokoro.tokenizer.phonemize(text, "en-gb")
    for wrong, right in MENDED:
        phonemes = re.sub(wrong, right, phonemes)
    return sounds(phonemes)


def sounds(ipa):
    for a, b in SOUNDS:
        ipa = ipa.replace(a, b)
    return ipa


def word_sounds(ipa):
    """Dictionary sounds to Kokoro's: a vowel before a final l, and stress marks right before the vowel.

    With the mark before the consonant, as dictionaries print it, the voice adds a false extra syllable.
    """
    ipa = re.sub(r"(?<=[tbkʃ])l$", "əl", sounds(ipa))
    return re.sub(r"([ˈˌ])([^aæɑɒɔəɛɜɪiuʊʌAIWYQ]+)", r"\2\1", ipa) + "."


LEAD_IN = "nˈW lˈɪsən tə ðə wˈɜːd. "  # "Now listen to the word."


BRISK = {"breadth", "rely"}  # not clear when said slowly


def speak_short(phonemes, voice, first=0.85):
    """The voice adds a false sound in front of a lone word, so say it after a sentence and cut at the pause."""
    for speed in (first, 0.8, 0.9, 0.75, 0.95, 0.7):  # some words only get a clear pause at another speed
        audio, rate = kokoro.create(LEAD_IN + phonemes, voice=voice, speed=speed, is_phonemes=True, trim=False)
        n = rate // 100
        level = np.array([np.sqrt((audio[i:i + n] ** 2).mean()) for i in range(0, len(audio) - n, n)])
        loud = np.where(level > level.max() * 0.03)[0]
        pause, start = next(((b - a, b) for a, b in zip(loud, loud[1:]) if 120 < b < 175 / speed and b - a >= 8), (0, 0))  # later pauses are inside the phrase
        if pause >= 8:
            return audio[(start - 4) * n:(loud[-1] + 8) * n], rate
    raise SystemExit(f"no clear pause before {phonemes}")


(root / "audio").mkdir(exist_ok=True)
for clip in clips:
    out = root / clip["file"]
    if out.exists():
        continue
    # Single words use the dictionary sounds from words.js, so nothing is left to guess.
    phonemes = word_sounds(clip["ipa"]) if "ipa" in clip else from_text(clip["text"])
    if "ipa" in clip or "short" in clip:
        audio, rate = speak_short(phonemes.rstrip(".") + ".", VOICES[clip["who"]], 0.95 if clip["text"] in BRISK else 0.85)
    else:
        audio, rate = kokoro.create(phonemes, voice=VOICES[clip["who"]], speed=0.92, is_phonemes=True)
    audio = np.concatenate([np.zeros(int(rate * 0.1)), audio / abs(audio).max() * 0.85, np.zeros(int(rate * 0.2))]).astype("float32")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(rate), "-ac", "1", "-i", "-", "-b:a", "48k", out], input=audio.tobytes(), check=True)
    print(clip["file"], flush=True)
