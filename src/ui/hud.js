/**
 * Top HUD Controller
 * Manages Stage Title, Goal & Concept Card, Audio Toggle, and Dictionary.
 */

import { audio } from '../audio/lofi.js';

export class HudController {
  constructor() {
    this.shiftBadge = document.getElementById('shift-title-badge');
    this.hudGoalText = document.getElementById('hud-goal-text');
    this.hudConceptText = document.getElementById('hud-concept-text');
    this.hudActionText = document.getElementById('hud-action-text');

    this.btnAudio = document.getElementById('btn-audio');
    this.audioIcon = document.getElementById('audio-icon');
    this.audioText = document.getElementById('audio-text');
    this.btnDictionary = document.getElementById('btn-dictionary');
  }

  init(callbacks = {}) {
    if (this.btnAudio) {
      this.btnAudio.addEventListener('click', () => {
        audio.toggleMute();
      });
    }

    audio.onMuteChange((isMuted) => {
      this.syncAudioUI(isMuted);
    });
    this.syncAudioUI(audio.isMuted);

    if (this.btnDictionary) {
      this.btnDictionary.addEventListener('click', () => {
        if (callbacks.onOpenDictionary) {
          callbacks.onOpenDictionary();
        }
      });
    }
  }

  syncAudioUI(isMuted) {
    const isAudible = !isMuted;
    if (this.audioIcon) this.audioIcon.textContent = isAudible ? '🔊' : '🔇';
    if (this.audioText) this.audioText.textContent = isAudible ? 'צליל' : 'מושתק';
    if (this.btnAudio) this.btnAudio.style.opacity = isAudible ? '1.0' : '0.6';
  }

  setShiftTitle(title) {
    if (this.shiftBadge) {
      this.shiftBadge.textContent = title;
    }
  }

  setStageDetails(stageInfo, actionText) {
    if (this.hudGoalText) this.hudGoalText.textContent = stageInfo.goal;
    if (this.hudConceptText) this.hudConceptText.textContent = stageInfo.concept;
    if (this.hudActionText) this.hudActionText.textContent = actionText || stageInfo.action;
  }

  setActionText(actionText) {
    if (this.hudActionText) this.hudActionText.textContent = actionText;
  }
}

export const hud = new HudController();
