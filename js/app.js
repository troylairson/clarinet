/* global ABCJS, SONGS, FINGERINGS, Music */
(() => {
  const $ = sel => document.querySelector(sel);
  const NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'];
  const ABC_NOTE = {
    52: 'E,', 53: 'F,', 54: '^F,', 55: 'G,', 57: 'A,', 59: 'B,', 60: 'C', 62: 'D', 64: 'E', 65: 'F',
    66: '^F', 67: 'G', 68: '^G', 69: 'A', 70: '_B', 71: 'B', 72: 'c', 73: '^c', 74: 'd', 76: 'e',
  };
  const CLARINET = 71; // General MIDI program number (0-based)
  // A B♭ clarinet sounds a whole step lower than written.
  const CONCERT_SHIFT = -2;

  // ---------- saved settings (per browser) ----------
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem('clarinet:' + key); return v === null ? fallback : JSON.parse(v); } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem('clarinet:' + key, JSON.stringify(value)); } catch { /* storage unavailable */ }
    },
  };

  const state = {
    songId: store.get('song', SONGS[0].id),
    noAcc: store.get('noAcc', true),
    names: store.get('names', true),
    concert: store.get('concert', true),
    metronome: store.get('metronome', false),
    big: store.get('big', false),
    learned: store.get('learned', {}),
  };

  let visualObj = null;
  let synthControl = null;
  let elToNote = new Map();
  let lastHighlighted = [];

  const song = () => SONGS.find(s => s.id === state.songId) || SONGS[0];
  const shiftFor = s => (state.noAcc ? s.toC : 0);
  const soundingPitch = writtenMidi => writtenMidi + (state.concert ? CONCERT_SHIFT : 0);
  const noteName = midi => NAMES[((midi % 12) + 12) % 12] + (Math.floor(midi / 12) - 1);

  function summaryFor(s) {
    const tune = ABCJS.parseOnly(Music.buildAbc(s), { visualTranspose: shiftFor(s) })[0];
    return Music.summarize(tune);
  }

  function keyLabel(s) {
    if (state.noAcc && s.toC !== 0) return s.key.endsWith('m') ? 'Am' : 'C';
    return s.key.replace('#', '♯').replace(/^([A-G])b/, '$1♭');
  }

  // ---------- song list ----------
  function renderList() {
    const list = $('#song-list');
    list.innerHTML = '';
    let hidden = 0;
    const visible = [];
    for (const s of SONGS) {
      const sum = summaryFor(s);
      if (state.noAcc && sum.hasAccidentals) { hidden++; continue; }
      visible.push(s);
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.className = 'song-card';
      btn.setAttribute('aria-current', String(s.id === state.songId));
      btn.innerHTML = `
        <span class="title"><span>${s.title}</span>${state.learned[s.id] ? '<span class="check" title="Learned">✓</span>' : ''}</span>
        <span class="badges">
          <span class="stars" title="Difficulty ${s.level} of 3">${'★'.repeat(s.level)}${'☆'.repeat(3 - s.level)}</span>
          <span class="badge">Key of ${keyLabel(s)}</span>
          ${sum.crossesBreak ? '<span class="badge warn">Crosses the break</span>' : '<span class="badge ok">Below the break</span>'}
        </span>`;
      btn.addEventListener('click', () => selectSong(s.id));
      li.appendChild(btn);
      list.appendChild(li);
    }
    $('#hidden-note').textContent = hidden
      ? `${hidden} song${hidden > 1 ? 's' : ''} hidden because they need sharps or flats.` : '';
    if (!visible.some(s => s.id === state.songId) && visible.length) {
      state.songId = visible[0].id;
      renderList();
    }
  }

  function selectSong(id) {
    state.songId = id;
    store.set('song', id);
    renderList();
    renderSong();
  }

  // ---------- sheet music ----------
  function renderSong() {
    const s = song();
    const shift = shiftFor(s);
    $('#song-title').textContent = s.title;
    $('#song-meta').textContent = `${s.origin}${s.excerpt ? ' · excerpt' : ''} · written in ${keyLabel(s)} for B♭ clarinet`;
    $('#song-tip').textContent = s.tip;
    $('#learned').checked = !!state.learned[s.id];

    const narrow = window.innerWidth < 640;
    const perLine = state.big || narrow ? 2 : 4;
    visualObj = ABCJS.renderAbc('paper', Music.buildAbc(s, state.names ? '%%staffsep 90\n' : ''), {
      visualTranspose: shift,
      add_classes: true,
      responsive: 'resize',
      staffwidth: state.big ? 520 : 760,
      wrap: { minSpacing: 1.3, maxSpacing: 2.7, preferredMeasuresPerLine: perLine },
      paddingbottom: state.names ? 30 : 10,
      clickListener: abcElem => {
        if (abcElem && abcElem._note) pickNote(abcElem._note, true);
      },
    })[0];

    const sum = Music.summarize(visualObj);
    elToNote = new Map();
    for (const n of sum.notes) {
      n.el._note = n;
      for (const svgEl of (n.el.abselem && n.el.abselem.elemset) || []) elToNote.set(svgEl, n);
    }
    if (state.names) addNoteNames(sum.notes);
    renderChips(sum.used);
    showFingering(sum.used[0]);
    setUpAudio(shift);
  }

  // Writes the letter name under every note, lined up per row of music.
  function addNoteNames(notes) {
    const svg = $('#paper svg');
    if (!svg) return;
    const rows = new Map();
    for (const n of notes) {
      const g = n.el.abselem && n.el.abselem.elemset && n.el.abselem.elemset[0];
      if (!g || !g.getBBox) continue;
      const line = [...g.classList].find(c => /^abcjs-l\d+$/.test(c)) || 'l';
      if (!rows.has(line)) rows.set(line, []);
      rows.get(line).push({ n, box: g.getBBox() });
    }
    for (const [line, items] of rows) {
      const staff = svg.querySelector(`.abcjs-staff.${line}`);
      const staffBottom = staff ? staff.getBBox().y + staff.getBBox().height : 0;
      const y = Math.max(staffBottom, ...items.map(i => i.box.y + i.box.height)) + 16;
      for (const { n, box } of items) {
        const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        t.setAttribute('x', box.x + box.width / 2);
        t.setAttribute('y', y);
        t.setAttribute('class', 'note-name');
        t.textContent = n.label;
        svg.appendChild(t);
      }
    }
  }

  function renderChips(used) {
    const wrap = $('#note-chips');
    wrap.innerHTML = '';
    for (const n of used) {
      const b = document.createElement('button');
      b.className = 'chip';
      b.dataset.midi = n.midi;
      b.innerHTML = `${n.label}<span class="oct">${n.octave}</span>`;
      b.title = `Written ${n.name}`;
      b.addEventListener('click', () => pickNote(n, true));
      wrap.appendChild(b);
    }
  }

  // ---------- fingerings ----------
  function fingeringSvg(keys, label) {
    const on = new Set(keys);
    const k = id => (on.has(id) ? 'key on' : 'key');
    const holes = [['1', 70], ['2', 100], ['3', 130], ['4', 178], ['5', 208], ['6', 238]];
    return `<svg class="fingering" viewBox="0 0 124 300" role="img" aria-label="Fingering for ${label}">
      <rect class="body" x="52" y="8" width="48" height="284" rx="24"/>
      <text class="lbl" x="22" y="20">back</text>
      <rect class="${k('R')}" x="10" y="30" width="24" height="12" rx="4"/>
      <text class="lbl" x="22" y="56">register</text>
      <circle class="${k('T')}" cx="22" cy="78" r="11"/>
      <text class="lbl" x="22" y="102">thumb</text>
      <rect class="${k('A')}" x="60" y="20" width="14" height="24" rx="5"/>
      <rect class="${k('Gs')}" x="78" y="20" width="14" height="24" rx="5"/>
      <text class="lbl" x="67" y="54">A</text><text class="lbl" x="85" y="54">G♯</text>
      ${holes.map(([id, y]) => `<circle class="${k(id)}" cx="76" cy="${y}" r="11"/><text class="lbl" x="112" y="${y + 4}">${id}</text>`).join('')}
      <line class="divider" x1="44" y1="154" x2="108" y2="154"/>
      <text class="lbl" x="22" y="134">left</text><text class="lbl" x="22" y="146">hand</text>
      <text class="lbl" x="22" y="186">right</text><text class="lbl" x="22" y="198">hand</text>
      <rect class="${k('E')}" x="55" y="262" width="13" height="14" rx="4"/>
      <rect class="${k('F')}" x="70" y="262" width="13" height="14" rx="4"/>
      <rect class="${k('Fs')}" x="85" y="262" width="13" height="14" rx="4"/>
      <text class="lbl" x="62" y="290">E</text><text class="lbl" x="77" y="290">F</text><text class="lbl" x="92" y="290">F♯</text>
      <text class="lbl" x="22" y="272">pinky</text>
    </svg>`;
  }

  function showFingering(n) {
    const panel = $('#fingering-panel');
    if (!n) { panel.innerHTML = ''; return; }
    const f = FINGERINGS[n.midi];
    panel.innerHTML = `
      <div class="big-name">${n.label}<span class="muted small"> (${n.name})</span></div>
      ${f ? fingeringSvg(f.keys, n.name) + `<p class="small">${f.tip}</p>`
        : '<p class="small">This fingering isn\'t in our chart yet. Ask your teacher!</p>'}
      <button type="button" id="hear-note">▶ Hear it</button>`;
    $('#hear-note').addEventListener('click', () => playNote(n.midi));
    document.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', Number(c.dataset.midi) === n.midi));
  }

  function pickNote(n, play) {
    document.querySelectorAll('#paper .picked').forEach(e => e.classList.remove('picked'));
    for (const svgEl of (n.el && n.el.abselem && n.el.abselem.elemset) || []) svgEl.classList.add('picked');
    showFingering(n);
    if (play) playNote(n.midi);
  }

  // ---------- sound ----------
  function playNote(writtenMidi) {
    if (!ABCJS.synth.supportsAudio()) return;
    try {
      ABCJS.synth.playEvent(
        [{ pitch: soundingPitch(writtenMidi), volume: 90, start: 0, duration: 0.5, instrument: CLARINET, gap: 0 }],
        [], 1000,
      ).catch(() => {});
    } catch { /* audio not ready */ }
  }

  function clearHighlight() {
    lastHighlighted.forEach(e => e.classList.remove('playing'));
    lastHighlighted = [];
  }

  const cursorControl = {
    onEvent(ev) {
      clearHighlight();
      for (const group of ev.elements || []) {
        for (const e of group) { e.classList.add('playing'); lastHighlighted.push(e); }
      }
      const first = ev.elements && ev.elements[0] && ev.elements[0][0];
      const n = first && elToNote.get(first);
      if (n) showFingering(n);
    },
    onFinished() { clearHighlight(); },
  };

  function drumPattern(tune) {
    const beats = (tune.getMeterFraction && tune.getMeterFraction().num) || 4;
    const hits = 'd'.repeat(beats);
    const pitches = [76, ...Array(beats - 1).fill(77)].join(' ');
    const volumes = [110, ...Array(beats - 1).fill(70)].join(' ');
    return `${hits} ${pitches} ${volumes}`;
  }

  function setUpAudio(shift) {
    if (!ABCJS.synth.supportsAudio()) {
      $('#audio-msg').textContent = 'This browser can\'t play audio, but the music and fingerings still work.';
      return;
    }
    if (!synthControl) {
      synthControl = new ABCJS.synth.SynthController();
      synthControl.load('#audio', cursorControl, {
        displayLoop: true, displayRestart: true, displayPlay: true, displayProgress: true, displayWarp: true,
      });
    } else {
      try { synthControl.pause(); } catch { /* not playing */ }
    }
    clearHighlight();
    const params = {
      program: CLARINET,
      // Visual transposition doesn't move the audio, so apply it here too.
      midiTranspose: shift + (state.concert ? CONCERT_SHIFT : 0),
    };
    if (state.metronome) Object.assign(params, { drum: drumPattern(visualObj), drumBars: 1, drumIntro: 1 });
    // abcjs's setTune() doesn't clear its "already loaded" flag, so without this
    // the play button keeps playing whichever song was loaded first.
    synthControl.isLoaded = false;
    synthControl.setTune(visualObj, false, params)
      .then(() => { $('#audio-msg').textContent = 'Tip: the % box next to the play button changes the speed. Try 50% to start.'; })
      .catch(err => { $('#audio-msg').textContent = 'Audio couldn\'t load: ' + (err && err.message ? err.message : err); });
  }

  // ---------- fingering chart tab ----------
  function renderChart() {
    const chart = $('#chart');
    chart.innerHTML = '';
    for (const midi of Object.keys(FINGERINGS).map(Number).sort((a, b) => a - b)) {
      const f = FINGERINGS[midi];
      const card = document.createElement('div');
      card.className = 'chart-card';
      const name = noteName(midi);
      const staffId = `mini-${midi}`;
      card.innerHTML = `<h3>${name.replace(/\d+$/, '')}<span class="muted small"> ${name}</span></h3>
        <div class="mini-staff" id="${staffId}"></div>
        ${fingeringSvg(f.keys, name)}
        <p>${f.tip}</p>
        ${midi >= Music.BREAK_MIDI ? '<p class="badge warn">Above the break</p>' : ''}
        <button type="button">▶ Hear it</button>`;
      card.querySelector('button').addEventListener('click', () => playNote(midi));
      chart.appendChild(card);
      ABCJS.renderAbc(staffId, `X:1\nL:1/4\nK:C\n${ABC_NOTE[midi]}4|]\n`, {
        staffwidth: 110, scale: 0.8, paddingtop: 0, paddingbottom: 0, paddingleft: 0, paddingright: 0,
      });
    }
  }

  // ---------- wiring ----------
  function bindToggle(id, key, after) {
    const input = $(id);
    input.checked = state[key];
    input.addEventListener('change', () => {
      state[key] = input.checked;
      store.set(key, input.checked);
      after();
    });
  }

  bindToggle('#opt-noacc', 'noAcc', () => { renderList(); renderSong(); });
  bindToggle('#opt-names', 'names', renderSong);
  bindToggle('#opt-concert', 'concert', renderSong);
  bindToggle('#opt-metronome', 'metronome', renderSong);
  bindToggle('#opt-big', 'big', renderSong);

  $('#learned').addEventListener('change', e => {
    if (e.target.checked) state.learned[state.songId] = true;
    else delete state.learned[state.songId];
    store.set('learned', state.learned);
    renderList();
  });

  let chartRendered = false;
  document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => {
    const view = tab.dataset.view;
    document.querySelectorAll('.tab').forEach(t => t.setAttribute('aria-selected', String(t === tab)));
    $('#view-songs').hidden = view !== 'songs';
    $('#view-chart').hidden = view !== 'chart';
    if (view === 'chart' && !chartRendered) { renderChart(); chartRendered = true; }
  }));

  let resizeTimer;
  let wasNarrow = window.innerWidth < 640;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const narrow = window.innerWidth < 640;
      if (narrow !== wasNarrow) { wasNarrow = narrow; renderSong(); }
    }, 200);
  });

  renderList();
  renderSong();
})();
