// The sound. Nothing is recorded: the sea is filtered noise, and the tune is a few soft notes.
// There is one tune in the whole game. It comes in pieces, and you only hear all of it when the lamp is lit.

const Sound = (() => {
  let beat, puff, ac, master, sea, seaTone, wind, windTone, room, timer, on = true, place = 'title', bright = 0.5, step = 0;
  // D major, no fourth: [note, beats]
  const N = { D3: 146.83, A3: 220, B3: 246.94, D4: 293.66, E4: 329.63, Fs4: 369.99, A4: 440, B4: 493.88, D5: 587.33, E5: 659.25, Fs5: 739.99 };
  const TUNE = [['A3', 1], ['D4', 1], ['E4', 1], ['Fs4', 3], ['E4', 1], ['D4', 2], ['A4', 1], ['Fs4', 1], ['E4', 1], ['D4', 3], ['B3', 1], ['A3', 2], ['A3', 1], ['D4', 1], ['Fs4', 1], ['A4', 3], ['B4', 1], ['A4', 2], ['Fs4', 1], ['E4', 1], ['Fs4', 1], ['D4', 5]];
  const PHRASES = [[0, 6], [6, 12], [12, 18], [18, 22]];

  function noise(sec) { const b = ac.createBuffer(1, ac.sampleRate * sec, ac.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { v = (v + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = v * 3.4; } const f = Math.floor(ac.sampleRate * 0.5); for (let i = 0; i < f; i++) { const k = i / f; d[i] = d[i] * k + d[d.length - f + i] * (1 - k); } const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = sec - 0.5; return s; }
  const crackle = () => { if (!puff) { puff = ac.createBuffer(1, ac.sampleRate * 1.4, ac.sampleRate); const d = puff.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return puff; };
  function build() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    ac = new AC(); master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
    room = ac.createDelay(1); room.delayTime.value = 0.31; const fb = ac.createGain(), wet = ac.createGain(), lp = ac.createBiquadFilter(); fb.gain.value = 0.42; wet.gain.value = 0.34; lp.type = 'lowpass'; lp.frequency.value = 1700; room.connect(lp); lp.connect(fb); fb.connect(room); lp.connect(wet); wet.connect(master);
    const layer = (type, freq, rate, depth) => { const s = noise(7), f = ac.createBiquadFilter(), v = ac.createGain(), o = ac.createOscillator(), d = ac.createGain(); f.type = type; f.frequency.value = freq; v.gain.value = 0; o.frequency.value = rate; d.gain.value = depth; o.connect(d); d.connect(f.frequency); s.connect(f); f.connect(v); v.connect(master); s.start(); o.start(); return [v, f]; };
    [sea, seaTone] = layer('lowpass', 420, 0.11, 190); [wind, windTone] = layer('bandpass', 700, 0.17, 320); return true;
  }
  const glide = (p, v, s = 2) => { p.cancelScheduledValues(ac.currentTime); p.setTargetAtTime(v, ac.currentTime, s / 3); };
  function note(f, at, len, vol = 0.09, soft = 0.05) {
    [[1, 1, 'sine'], [2, 0.22, 'sine'], [3, 0.07, 'triangle']].forEach(([m, a, type]) => { const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.value = f * m; o.detune.value = (Math.random() - 0.5) * 5; v.gain.setValueAtTime(0, at); v.gain.linearRampToValueAtTime(vol * a, at + soft); v.gain.exponentialRampToValueAtTime(0.0004, at + len + 1.1); o.connect(v); v.connect(master); v.connect(room); o.start(at); o.stop(at + len + 1.2); });
  }
  function phrase() {
    clearTimeout(timer); if (!on || !ac || document.hidden) { timer = setTimeout(phrase, 4000); return; }
    const beat = 0.62 + 0.16 * (1 - bright), up = bright > 0.6 ? 2 : 1, [a, b] = PHRASES[step++ % PHRASES.length]; let at = ac.currentTime + 0.1; note(N.D3 * (step % 2 ? 1 : 0.75), at, 4, 0.07, 0.6);
    TUNE.slice(a, b).forEach(([n, l]) => { note(N[n] * up, at, l * beat, 0.085 + Math.random() * 0.015); at += l * beat; }); timer = setTimeout(phrase, (at - ac.currentTime + 5 + Math.random() * 6) * 1000);
  }
  const PLACE = { title: [0.5, 420, 0.02], play: [0, 300, 0], street: [0.05, 260, 0.02], room: [0.16, 260, 0], shed: [0.14, 240, 0], flat: [0.05, 200, 0.01], hall: [0, 200, 0], station: [0.05, 260, 0.05], field: [0, 300, 0.07], fair: [0.14, 300, 0.02], port: [0.42, 480, 0.01], ship: [0.6, 380, 0.06], boat: [0.55, 420, 0.03], lamp: [0.26, 340, 0.05], point: [0.4, 420, 0.1], beach: [0.55, 460, 0.03], parish: [0.04, 220, 0], wheel: [0.16, 300, 0.09], gallopers: [0.14, 320, 0.04], quay: [0.46, 440, 0.03], portrait: [0.4, 400, 0.03] };
  function mood() { if (!ac) return; const [v, f, w] = PLACE[place.where] || PLACE.title, storm = place.weather === 'storm' ? 1 : place.weather === 'rain' ? 0.4 : 0; glide(sea.gain, v * 0.5 + storm * 0.14); glide(seaTone.frequency, f + storm * 260); glide(wind.gain, w * 0.7 + storm * 0.13); glide(windTone.frequency, 620 + storm * 500); }
  return {
    get on() { return on; },
    // Browsers only allow sound after a tap, so this is called from one
    start() { if (!on) return; if (!ac && !build()) return; ac.resume?.(); glide(master.gain, 0.8, 1.5); mood(); clearTimeout(timer); timer = setTimeout(phrase, 1200); },
    set(v) { on = v; if (v) this.start(); else if (ac) { glide(master.gain, 0, 0.4); clearTimeout(timer); clearInterval(beat); } },
    scene(where, weather, b) { place = { where, weather }; bright = b; mood(); },
    // Short noises for the bits you play. Each is a puff of noise, a note, or both.
    fx(name) {
      if (!on || !ac) return; const t = ac.currentTime, hiss = (len, vol, f0, f1, type = 'lowpass') => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = crackle(); s.playbackRate.value = 0.8 + Math.random() * 0.4; f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.0005, t + len); s.connect(f); f.connect(v); v.connect(master); s.start(t); s.stop(t + len); }, tone = (f0, f1, len, vol, type = 'sine', at = 0) => { const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t + at); o.frequency.exponentialRampToValueAtTime(f1, t + at + len); v.gain.setValueAtTime(0.0001, t + at); v.gain.linearRampToValueAtTime(vol, t + at + 0.012); v.gain.exponentialRampToValueAtTime(0.0005, t + at + len); o.connect(v); v.connect(master); o.start(t + at); o.stop(t + at + len + 0.02); };
      ({ thump() { tone(150, 46, 0.24, 0.5); hiss(0.16, 0.22, 900, 160); }, splash() { hiss(0.75, 0.42, 2600, 260); tone(110, 50, 0.3, 0.34); }, whoosh() { hiss(0.26, 0.1, 500, 2600, 'bandpass'); }, crash() { hiss(1.1, 0.5, 3200, 120); tone(90, 34, 0.7, 0.55); }, bump() { tone(230, 80, 0.16, 0.34, 'triangle'); hiss(0.1, 0.2, 5200, 1400); }, step() { hiss(0.05, 0.16, 1900, 700); }, plop() { tone(260, 720, 0.1, 0.24); }, ding() { note(N.A4 * 2, t, 0.5, 0.14, 0.01); }, tick() { tone(1200, 900, 0.04, 0.1, 'square'); }, knock() { tone(210, 120, 0.09, 0.45, 'triangle'); hiss(0.05, 0.2, 1600, 500); }, wail() { tone(520 + Math.random() * 90, 400, 0.3, 0.1, 'sawtooth'); }, gull() { [0, 0.16, 0.34].forEach((a, i) => tone(1250 - i * 90, 820, 0.14, 0.07, 'sawtooth', a)); }, baa() { tone(330, 270, 0.42, 0.14, 'sawtooth'); }, horn() { tone(196, 190, 0.7, 0.13, 'sawtooth'); }, win() { ['D4', 'Fs4', 'A4', 'D5'].forEach((n, i) => note(N[n], t + i * 0.1, i === 3 ? 0.9 : 0.12, 0.15, 0.01)); }, lose() { ['A3', 'Fs4', 'D4'].forEach((n, i) => note(N[n] / 2, t + i * 0.18, 0.3, 0.15, 0.02)); } })[name]?.();
    },
    // A drum under the exciting parts, getting quicker. 0 stops it.
    drums(rate) {
      clearInterval(beat); beat = null; if (!rate || !on || !ac) { if (ac && on && !rate) { clearTimeout(timer); timer = setTimeout(phrase, 2500); } return; } clearTimeout(timer); const from = ac.currentTime; let next = from + 0.1, n = 0; beat = setInterval(() => { if (!on || document.hidden) { next = ac.currentTime + 0.1; return; } while (next < ac.currentTime + 0.25) { const o = ac.createOscillator(), v = ac.createGain(), hard = n % 4 === 0; o.frequency.setValueAtTime(hard ? 118 : 88, next); o.frequency.exponentialRampToValueAtTime(42, next + 0.16); v.gain.setValueAtTime(hard ? 0.42 : 0.22, next); v.gain.exponentialRampToValueAtTime(0.0005, next + 0.2); o.connect(v); v.connect(master); o.start(next); o.stop(next + 0.22); if (n % 8 > 3 && n % 2 === 0) note(N[['D3', 'A3', 'B3', 'A3'][(n >> 1) % 4]], next, 0.14, 0.07, 0.01); n++; next += 0.5 / (rate * (1 + Math.min(0.5, (next - from) / 44))); } }, 80);
    },
    // The four notes the fairground organ has left
    pip(i, len = 0.5) { if (!on || !ac) return; const f = [N.A3, N.D4, N.E4, N.Fs4, N.A4, N.B4, N.D5, N.E5][i] * 2 || N.D5, t = ac.currentTime; note(f, t, len, 0.12, 0.012); note(f / 2, t, len, 0.05, 0.02); },
    hush() { clearTimeout(timer); },
    tap() { if (on && ac) note(N.A3 * 2, ac.currentTime, 0.12, 0.022, 0.01); },
    lit() { if (!on || !ac) return; clearTimeout(timer); let at = ac.currentTime + 0.2; [N.D3 / 2, N.D3, N.A3, N.Fs4].forEach((f, i) => note(f, at + i * 0.05, 7, 0.07, 0.8)); at += 0.6; TUNE.forEach(([n, l]) => { note(N[n] * 2, at, l * 0.52, 0.1); if (l > 2) note(N[n], at, l * 0.52, 0.06, 0.2); at += l * 0.52; }); timer = setTimeout(phrase, (at - ac.currentTime + 9) * 1000); },
  };
})();
