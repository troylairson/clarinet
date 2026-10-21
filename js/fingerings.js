// Fingerings for B♭ clarinet (Boehm system), keyed by WRITTEN MIDI note.
// Key ids:  R = register key, T = thumb hole (both on the back)
//           A, Gs = the A and G♯ keys above hole 1 (left index finger)
//           1 2 3 = left-hand holes, 4 5 6 = right-hand holes
//           E, F, Fs = pinky keys (low E/B, F/C, F♯/C♯)

const FINGERINGS = (() => {
  const all = ['T', '1', '2', '3', '4', '5', '6'];
  return {
    52: { keys: [...all, 'E'], tip: 'Every hole covered plus the E pinky key. Low E needs a relaxed, open throat.' },
    53: { keys: [...all, 'F'], tip: 'Every hole covered plus the F pinky key.' },
    54: { keys: [...all, 'Fs'], tip: 'Every hole covered plus the F♯ pinky key.' },
    55: { keys: all, tip: 'Every hole covered, no extra keys. Check that no hole is leaking.' },
    57: { keys: ['T', '1', '2', '3', '4', '5'], tip: 'Lift your right ring finger.' },
    59: { keys: ['T', '1', '2', '3', '4'], tip: 'Left hand down, plus right index finger.' },
    60: { keys: ['T', '1', '2', '3'], tip: 'Thumb plus all three left-hand fingers.' },
    62: { keys: ['T', '1', '2'], tip: 'Thumb plus left index and middle fingers.' },
    64: { keys: ['T', '1'], tip: 'Thumb plus left index finger.' },
    65: { keys: ['T'], tip: 'Just the thumb hole.' },
    66: { keys: ['1'], tip: 'Left index finger only, thumb off the hole.' },
    67: { keys: [], tip: 'Open G: no fingers at all! Hold the clarinet steady with your right thumb.' },
    68: { keys: ['Gs'], tip: 'Press the G♯ key with the side of your left index finger.' },
    69: { keys: ['A'], tip: 'Roll your left index finger up to press the A key.' },
    70: { keys: ['A', 'R'], tip: 'A key plus the register key with your left thumb.' },
    71: { keys: ['R', ...all, 'E'], tip: 'Above the break! Like low E, plus the register key.' },
    72: { keys: ['R', ...all, 'F'], tip: 'Above the break. Like low F, plus the register key.' },
    73: { keys: ['R', ...all, 'Fs'], tip: 'Above the break. Like low F♯, plus the register key.' },
    74: { keys: ['R', ...all], tip: 'Like low G, plus the register key.' },
    76: { keys: ['R', 'T', '1', '2', '3', '4', '5'], tip: 'Like low A, plus the register key.' },
  };
})();

if (typeof module !== 'undefined') module.exports = FINGERINGS;
