// Helpers for reading WRITTEN pitches out of a parsed abcjs tune.
// abcjs gives each note a diatonic `pitch` (0 = middle C) plus an optional
// explicit accidental; we apply the key signature and bar-line rules ourselves.

const Music = (() => {
  const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const SEMITONES = [0, 2, 4, 5, 7, 9, 11];
  const ACC = { sharp: 1, flat: -1, natural: 0, dblsharp: 2, dblflat: -2 };
  const ACC_SIGN = { 1: '♯', '-1': '♭', 2: '𝄪', '-2': '𝄫', 0: '' };
  // Written B4 and up need the register key: that's "crossing the break".
  const BREAK_MIDI = 71;

  const mod = (n, m) => ((n % m) + m) % m;

  function keyAccidentals(key) {
    const map = {};
    for (const a of (key && key.accidentals) || []) map[a.note.toUpperCase()] = ACC[a.acc] || 0;
    return map;
  }

  // Returns [{ el, letter, acc, octave, midi, name, label }] for every note in
  // the first voice of the first staff (rests skipped, chords use the top note).
  function analyze(tune) {
    const notes = [];
    for (const line of tune.lines || []) {
      const staff = line.staff && line.staff[0];
      if (!staff) continue;
      const keyMap = keyAccidentals(staff.key);
      let measure = {};
      for (const el of (staff.voices && staff.voices[0]) || []) {
        if (el.el_type === 'bar') { measure = {}; continue; }
        if (el.el_type !== 'note' || el.rest || !el.pitches) continue;
        const p = el.pitches[el.pitches.length - 1];
        const letter = LETTERS[mod(p.pitch, 7)];
        const octave = 4 + Math.floor(p.pitch / 7);
        let acc;
        if (p.accidental && p.accidental in ACC) {
          acc = ACC[p.accidental];
          measure[p.pitch] = acc;
        } else if (p.pitch in measure) {
          acc = measure[p.pitch];
        } else {
          acc = keyMap[letter] || 0;
        }
        const midi = 12 * (octave + 1) + SEMITONES[mod(p.pitch, 7)] + acc;
        const label = letter + ACC_SIGN[acc];
        notes.push({ el, letter, acc, octave, midi, label, name: label + octave });
      }
    }
    return notes;
  }

  function summarize(tune) {
    const notes = analyze(tune);
    const midis = notes.map(n => n.midi);
    const keyHasAcc = (tune.lines || []).some(l => l.staff && l.staff[0] &&
      Object.keys(keyAccidentals(l.staff[0].key)).length > 0);
    const unique = new Map();
    for (const n of notes.slice().sort((a, b) => a.midi - b.midi)) unique.set(n.midi, n);
    return {
      notes,
      lowest: Math.min(...midis),
      highest: Math.max(...midis),
      crossesBreak: Math.max(...midis) >= BREAK_MIDI,
      hasAccidentals: keyHasAcc || notes.some(n => n.acc !== 0),
      used: [...unique.values()],
    };
  }

  function buildAbc(song, extraHeader = '') {
    return `X:1\nT:${song.title}\nC:${song.origin}\n%%MIDI program 71\n${extraHeader}${song.abc}\n`;
  }

  return { analyze, summarize, buildAbc, BREAK_MIDI };
})();

if (typeof module !== 'undefined') module.exports = Music;
