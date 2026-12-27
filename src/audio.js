(() => {
  'use strict';

  let ctx, output, recording, noise, jet;
  let muted = false, playing = false, paused = false, riding = false;
  let velocity = 0;

  function unlock() {
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    if (!ctx && AudioEngine) {
      try {
        ctx = new AudioEngine({latencyHint: 'interactive'});
        output = ctx.createGain();
        output.gain.value = muted ? 0 : 1;
        output.connect(ctx.destination);
        const silent = ctx.createBufferSource();
        silent.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
        silent.connect(output);
        silent.start();
      } catch {
        // Keep the rest of the game usable if Web Audio is unavailable.
        ctx = output = null;
      }
    }
    if (ctx && ctx.state !== 'running' && ctx.state !== 'closed') {
      ctx.resume().catch(() => {});
    }
  }

  function mute(value) {
    muted = !!value;
    if (output) output.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, .008);
    if (!muted) { unlock(); wind(velocity); }
  }

  function play() {
    stop();
    unlock();
    playing = true;
  }

  function pause() {
    if (!playing) return;
    paused = true;
    playing = false;
    fadeJet();
  }

  function resume() {
    if (!paused) return;
    paused = false;
    playing = true;
    unlock();
    if (riding) wind(velocity);
  }

  function stop() {
    velocity = 0;
    paused = playing = riding = false;
    fadeJet();
  }

  function stream() {
    if (!output || !ctx.createMediaStreamDestination) return null;
    if (!recording) {
      recording = ctx.createMediaStreamDestination();
      output.connect(recording);
    }
    return recording.stream;
  }

  function hiss() {
    if (!noise) {
      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const source = ctx.createBufferSource();
    source.buffer = noise;
    return source;
  }

  // A continuous rush of air tracks the slope only during an open position.
  function wind(value) {
    velocity = Math.max(-1, Math.min(1, Number(value) || 0));
    if (!riding || !playing || !ctx || !output || muted) return;
    const t = ctx.currentTime;
    if (!jet) {
      const air = hiss(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
      air.loop = true;
      filter.type = 'bandpass';
      filter.frequency.value = 720;
      filter.Q.value = 2;
      gain.gain.value = 0;
      air.connect(filter).connect(gain).connect(output);
      air.start();
      jet = { air, filter, gain, v: Infinity, at: -1 };
    }
    if (t - jet.at < .03 || Math.abs(velocity - jet.v) < .025) return;
    jet.at = t;
    jet.v = velocity;
    jet.filter.frequency.setTargetAtTime(760 * 2 ** (1.55 * velocity), t, .095);
    jet.gain.gain.setTargetAtTime(.105 + .155 * Math.abs(velocity), t, .085);
  }

  function fadeJet() {
    if (!jet) return;
    jet.gain.gain.setTargetAtTime(0, ctx.currentTime, .018);
    jet.air.stop(ctx.currentTime + .13);
    jet = null;
  }

  // Short, sample-clocked foley. No timers or delayed DOM actions.
  function sound(start, duration, type, hz, endHz, volume, formant, q = 1) {
    let source;
    if (type === 'noise') {
      source = hiss();
    } else {
      source = ctx.createOscillator();
      source.type = type;
      source.frequency.setValueAtTime(hz, start);
      source.frequency.exponentialRampToValueAtTime(endHz, start + duration);
    }
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0, start);
    amp.gain.linearRampToValueAtTime(volume, start + .004);
    amp.gain.exponentialRampToValueAtTime(.0001, start + duration);
    if (formant) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(formant, start);
      filter.frequency.exponentialRampToValueAtTime(formant * (endHz / hz), start + duration);
      filter.Q.value = q;
      source.connect(filter);
      filter.connect(amp);
    } else {
      source.connect(amp);
    }
    amp.connect(output);
    source.start(start);
    source.stop(start + duration + .005);
  }

  function fx(name, value = 0) {
    if (name === 'buy') {
      riding = true;
      wind(velocity);
    } else if (name === 'win' || name === 'lose' || name === 'combo' || name === 'sell') {
      riding = false;
      fadeJet();
    }
    if (muted || !ctx || !output) return;
    const now = ctx.currentTime;
    const step = 1.04 ** Math.min(10, Math.max(0, Number(value) || 0));
    function blip(delay, duration, from, to, gain, wave = 'sine') {
      sound(now + delay, duration, wave, from, to, gain);
    }
    function coin(delay, pitch, gain) {
      blip(delay, .18, pitch, pitch * .996, gain);
      blip(delay, .12, pitch * 1.51, pitch * 1.5, gain * .37);
      blip(delay, .066, pitch * 2.42, pitch * 2.4, gain * .18);
    }
    function quack(delay, pitch) {
      sound(now + delay, .052, 'sawtooth', 220 * pitch, 420 * pitch, .30, 1130 * pitch, 3);
      sound(now + delay + .024, .205, 'sawtooth', 397 * pitch, 196 * pitch, .46, 1530 * pitch, 3);
      sound(now + delay + .025, .19, 'square', 390 * pitch, 180 * pitch, .13, 820 * pitch, 2);
      sound(now + delay, .19, 'noise', 1, .68, .09, 2200, 2);
    }
    switch (name) {
      case 'tap':
        blip(0, .075, 760, 450, .16);
        break;
      case 'start':
        sound(now, .19, 'noise', 1, 4, .20, 850, 1.2);
        quack(.018, 1.24);
        coin(.14, 1400, .11);
        break;
      case 'buy':
        blip(0, .09, 255, 950, .22, 'triangle');
        blip(.016, .11, 660, 1240, .14);
        break;
      case 'sell':
        blip(0, .075, 590, 310, .14);
        break;
      case 'win':
        coin(0, 980 * step, .13);
        coin(.055, 1480 * step, .13);
        break;
      case 'lose':
        blip(0, .19, 410, 65, .24, 'triangle');
        quack(.023, .79);
        break;
      case 'quack':
        quack(0, 1);
        break;
      case 'rise':
        sound(now, .34, 'noise', 1, 5, .19, 610);
        blip(0, .27, 380, 1750, .16, 'triangle');
        break;
      case 'crash':
        blip(0, .39, 165, 32, .32);
        sound(now, .46, 'noise', 1, .12, .24, 2800, .6);
        quack(.065, .68);
        break;
      case 'tick':
        blip(0, .11, 1130, 990, .115, 'square');
        break;
      case 'combo':
        for (let i = 0; i < 4; i++) coin(.048 * i, (910 + 170 * i) * step, .078);
        quack(.13, 1.31);
        break;
      case 'end':
        coin(0, 736, .14);
        coin(.1, 736, .12);
        quack(.32, .93);
        break;
      case 'best':
        sound(now, .36, 'noise', 1, .54, .15, 3400);
        for (let i = 0; i < 8; i++) coin(.04 * i, 740 + 194 * i, .117);
        quack(.31, 1.08);
        quack(.5, 1.4);
        break;
    }
  }
  window.DuckSound = { unlock, mute, play, pause, resume, stop, stream, fx, wind };
})();
