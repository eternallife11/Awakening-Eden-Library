(() => {
  'use strict';
  const buttons = [...document.querySelectorAll('[data-harmonics-toggle]')];
  const status = document.querySelector('[data-harmonics-status]');
  const volume = document.querySelector('#harmonics-volume');
  const frequency = document.querySelector('#harmonics-frequency');
  const nature = document.querySelector('#harmonics-nature');
  const natureVolume = document.querySelector('#harmonics-nature-volume');
  const instruments = document.querySelector('#harmonics-instruments');
  const mood = document.querySelector('#harmonics-mood');
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  if (!buttons.length || !status || !volume) return;

  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch { /* Preferences are optional. */ } };
  function restore(control, key, allowed) {
    if (!control) return;
    const value = read(key);
    if (value === null) return;
    if (control.type === 'checkbox') control.checked = value === 'on';
    else if (allowed?.includes(value)) control.value = value;
    else if (!allowed && value.trim() !== '' && Number.isFinite(Number(value))) {
      control.value = String(Math.max(Number(control.min), Math.min(Number(control.max), Number(value))));
    }
  }
  // New key: the scale changed on 31 Dec 2026 when the soundscape was made properly audible.
  restore(volume, 'eden-harmonics-level');
  restore(frequency, 'eden-harmonics-frequency', ['432', '528']);
  restore(nature, 'eden-harmonics-nature', ['forest', 'dawn', 'stream', 'rain', 'ocean', 'off']);
  restore(mood, 'eden-harmonics-mood', ['rainforest', 'sunrise', 'heart', 'newearth', 'flute', 'handpan', 'pure']);
  restore(natureVolume, 'eden-harmonics-nature-volume');
  restore(instruments, 'eden-harmonics-instruments');

  // Leaf buttons: each one is a ready-made mix of the controls in the sound panel.
  const leaves = [...document.querySelectorAll('[data-sound-leaf]')];
  const leafStatus = document.querySelector('[data-leaf-status]');
  const spotifyLeaf = document.querySelector('[data-spotify-leaf]');
  const spotifyHere = document.querySelector('#leaf-spotify');
  let touched = false;
  const PRESETS = {
    birds: { nature: 'forest', instruments: false },
    lemuria: { nature: 'forest', instruments: true, mood: 'rainforest' },
    flutes: { nature: 'stream', instruments: true, mood: 'flute' },
    handpan: { nature: 'off', instruments: true, mood: 'handpan' }
  };
  const matches = preset => scene() === preset.nature && instrumentsOn() === preset.instruments && (!preset.mood || currentMood() === preset.mood);
  function closeSpotify() {
    if (!spotifyHere || spotifyHere.hidden) return;
    spotifyHere.replaceChildren();
    spotifyHere.hidden = true;
    spotifyLeaf.setAttribute('aria-expanded', 'false');
  }
  if (spotifyLeaf && spotifyHere) {
    // Plays on this page. Without JavaScript the leaf is a normal link to Spotify.
    spotifyLeaf.setAttribute('role', 'button');
    spotifyLeaf.setAttribute('aria-expanded', 'false');
    spotifyLeaf.setAttribute('aria-controls', 'leaf-spotify');
    spotifyLeaf.addEventListener('keydown', event => { if (event.key === ' ') { event.preventDefault(); spotifyLeaf.click(); } });
    spotifyLeaf.addEventListener('click', event => {
      event.preventDefault();
      if (!spotifyHere.hidden) return closeSpotify();
      const frame = document.createElement('iframe');
      frame.title = 'Our Awakening Eden playlist on Spotify';
      frame.src = 'https://open.spotify.com/embed/playlist/1EdXfG3DFGkjpBhiNAa4wi?utm_source=generator';
      frame.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
      spotifyHere.replaceChildren(frame);
      spotifyHere.hidden = false;
      spotifyLeaf.setAttribute('aria-expanded', 'true');
      if (leafStatus) leafStatus.textContent = 'Press play in our playlist and keep reading.';
    });
  }

  let context, master, instrumentBus, noiseBuffer;
  const natureBuses = {};
  const transientVoices = new Set();
  const instrumentVoices = new Set();
  const fieldSources = new Set();
  let recordingsPromise, tropicalBirds, kookaburra;
  let nextForest = 0, nextKookaburra = 0;
  let wanted = false;
  let requestId = 0;
  let pauseTimer, scheduler;
  let nextBowl = 0, nextChime = 0;
  const root = () => Number(frequency?.value || 432);
  const scene = () => nature?.value || 'off';
  const instrumentsOn = () => instruments?.checked ?? false;
  const sceneNames = { forest: 'Tropical birds, kookaburra & magpies', dawn: 'Rainforest dawn · kookaburras & magpies', stream: 'Rainforest stream & birds', rain: 'Gentle rain', ocean: 'Ocean waves', off: 'Nature off' };
  const moodNames = { rainforest: 'Rainforest dawn', sunrise: 'Hopeful sunrise', heart: 'Empowering heart', newearth: 'New Earth', flute: 'Flutes & handpan', handpan: 'Handpan', pure: 'Pure tones' };
  const currentMood = () => mood?.value || 'rainforest';

  // Real CC0 recordings from Freesound (credits in the player and in
  // docs/lemuria-audio-sources-2026-11-02.md). `a` is the tuning reference we
  // measured for each instrument (its own "A"); the player retunes it to the
  // chosen system: A = 432 Hz, or C = 528 Hz (A = 444 Hz). Chimes and the
  // akebono handpan are too inharmonic to retune, so they play as recorded.
  const SAMPLES = {
    dawn: { file: 'dawn-chorus-kookaburras-maccavictoria.mp3' },
    stream: { file: 'rainforest-stream-evildavo.mp3' },
    bowlSung: { file: 'singing-bowl-ryancacophony.mp3', a: 449.4 },
    crystal: { file: 'crystal-bowls-redwoodrunner.mp3', a: 445.4 },
    handpan: { file: 'handpan-melody-soundguy103.mp3', a: 438.9 },
    akebono: { file: 'handpan-akebono.mp3' },
    koshi: { file: 'koshi-chimes-kinoton.mp3' },
    chimes: { file: 'chimes-samuelgremaud.mp3' },
    violin: { file: 'violin-note-poppy-crum.mp3', hz: 774.5 },
    flute: { file: 'native-flute-rj-roush-cvltiv8r.mp3', a: 438.4 },
    fluteLow: { file: 'native-flute-low-a-woodflutes.mp3' },
    bansuri: { file: 'bansuri-rag-jog-ninad.mp3' },
    magpieMorning: { file: 'magpie-morning-dangerlaef.mp3' },
    magpieFamily: { file: 'magpie-family-dbache.mp3' }
  };
  // Australian magpie song now and then in the two bird scenes, like the kookaburra.
  const MAGPIE_SCENES = { forest: 0.32, dawn: 0.28 };
  const MAGPIES = ['magpieMorning', 'magpieFamily'];
  let nextMagpie = 0;
  // Each soundscape is a palette of recorded instruments heard now and then,
  // always over the soft synthesized bowl note. `every` is seconds between
  // entries, `len` the excerpt length, `level` a relative loudness.
  const MOODS = {
    rainforest: { layers: [
      // Koshi chimes greet the listener within seconds; the handpan then flows
      // as an almost continuous, softly filtered background.
      { s: 'koshi', every: [30, 50], len: [16, 24], level: 1.15, first: 1.2 },
      { s: 'handpan', every: [17, 23], len: [22, 28], level: 0.5, first: 3.5 }
    ] },
    sunrise: { layers: [
      { s: 'handpan', every: [28, 45], len: [18, 26], level: 0.6, first: 4 },
      { s: 'violin', every: [9, 16], level: 0.7, melody: [560, 1000], first: 10 },
      { s: 'chimes', every: [45, 75], len: [10, 16], level: 0.7, first: 30 },
      { s: 'flute', every: [55, 85], level: 0.6, first: 46 }
    ] },
    heart: { layers: [
      { s: 'bowlSung', every: [36, 52], level: 1, first: 2 },
      { s: 'handpan', every: [24, 38], len: [18, 26], level: 0.62, first: 10 },
      { s: 'violin', every: [12, 20], level: 0.75, melody: [430, 800], first: 8 }
    ] },
    newearth: { bed: { s: 'crystal', level: 0.75 }, layers: [
      { s: 'koshi', every: [34, 58], len: [16, 24], level: 0.7, first: 12 },
      { s: 'akebono', every: [42, 66], level: 0.58, first: 26 },
      { s: 'violin', every: [16, 26], level: 0.55, melody: [560, 1000], first: 18 },
      { s: 'flute', every: [60, 95], level: 0.55, first: 40 }
    ] },
    flute: { layers: [
      { s: 'flute', every: [30, 46], level: 0.8, first: 3 },
      { s: 'handpan', every: [30, 46], len: [18, 26], level: 0.55, first: 14 },
      { s: 'bansuri', every: [38, 60], level: 0.75, first: 34 },
      { s: 'fluteLow', every: [55, 85], len: [16, 26], level: 0.7, first: 56 }
    ] },
    handpan: { bed: { s: 'handpan', level: 1 }, layers: [] },
    pure: { layers: [] }
  };
  const NATURE_RECORDINGS = { dawn: { s: 'dawn', level: 0.16 }, stream: { s: 'stream', level: 0.2 } };
  const buffers = {};
  const loading = {};
  let recordingBus, nextBed = 0, nextNatureBed = 0;
  const layerTimes = new Map();
  const tunedSources = new Set();
  const tuningA = () => (root() === 528 ? 444 : 432);
  const between = ([low, high]) => low + Math.random() * (high - low);
  const PENTATONIC = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3];
  function sampleRate(key, target) {
    const sample = SAMPLES[key];
    if (target && sample.hz) return target / sample.hz;
    return sample.a ? tuningA() / sample.a : 1;
  }
  function melodyNote([low, high]) {
    // A major-pentatonic degree of the chosen root, moved into the violin's range.
    let note = root() * PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)];
    while (note > high) note /= 2;
    while (note < low) note *= 2;
    return Math.min(note, high * 1.1);
  }
  function neededSamples() {
    const keys = new Set();
    if (NATURE_RECORDINGS[scene()]) keys.add(NATURE_RECORDINGS[scene()].s);
    if (MAGPIE_SCENES[scene()]) MAGPIES.forEach(key => keys.add(key));
    if (instrumentsOn()) {
      const palette = MOODS[currentMood()];
      if (palette.bed) keys.add(palette.bed.s);
      palette.layers.forEach(layer => keys.add(layer.s));
    }
    return [...keys];
  }
  function loadSamples() {
    if (!context) return Promise.resolve();
    return Promise.allSettled(neededSamples().map(key => {
      if (buffers[key]) return buffers[key];
      if (!loading[key]) {
        loading[key] = fetch(`assets/audio/lemuria/${SAMPLES[key].file}`)
          .then(response => { if (!response.ok) throw new Error('Recording unavailable'); return response.arrayBuffer(); })
          .then(data => context.decodeAudioData(data))
          .then(buffer => { buffers[key] = buffer; return buffer; })
          .catch(error => { delete loading[key]; throw error; });
      }
      return loading[key];
    }));
  }
  function recorded(key, start, { level, destination, len, rate = sampleRate(key), pan = 0, fadeIn = 1.2, fadeOut = 2.5, tuned = Boolean(SAMPLES[key].a) }) {
    const buffer = buffers[key];
    if (!buffer) return 0;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    const playable = buffer.duration / rate;
    const length = Math.min(len || playable, playable);
    const offset = len ? Math.random() * Math.max(0, buffer.duration - length * rate) : 0;
    const envelope = context.createGain();
    const panner = context.createStereoPanner();
    panner.pan.value = pan;
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(level, start + Math.min(fadeIn, length / 3));
    envelope.gain.setValueAtTime(level, start + Math.max(length - fadeOut, length / 2));
    envelope.gain.linearRampToValueAtTime(0, start + length);
    // Handpan sits softly in the background: a gentle low-pass takes the edge off each strike.
    const soften = /^(handpan|akebono)$/.test(key) ? context.createBiquadFilter() : null;
    if (soften) { soften.type = 'lowpass'; soften.frequency.value = 1900; soften.Q.value = 0.5; source.connect(soften).connect(envelope); }
    else source.connect(envelope);
    envelope.connect(panner).connect(destination);
    if (tuned) tunedSources.add(source);
    transientVoices.add(source);
    fieldSources.add(source);
    source.onended = () => { transientVoices.delete(source); fieldSources.delete(source); tunedSources.delete(source); source.disconnect(); if (soften) soften.disconnect(); envelope.disconnect(); panner.disconnect(); };
    source.start(start, offset, length * rate);
    return length;
  }
  function retune() {
    if (!context) return;
    for (const source of tunedSources) {
      const key = Object.keys(SAMPLES).find(name => buffers[name] === source.buffer);
      if (key && SAMPLES[key].a) source.playbackRate.setTargetAtTime(sampleRate(key), context.currentTime, 0.4);
    }
  }
  function scheduleRecordings(now) {
    const bed = NATURE_RECORDINGS[scene()];
    if (bed && buffers[bed.s] && nextNatureBed < now + 1.2) {
      const start = Math.max(now + 0.08, nextNatureBed);
      const length = recorded(bed.s, start, { level: bed.level, destination: natureBuses[scene()], fadeIn: 3, fadeOut: 3 });
      nextNatureBed = start + length - 3;
    }
    if (MAGPIE_SCENES[scene()] && nextMagpie < now + 1.2) {
      const key = MAGPIES[Math.floor(Math.random() * MAGPIES.length)];
      if (buffers[key]) {
        const start = Math.max(now + 0.08, nextMagpie);
        recorded(key, start, { level: MAGPIE_SCENES[scene()], destination: natureBuses[scene()], len: between([12, 20]), pan: Math.random() * 0.8 - 0.4, fadeIn: 1.5, fadeOut: 3 });
        nextMagpie = start + between([80, 140]);
      }
    }
    if (!instrumentsOn()) return;
    const palette = MOODS[currentMood()];
    if (palette.bed && buffers[palette.bed.s] && nextBed < now + 1.2) {
      const start = Math.max(now + 0.08, nextBed);
      const length = recorded(palette.bed.s, start, { level: palette.bed.level, destination: recordingBus, fadeIn: 4, fadeOut: 4 });
      nextBed = start + length - 4;
    }
    palette.layers.forEach((layer, index) => {
      const id = `${currentMood()}:${index}`;
      if (!layerTimes.has(id)) layerTimes.set(id, now + layer.first);
      if (!buffers[layer.s] || layerTimes.get(id) > now + 1.2) return;
      const start = Math.max(now + 0.08, layerTimes.get(id));
      const pan = Math.random() * 0.7 - 0.35;
      if (layer.melody) {
        const rate = sampleRate(layer.s, melodyNote(layer.melody));
        recorded(layer.s, start, { level: layer.level, destination: recordingBus, rate, pan, fadeIn: 1.4, fadeOut: 2.2, tuned: false });
        // Now and then a second, answering note.
        if (Math.random() < 0.45) recorded(layer.s, start + 2.6, { level: layer.level * 0.8, destination: recordingBus, rate: sampleRate(layer.s, melodyNote(layer.melody)), pan: -pan, fadeIn: 1.4, fadeOut: 2.2, tuned: false });
      } else {
        recorded(layer.s, start, { level: layer.level, destination: recordingBus, len: layer.len ? between(layer.len) : 0, pan });
      }
      layerTimes.set(id, start + between(layer.every));
    });
  }

  function loadRecordings() {
    if (scene() !== 'forest') return Promise.resolve();
    if (recordingsPromise) return recordingsPromise;
    recordingsPromise = Promise.allSettled([
      ['tropical-birds-dubminister.mp3', buffer => { tropicalBirds = buffer; }],
      ['kookaburra-soundofsong.mp3', buffer => { kookaburra = buffer; }]
    ].map(async ([file, assign]) => {
      const response = await fetch(`assets/audio/lemuria/${file}`);
      if (!response.ok) throw new Error('Recording unavailable');
      assign(await context.decodeAudioData(await response.arrayBuffer()));
    }));
    return recordingsPromise;
  }

  function fieldRecording(buffer, start, level, overlap = 1) {
    const source = context.createBufferSource();
    source.buffer = buffer;
    const envelope = gain(0, natureBuses.forest);
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(level, start + overlap);
    envelope.gain.setValueAtTime(level, start + buffer.duration - overlap);
    envelope.gain.linearRampToValueAtTime(0, start + buffer.duration);
    source.connect(envelope);
    source.onended = () => { transientVoices.delete(source); fieldSources.delete(source); source.disconnect(); envelope.disconnect(); };
    transientVoices.add(source);
    fieldSources.add(source);
    source.start(start);
  }

  function update(message) {
    const playing = Boolean(wanted && context?.state === 'running');
    document.body.classList.toggle('harmonics-playing', playing);
    buttons.forEach(button => {
      button.setAttribute('aria-pressed', String(playing));
      button.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} Lemuria Harmonics`);
      const headerLabel = button.querySelector('[data-harmonics-header-label]');
      if (headerLabel) headerLabel.textContent = playing ? (instrumentsOn() && currentMood() !== 'handpan' && currentMood() !== 'flute' ? 'Pause Lemuria' : 'Pause sound') : 'Play Lemuria';
      const icon = button.querySelector('[data-harmonics-icon]');
      if (icon) icon.textContent = playing ? 'Ⅱ' : '▶';
      const label = button.querySelector('[data-harmonics-label]');
      if (label) label.textContent = playing ? 'Pause soundscape' : 'Play soundscape';
    });
    leaves.forEach(leaf => {
      const on = playing && matches(PRESETS[leaf.dataset.soundLeaf]);
      leaf.setAttribute('aria-pressed', String(on));
      leaf.toggleAttribute('aria-busy', false);
    });
    status.textContent = message || (playing
      ? `Playing · ${instrumentsOn() ? `${moodNames[currentMood()]} · ${root()} Hz · ` : ''}${sceneNames[scene()]}`
      : 'Sound paused · press Play whenever you like.');
    if (leafStatus && (playing || touched)) leafStatus.textContent = status.textContent;
  }
  function gain(value, destination) {
    const node = context.createGain();
    node.gain.value = value;
    node.connect(destination);
    return node;
  }
  function fade(node, value, seconds = 0.6) {
    node.gain.cancelScheduledValues(context.currentTime);
    node.gain.setTargetAtTime(value, context.currentTime, seconds);
  }

  // Original stereo filtered noise: sound-designed environments, not field
  // recordings. No audio downloads or third-party streams are required.
  function makeNoise() {
    const buffer = context.createBuffer(2, context.sampleRate * 12, context.sampleRate);
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const data = buffer.getChannelData(channel);
      let slow = 0;
      for (let i = 0; i < data.length; i++) {
        const white = Math.random() * 2 - 1;
        slow = 0.985 * slow + 0.015 * white;
        data[i] = white * 0.28 + slow * 2.2;
      }
    }
    return buffer;
  }
  function noiseLayer(destination, type, cutoff, level, rate, depth) {
    const source = context.createBufferSource();
    source.buffer = noiseBuffer;
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = cutoff;
    filter.Q.value = 0.45;
    const envelope = gain(level, destination);
    source.connect(filter).connect(envelope);
    source.start(0, Math.random() * noiseBuffer.duration);
    const swell = context.createOscillator();
    swell.frequency.value = rate;
    const amount = context.createGain();
    amount.gain.value = depth;
    swell.connect(amount).connect(envelope.gain);
    swell.start();
  }
  function applyMix() {
    if (!context) return;
    const natureLevel = Number(natureVolume?.value ?? 35) / 100;
    for (const [name, bus] of Object.entries(natureBuses)) fade(bus, scene() === name ? natureLevel * (name === 'rain' ? 0.22 : 1) : 0);
    fade(instrumentBus, instrumentsOn() ? 0.3 : 0, 0.3);
    fade(recordingBus, instrumentsOn() ? 0.12 : 0, 0.3);
  }
  function prepare() {
    if (context) return;
    context = new AudioEngine();
    master = context.createGain();
    master.gain.value = 0;
    // The field recordings are very quiet (about -40 LUFS), so lift the whole mix to a
    // normal listening level and let a limiter catch any sudden peak.
    const boost = context.createGain();
    boost.gain.value = 14;
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -9; limiter.knee.value = 6; limiter.ratio.value = 16;
    limiter.attack.value = 0.003; limiter.release.value = 0.25;
    master.connect(boost).connect(limiter).connect(context.destination);
    instrumentBus = gain(0, master);
    recordingBus = gain(0, master);
    noiseBuffer = makeNoise();
    for (const name of ['forest', 'dawn', 'stream', 'rain', 'ocean']) natureBuses[name] = gain(0, master);
    noiseLayer(natureBuses.rain, 'lowpass', 3200, 0.35, 0.04, 0.02);
    noiseLayer(natureBuses.rain, 'bandpass', 1200, 0.04, 0.07, 0.008);
    noiseLayer(natureBuses.ocean, 'lowpass', 1700, 0.43, 0.082, 0.34);
    noiseLayer(natureBuses.ocean, 'bandpass', 3100, 0.10, 0.083, 0.085);
    applyMix();
    context.addEventListener('statechange', () => {
      if (context.state === 'running' && wanted) {
        fade(master, Number(volume.value) / 100, 0.7);
        startScheduler();
      } else stopScheduler();
      update();
    });
  }
  function voice(hertz, start, duration, level, destination, pan = 0, endPitch = hertz) {
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    const panner = context.createStereoPanner();
    panner.pan.value = pan;
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(hertz, start);
    if (endPitch !== hertz) oscillator.frequency.exponentialRampToValueAtTime(endPitch, start + duration * 0.7);
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(level, start + Math.min(0.22, duration * 0.1));
    envelope.gain.exponentialRampToValueAtTime(0.00001, start + duration);
    oscillator.connect(envelope).connect(panner).connect(destination);
    transientVoices.add(oscillator);
    instrumentVoices.add(oscillator);
    oscillator.onended = () => {
      transientVoices.delete(oscillator);
      instrumentVoices.delete(oscillator);
      oscillator.disconnect(); envelope.disconnect(); panner.disconnect();
    };
    oscillator.start(start);
    oscillator.stop(start + duration + 0.1);
  }
  function schedule() {
    if (!wanted || context?.state !== 'running') return;
    const now = context.currentTime;
    const pureTones = currentMood() === 'pure';
    if (instrumentsOn() && nextBowl < now + 1.2) {
      const start = Math.max(now + 0.08, nextBowl);
      // Bowl-like strike with integer partials and individual decays. Under the
      // recorded instruments it is only a warm, rare fundamental + octave, so no
      // bright electronic overtones sit on top of the real handpan and chimes.
      if (pureTones) [1, 2, 3, 4].forEach((partial, i) => voice(root() * partial, start, 10 - i * 1.8, 0.065 / (i + 1) ** 2, instrumentBus, -0.12));
      else [1, 2].forEach((partial, i) => voice(root() * partial, start, 9 - i * 3, 0.03 / (i + 1) ** 2, instrumentBus, -0.12));
      nextBowl = start + (pureTones ? 24 + Math.random() * 14 : 70 + Math.random() * 30);
    }
    // Synthesized sine "chimes" only in Pure tones; the other soundscapes use real chimes.
    if (pureTones && instrumentsOn() && nextChime < now + 1.2) {
      const start = Math.max(now + 0.08, nextChime);
      const ratio = [1, 1.125, 1.25, 1.5, 5 / 3, 2][Math.floor(Math.random() * 6)];
      const pitch = root() / 2 * ratio;
      const pan = Math.random() * 0.6 - 0.3;
      voice(pitch, start, 3.8, 0.04, instrumentBus, pan);
      voice(pitch * 2, start, 2.2, 0.009, instrumentBus, pan);
      voice(pitch * 3, start, 1.2, 0.002, instrumentBus, pan);
      nextChime = start + 10 + Math.random() * 12;
    }
    if (scene() === 'forest' && tropicalBirds && nextForest < now + 1.2) {
      const start = Math.max(now + 0.08, nextForest);
      fieldRecording(tropicalBirds, start, 1.35, 3);
      nextForest = start + tropicalBirds.duration - 3;
    }
    scheduleRecordings(now);
    if (scene() === 'forest' && kookaburra && nextKookaburra < now + 1.2) {
      const start = Math.max(now + 8, nextKookaburra);
      fieldRecording(kookaburra, start, 0.16, 0.5);
      nextKookaburra = start + 75 + Math.random() * 75;
    }
  }
  function startScheduler() {
    if (scheduler) return;
    nextBowl = context.currentTime + 0.4;
    nextChime = context.currentTime + 3;
    nextForest = context.currentTime;
    nextKookaburra = context.currentTime + 25;
    nextBed = context.currentTime;
    nextNatureBed = context.currentTime;
    nextMagpie = context.currentTime + 14;
    layerTimes.clear();
    schedule();
    scheduler = setInterval(schedule, 600);
  }
  function stopScheduler() {
    clearInterval(scheduler);
    scheduler = null;
  }
  async function play(next) {
    if (next) { touched = true; closeSpotify(); }
    const currentRequest = ++requestId;
    wanted = next;
    save('eden-harmonics-enabled', next ? 'on' : 'off');
    clearTimeout(pauseTimer);
    if (!next) {
      stopScheduler();
      for (const source of fieldSources) {
        try { source.stop(context.currentTime + 0.35); } catch { /* Already ended. */ }
      }
      fieldSources.clear();
      if (context?.state === 'running') {
        fade(master, 0, 0.055);
        pauseTimer = setTimeout(() => {
          if (wanted) return;
          for (const oscillator of transientVoices) { try { oscillator.stop(); } catch { /* Already ended. */ } }
          context.suspend().catch(() => {});
        }, 450);
      }
      update();
      return;
    }
    try {
      prepare();
      update('Starting softly…');
      await context.resume();
      await Promise.all([loadRecordings(), loadSamples()]);
      if (currentRequest !== requestId || !wanted) return;
      applyMix();
      fade(master, Number(volume.value) / 100, 0.7);
      startScheduler();
      update(scene() === 'forest' && !tropicalBirds ? 'Bird recording unavailable · gentle instruments and tones are playing.' : undefined);
    } catch {
      wanted = false;
      stopScheduler();
      if (master) fade(master, 0, 0.055);
      if (context) context.suspend().catch(() => {});
      update('Sound could not start. Try Play again, or enjoy the Spotify playlist.');
    }
  }
  if (!AudioEngine) {
    [...buttons, ...leaves].forEach(button => { button.disabled = true; });
    for (const control of [volume, frequency, nature, natureVolume, instruments, mood]) if (control) control.disabled = true;
    status.textContent = 'Harmonics are unavailable in this browser. The Spotify playlist is still here for you.';
    return;
  }
  buttons.forEach(button => button.addEventListener('click', () => play(!(wanted && context?.state === 'running'))));
  leaves.forEach(leaf => leaf.addEventListener('click', () => {
    if (leaf.getAttribute('aria-pressed') === 'true') return play(false);
    const preset = PRESETS[leaf.dataset.soundLeaf];
    const set = (control, property, value) => {
      if (!control || value === undefined || control[property] === value) return;
      control[property] = value;
      control.dispatchEvent(new Event('change'));
    };
    set(nature, 'value', preset.nature);
    set(mood, 'value', preset.mood);
    set(instruments, 'checked', preset.instruments);
    if (wanted && context?.state === 'running') return update();
    leaf.setAttribute('aria-busy', 'true');
    play(true);
  }));
  volume.addEventListener('input', () => {
    save('eden-harmonics-level', volume.value);
    if (context && wanted && context.state === 'running') fade(master, Number(volume.value) / 100, 0.15);
  });
  [[frequency, 'frequency'], [nature, 'nature'], [natureVolume, 'nature-volume'], [instruments, 'instruments'], [mood, 'mood']].forEach(([control, key]) => {
    if (!control) return;
    control.addEventListener(control.type === 'range' ? 'input' : 'change', () => {
      save(`eden-harmonics-${key}`, control.type === 'checkbox' ? (control.checked ? 'on' : 'off') : control.value);
      if (context && (control === frequency || control === instruments)) {
        if (control === frequency) {
          for (const voice of instrumentVoices) { try { voice.stop(context.currentTime + 0.03); } catch { /* Already ended. */ } }
          instrumentVoices.clear();
        }
        nextBowl = context.currentTime + 0.4;
        nextChime = context.currentTime + 3;
      }
      if (context && control === frequency) retune();
      if (context && (control === mood || control === nature || control === instruments)) {
        // Fade out the previous palette's recordings and begin the new one.
        if (control === mood) {
          for (const source of [...fieldSources]) {
            if (source.buffer === tropicalBirds || source.buffer === kookaburra) continue;
            if (Object.values(NATURE_RECORDINGS).some(bed => buffers[bed.s] === source.buffer)) continue;
            try { source.stop(context.currentTime + 0.6); } catch { /* Already ended. */ }
          }
          layerTimes.clear();
          nextBed = context.currentTime + 0.3;
        }
        if (control === nature) nextNatureBed = context.currentTime + 0.1;
        if (wanted) { loadSamples(); loadRecordings(); }
      }
      applyMix();
      if (wanted) update();
    });
  });
  document.querySelectorAll('a.hero-soundtrack, a[href*="open.spotify.com"], a[data-lemuria-external]').forEach(link => link.addEventListener('click', () => play(false)));
  window.addEventListener('pagehide', () => { wanted = false; stopScheduler(); if (context?.state === 'running') context.suspend().catch(() => {}); });
  window.addEventListener('pageshow', event => { if (event.persisted) update('Welcome back · press Play to continue the soundscape.'); });
  // Remember the mix, never permission to autoplay on a later visit.
  update('Play to begin · sound is always your choice.');
})();
