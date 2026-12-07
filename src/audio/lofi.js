/**
 * Procedural Web Audio Engine: Lofi Chords, 16-Bit SFX & Animal Crossing Style Character Chatter
 */

class LofiAudioEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
    this.isPlayingMusic = false;
    this.isPausedForTour = false;
    this.currentChordIndex = 0;
    this.musicTimer = null;
    this.activeMusicGain = null;
    this.muteListeners = [];

    // Dm9 -> G13 -> Cmaj9 -> Am9
    this.chords = [
      [146.83, 220.00, 261.63, 329.63, 392.00],
      [98.00, 196.00, 246.94, 329.63, 349.23],
      [130.81, 196.00, 246.94, 293.66, 392.00],
      [110.00, 164.81, 220.00, 261.63, 329.63]
    ];
  }

  init() {
    if (!this.ctx) {
      const host = typeof window !== 'undefined' ? window : globalThis;
      const AudioContextClass = host && (host.AudioContext || host.webkitAudioContext);
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  startMusic() {
    this.init();
    if (!this.ctx || this.isPlayingMusic || this.isMuted || this.isPausedForTour) return;
    this.isPlayingMusic = true;
    this.playNextChord();
  }

  stopMusic() {
    this.isPlayingMusic = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.activeMusicGain && this.ctx) {
      try {
        const now = this.ctx.currentTime;
        this.activeMusicGain.gain.cancelScheduledValues(now);
        this.activeMusicGain.gain.setValueAtTime(0.0001, now);
      } catch (e) {
        // Ignore WebAudio state errors
      }
      this.activeMusicGain = null;
    }
  }

  pauseForTour() {
    this.isPausedForTour = true;
    this.stopMusic();
  }

  resumeAfterTour() {
    this.isPausedForTour = false;
    if (!this.isMuted) {
      this.startMusic();
    }
  }

  onMuteChange(listener) {
    if (typeof listener !== 'function') return () => {};
    this.muteListeners.push(listener);
    return () => {
      this.muteListeners = this.muteListeners.filter(l => l !== listener);
    };
  }

  notifyMuteChange() {
    for (const listener of this.muteListeners) {
      try {
        listener(this.isMuted);
      } catch (e) {
        console.error('Error in audio mute listener:', e);
      }
    }
  }

  setMuted(muted) {
    const nextMuted = Boolean(muted);
    if (this.isMuted === nextMuted) return !this.isMuted;
    this.isMuted = nextMuted;
    if (this.isMuted) {
      this.stopMusic();
    } else if (!this.isPausedForTour) {
      this.startMusic();
    }
    this.notifyMuteChange();
    return !this.isMuted;
  }

  toggleMute() {
    return this.setMuted(!this.isMuted);
  }

  playNextChord() {
    if (!this.isPlayingMusic || !this.ctx || this.isMuted) return;

    const chord = this.chords[this.currentChordIndex];
    this.currentChordIndex = (this.currentChordIndex + 1) % this.chords.length;

    const now = this.ctx.currentTime;
    const duration = 2.8;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(650, now);
    filter.Q.setValueAtTime(1.5, now);

    const masterGain = this.ctx.createGain();
    this.activeMusicGain = masterGain;
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.linearRampToValueAtTime(0.07, now + 0.3);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    filter.connect(masterGain);
    masterGain.connect(this.ctx.destination);

    chord.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + (idx * 0.04));

      const noteGain = this.ctx.createGain();
      noteGain.gain.setValueAtTime(0.16, now + (idx * 0.04));
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + duration - 0.2);

      osc.connect(noteGain);
      noteGain.connect(filter);

      osc.start(now + (idx * 0.04));
      osc.stop(now + duration);
    });

    const delayMs = (duration * 0.95) * 1000;
    this.musicTimer = setTimeout(() => {
      this.playNextChord();
    }, delayMs);
  }

  /**
   * Animal Crossing style character voice chatter
   * Plays a series of tiny cute melodic beeps
   */
  playAnimalChatter(characterType = 'default') {
    if (!this.ctx || this.isMuted) return;
    this.init();

    let baseFreq = 420;
    let waveType = 'triangle';

    if (characterType === 'felix') {
      baseFreq = 620; // High cat meow-blips
      waveType = 'sine';
    } else if (characterType === 'bruno') {
      baseFreq = 180; // Deep bear grunt-blips
      waveType = 'triangle';
    } else if (characterType === 'saboteur') {
      baseFreq = 220; // Low rasp
      waveType = 'sawtooth';
    } else if (characterType === 'maya') {
      baseFreq = 540; // Cute girl voice
      waveType = 'sine';
    }

    const now = this.ctx.currentTime;
    const beeps = 3;

    for (let i = 0; i < beeps; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      const randOffset = (Math.random() - 0.5) * 120;
      const freq = Math.max(100, baseFreq + randOffset);

      osc.type = waveType;
      osc.frequency.setValueAtTime(freq, now + i * 0.08);

      gain.gain.setValueAtTime(0.08, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.06);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.06);
    }
  }

  playAckBell() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    [1318.5, 2637.0].forEach((freq) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.8);
    });
  }

  playTicketSnap() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.08);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  playRouterHop() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now + idx * 0.05);
      gain.gain.setValueAtTime(0.07, now + idx * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.12);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + idx * 0.05);
      osc.stop(now + idx * 0.05 + 0.12);
    });
  }

  playSmokePoof() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.35);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.35);
  }

  playSplat() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.linearRampToValueAtTime(140, now + 0.15);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playBuzzer() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(130, now);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  playFanfare() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const notes = [
      { f: 523.25, t: 0.00 },
      { f: 659.25, t: 0.12 },
      { f: 783.99, t: 0.24 },
      { f: 1046.50, t: 0.38 }
    ];
    notes.forEach((n) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      const dur = n.t >= 0.38 ? 0.6 : 0.18;
      gain.gain.setValueAtTime(0.16, now + n.t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + dur);
    });
  }
}

export const audio = new LofiAudioEngine();
