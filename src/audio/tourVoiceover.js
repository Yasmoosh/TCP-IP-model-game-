/**
 * Felix Guided Tour Voiceover Controller
 * Manages the single continuous WAV recording via HTMLAudioElement using precise station timestamps.
 * Supports forward/backward station seeking, segment end-boundary clamping, local muting without
 * resetting playback position, and autoplay-blocked recovery notices.
 */

export const TOUR_VOICEOVER_SRC = './assets/audio/felix-tour-voiceover.wav';

export class TourVoiceoverController {
  constructor(audioElement = null) {
    this.src = TOUR_VOICEOVER_SRC;
    this.audio = audioElement || (typeof Audio !== 'undefined' ? new Audio() : null);

    this.isActive = false;
    this.isMuted = false;
    this.globalMuted = false;

    this.currentStationIndex = 0;
    this.currentStartTime = 0;
    this.currentEndTime = null;
    this.isSegmentFinished = false;
    this.isAutoplayBlocked = false;
    this.hasLoadError = false;

    this.playRequestId = 0;
    this._boundaryTimer = null;
    this._pendingMetaHandler = null;
    this._statusListener = null;

    if (this.audio) {
      this.audio.preload = 'auto';
      this.audio.addEventListener('ended', () => this._handleAudioEnded());
      this.audio.addEventListener('error', () => {
        this.hasLoadError = true;
        this._emitStatus();
      });
    }
  }

  setStatusListener(fn) {
    this._statusListener = typeof fn === 'function' ? fn : null;
  }

  preload() {
    if (!this.audio) return;
    if (!this.audio.src) {
      this.audio.src = this.src;
    }
    if (this.audio.readyState === 0 && typeof this.audio.load === 'function') {
      try {
        this.audio.load();
      } catch (e) {
        // Ignore in non-DOM test environments
      }
    }
  }

  setGlobalMuted(_muted) {
    // Kept as a no-op for backward API compatibility; tour voiceover mute is strictly independent of game SFX/music mute.
    this._applyMuteState();
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    this._applyMuteState();
    this._emitStatus();
    return this.isMuted;
  }

  setMuted(muted) {
    this.isMuted = Boolean(muted);
    this._applyMuteState();
    this._emitStatus();
  }

  getEffectiveMuted() {
    return Boolean(this.isMuted);
  }

  _applyMuteState() {
    if (this.audio) {
      this.audio.muted = this.getEffectiveMuted();
    }
  }

  startTour(stepConfig, stationIndex = 0) {
    this.isActive = true;
    this.isAutoplayBlocked = false;
    this.preload();
    this.playStation(stationIndex, stepConfig);
  }

  playStation(stationIndex, stepConfig) {
    if (!stepConfig) return;

    const reqId = ++this.playRequestId;
    this._clearTimersAndPendingMeta();

    this.currentStationIndex = stationIndex;
    this.currentStartTime = typeof stepConfig.audioStart === 'number' ? stepConfig.audioStart : 0;
    this.currentEndTime = typeof stepConfig.audioEnd === 'number' ? stepConfig.audioEnd : null;
    this.isSegmentFinished = false;
    this.isAutoplayBlocked = false;

    if (!this.audio) {
      this._emitStatus();
      return;
    }

    if (!this.audio.src) {
      this.audio.src = this.src;
    }

    try {
      this.audio.pause();
    } catch (e) {
      // Ignore pause errors before load
    }

    this._applyMuteState();

    const seekAndPlay = () => {
      if (reqId !== this.playRequestId || !this.isActive) return;

      try {
        this.audio.currentTime = this.currentStartTime;
      } catch (e) {
        // Ignore if seek not yet available; metadata handler covers unready states
      }

      this._startBoundaryMonitor(reqId);

      let playResult;
      try {
        playResult = this.audio.play();
      } catch (err) {
        this._handlePlayError(reqId, err);
        return;
      }

      if (playResult && typeof playResult.then === 'function') {
        playResult.then(
          () => {
            if (reqId !== this.playRequestId || !this.isActive) return;
            this.isAutoplayBlocked = false;
            this._emitStatus();
          },
          (err) => {
            this._handlePlayError(reqId, err);
          }
        );
      } else {
        this._emitStatus();
      }
    };

    if (this.audio.readyState >= 1) {
      seekAndPlay();
    } else {
      this._pendingMetaHandler = () => {
        this._pendingMetaHandler = null;
        seekAndPlay();
      };
      this.audio.addEventListener('loadedmetadata', this._pendingMetaHandler, { once: true });
      if (typeof this.audio.load === 'function') {
        try {
          this.audio.load();
        } catch (e) {
          // Ignore
        }
      }
    }

    this._emitStatus();
  }

  retryCurrentPlayback() {
    if (!this.isActive || !this.audio) return;
    const reqId = ++this.playRequestId;
    this.isAutoplayBlocked = false;
    this._applyMuteState();
    this._startBoundaryMonitor(reqId);
    try {
      const p = this.audio.play();
      if (p && typeof p.then === 'function') {
        p.then(
          () => {
            if (reqId !== this.playRequestId) return;
            this.isAutoplayBlocked = false;
            this._emitStatus();
          },
          (err) => this._handlePlayError(reqId, err)
        );
      }
    } catch (err) {
      this._handlePlayError(reqId, err);
    }
    this._emitStatus();
  }

  checkBoundary() {
    if (!this.isActive || !this.audio || this.isSegmentFinished) return false;
    if (this.currentEndTime !== null && this.audio.currentTime >= this.currentEndTime) {
      this.isSegmentFinished = true;
      this._clearBoundaryTimer();
      try {
        this.audio.pause();
      } catch (e) {
        // Ignore
      }
      this._emitStatus();
      return true;
    }
    return false;
  }

  stop() {
    this.playRequestId++;
    this.isActive = false;
    this.isSegmentFinished = false;
    this.isAutoplayBlocked = false;
    this._clearTimersAndPendingMeta();

    if (this.audio) {
      try {
        this.audio.pause();
        if (this.audio.readyState >= 1) {
          this.audio.currentTime = 0;
        }
      } catch (e) {
        // Ignore
      }
    }
    this._emitStatus();
  }

  _startBoundaryMonitor(reqId) {
    this._clearBoundaryTimer();
    this._boundaryTimer = setInterval(() => {
      if (reqId !== this.playRequestId || !this.isActive) {
        this._clearBoundaryTimer();
        return;
      }
      this.checkBoundary();
    }, 40);
  }

  _clearBoundaryTimer() {
    if (this._boundaryTimer !== null) {
      clearInterval(this._boundaryTimer);
      this._boundaryTimer = null;
    }
  }

  _clearTimersAndPendingMeta() {
    this._clearBoundaryTimer();
    if (this.audio && this._pendingMetaHandler) {
      this.audio.removeEventListener('loadedmetadata', this._pendingMetaHandler);
      this._pendingMetaHandler = null;
    }
  }

  _handleAudioEnded() {
    if (!this.isActive) return;
    this.isSegmentFinished = true;
    this._clearBoundaryTimer();
    this._emitStatus();
  }

  _handlePlayError(reqId, err) {
    if (reqId !== this.playRequestId || !this.isActive) return;
    // Ignore AbortError caused by rapid station switching pausing a pending play()
    if (err && err.name === 'AbortError') return;
    this.isAutoplayBlocked = true;
    this._clearBoundaryTimer();
    this._emitStatus();
  }

  _emitStatus() {
    if (this._statusListener) {
      this._statusListener({
        isActive: this.isActive,
        isMuted: this.isMuted,
        effectiveMuted: this.getEffectiveMuted(),
        isAutoplayBlocked: this.isAutoplayBlocked,
        hasLoadError: this.hasLoadError,
        isSegmentFinished: this.isSegmentFinished,
        stationIndex: this.currentStationIndex
      });
    }
  }
}

export const tourVoiceover = new TourVoiceoverController();
if (typeof window !== 'undefined') {
  window.__chefTourVoiceover = tourVoiceover;
}
