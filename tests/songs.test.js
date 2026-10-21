// Sanity checks for the song library: run with `npm test`.
const test = require('node:test');
const assert = require('node:assert');
const ABCJS = require('../vendor/abcjs/abcjs-basic-min.js');
const SONGS = require('../js/songs.js');
const FINGERINGS = require('../js/fingerings.js');
const Music = require('../js/music.js');

const parse = (song, shift) => ABCJS.parseOnly(Music.buildAbc(song), { visualTranspose: shift })[0];

test('song ids are unique', () => {
  assert.strictEqual(new Set(SONGS.map(s => s.id)).size, SONGS.length);
});

test('Iron Man is in the library', () => {
  assert.ok(SONGS.some(s => s.id === 'iron-man'));
});

for (const song of SONGS) {
  test(`${song.title}: parses without warnings`, () => {
    const tune = parse(song, 0);
    assert.deepStrictEqual(tune.warnings || [], []);
  });

  test(`${song.title}: every bar is full`, () => {
    const tune = parse(song, 0);
    const meter = tune.getMeterFraction();
    const full = meter.num / meter.den;
    let total = 0;
    let bars = 0;
    for (const line of tune.lines) {
      for (const el of line.staff ? line.staff[0].voices[0] : []) {
        if (el.el_type === 'note') total += el.duration;
        if (el.el_type === 'bar') {
          // A pickup (first bar) may be short; everything else must be full.
          if (total > 0 && !(bars === 0 && total < full)) assert.ok(Math.abs(total - full) < 1e-9, `bar ${bars + 1} has ${total}`);
          if (total > 0) bars++;
          total = 0;
        }
      }
    }
    assert.ok(bars > 0);
  });

  test(`${song.title}: "No sharps or flats" mode really has none, and every note has a fingering`, () => {
    const sum = Music.summarize(parse(song, song.toC));
    assert.strictEqual(sum.hasAccidentals, false);
    for (const n of sum.notes) assert.ok(FINGERINGS[n.midi], `no fingering for ${n.name}`);
  });

  test(`${song.title}: fits the clarinet's range (written E3 and up)`, () => {
    for (const shift of [0, song.toC]) assert.ok(Music.summarize(parse(song, shift)).lowest >= 52);
  });
}
