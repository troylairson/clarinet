# Clarinet Corner

A small web app for beginner B♭ clarinet players: sheet music, a play-along, and fingering charts.

## Run it

Open `index.html` in a browser, or serve the folder:

```sh
npm start        # http://localhost:8080
```

There's no build step and nothing to install. The music library ([abcjs](https://www.abcjs.net/), MIT) is in `vendor/abcjs/`.
Playback downloads the clarinet sound from abcjs's online soundfont, so audio needs an internet connection the first time.

## Features

- **13 songs** from Hot Cross Buns up to the Iron Man riff, rated 1–3 stars, with a practice tip for each.
- **"No sharps or flats" toggle** (on by default). Moves every song to written C major / A minor and hides any song that would still need accidentals. Turn it off to see songs in their usual keys.
- **Note names** printed under every note.
- **Play-along** that sounds like a real B♭ clarinet (a whole step below written pitch), with a speed control, looping, and the current note highlighted.
- **Speed buttons**: 60 / 80 / 100 / 120 bpm, the song's own tempo, and ±5.
- **Listen mode**: the app plays a note, listens through the microphone until you play it back (with an in-tune meter, and tells you if you're too high or too low), then moves on to the next note. Tap any note on the music to jump there. Needs microphone permission, and an https page such as GitHub Pages.
- **Metronome + count-in**.
- **Fingering diagrams.** Tap any note on the music or in "Notes in this song" to see how to finger it and hear it. During playback, the diagram follows along.
- **"Crosses the break" badge**, so you know which songs need the register key.
- **Fingering chart tab** for written E3 to E5.
- **"I can play this!"** checkmarks, saved in your browser.
- Built for phones: large touch buttons, settings folded away, and a "Big music" option.

## Adding a song

Add an entry to `js/songs.js`. Songs use [ABC notation](https://abcnotation.com/wiki/abc:standard:v2.1) at **written** clarinet pitch.
Set `toC` to the number of semitones that moves the song to C major (or A minor).
Then run `npm test`. It checks that every bar adds up, that the no-sharps/flats version really has none, that every note has a fingering, and that nothing goes below the clarinet's lowest note.

## Notes

- Fingerings are standard Boehm-system fingerings. Check with a teacher if something feels off.
- "Iron Man" (Black Sabbath, 1970) is under copyright. Only a short, simplified riff is included, for personal practice.

## Hosting

Every push to `main` or `claude/serene-dirac-v2fomi` runs the song checks and publishes the site to GitHub Pages
(`.github/workflows/pages.yml`). The live site is at https://troylairson.github.io/clarinet/.
