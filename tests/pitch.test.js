// Checks the pitch detector against synthetic clarinet-like tones.
const test = require('node:test');
const assert = require('node:assert');
const Pitch = require('../js/pitch.js');

const RATE = 48000;
const SIZE = 2048;

// A clarinet's tone is mostly odd harmonics (1st, 3rd, 5th...).
function clarinetTone(hz, { noise = 0, amp = 0.3 } = {}) {
  const buf = new Float32Array(SIZE);
  const harmonics = [[1, 1], [3, 0.6], [5, 0.35], [7, 0.2], [2, 0.08], [4, 0.05]];
  let seed = 1;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  for (let i = 0; i < SIZE; i++) {
    let v = 0;
    for (const [h, a] of harmonics) v += a * Math.sin(2 * Math.PI * hz * h * i / RATE);
    buf[i] = amp * v / 2.3 + noise * rand();
  }
  return buf;
}

test('finds every note in the clarinet range to within 10 cents', () => {
  // Sounding pitches of written E3..E5 on a B♭ clarinet.
  for (let midi = 50; midi <= 74; midi++) {
    const hz = Pitch.midiToHz(midi);
    const result = Pitch.detect(clarinetTone(hz), RATE);
    assert.ok(result, `nothing found for midi ${midi}`);
    const cents = 100 * (Pitch.hzToMidi(result.hz) - midi);
    assert.ok(Math.abs(cents) < 10, `midi ${midi}: off by ${cents.toFixed(1)} cents`);
  }
});

test('copes with some background noise', () => {
  const result = Pitch.detect(clarinetTone(Pitch.midiToHz(60), { noise: 0.03 }), RATE);
  assert.ok(result);
  assert.strictEqual(Math.round(Pitch.hzToMidi(result.hz)), 60);
});

test('slightly out-of-tune notes read as out of tune', () => {
  const hz = Pitch.midiToHz(62.3);
  const result = Pitch.detect(clarinetTone(hz), RATE);
  assert.ok(Math.abs(Pitch.hzToMidi(result.hz) - 62.3) < 0.1);
});

test('silence and plain noise give no note', () => {
  assert.strictEqual(Pitch.detect(new Float32Array(SIZE), RATE), null);
  assert.strictEqual(Pitch.detect(clarinetTone(440, { amp: 0, noise: 0.2 }), RATE), null);
});
