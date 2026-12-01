// Finds the pitch of a short slice of microphone audio, using the McLeod
// "normalized square difference" method: it compares the sound with delayed
// copies of itself, and the delay where it lines up best is one wave period.

const Pitch = (() => {
  const MIN_HZ = 120; // a bit below the clarinet's lowest note (concert D3, 147 Hz)
  const MAX_HZ = 1300;
  const MIN_RMS = 0.01; // quieter than this counts as silence
  const MIN_CLARITY = 0.8; // how cleanly the sound repeats, 0..1

  // Returns { hz, clarity } or null when there's no clear note.
  function detect(buf, sampleRate) {
    const n = buf.length;
    let sumSq = 0;
    for (let i = 0; i < n; i++) sumSq += buf[i] * buf[i];
    if (Math.sqrt(sumSq / n) < MIN_RMS) return null;

    const minTau = Math.floor(sampleRate / MAX_HZ);
    const maxTau = Math.min(Math.ceil(sampleRate / MIN_HZ), n - 1);
    const nsdf = new Float32Array(maxTau + 2);
    for (let tau = 0; tau <= maxTau + 1; tau++) {
      let acf = 0;
      let m = 0;
      for (let i = 0; i < n - tau; i++) {
        acf += buf[i] * buf[i + tau];
        m += buf[i] * buf[i] + buf[i + tau] * buf[i + tau];
      }
      nsdf[tau] = m > 0 ? (2 * acf) / m : 0;
    }

    // Collect the highest point of each positive lobe after the first dip.
    const peaks = [];
    let tau = 1;
    while (tau < maxTau && nsdf[tau] > 0) tau++;
    while (tau <= maxTau) {
      while (tau <= maxTau && nsdf[tau] <= 0) tau++;
      let best = -1;
      while (tau <= maxTau && nsdf[tau] > 0) {
        if (tau >= minTau && (best < 0 || nsdf[tau] > nsdf[best])) best = tau;
        tau++;
      }
      if (best > 0) peaks.push(best);
    }
    if (!peaks.length) return null;

    // Take the first peak that's nearly as good as the best one. Picking the
    // best outright would often land on 2x the period (an octave too low).
    const top = Math.max(...peaks.map(p => nsdf[p]));
    const pick = peaks.find(p => nsdf[p] >= 0.9 * top);
    const clarity = nsdf[pick];
    if (clarity < MIN_CLARITY) return null;

    // Fit a parabola through the peak for a sub-sample period estimate.
    const a = nsdf[pick - 1], b = nsdf[pick], c = nsdf[pick + 1];
    const denom = a - 2 * b + c;
    const shift = denom !== 0 ? (0.5 * (a - c)) / denom : 0;
    return { hz: sampleRate / (pick + shift), clarity };
  }

  const hzToMidi = hz => 69 + 12 * Math.log2(hz / 440);
  const midiToHz = midi => 440 * Math.pow(2, (midi - 69) / 12);

  return { detect, hzToMidi, midiToHz };
})();

if (typeof module !== 'undefined') module.exports = Pitch;
