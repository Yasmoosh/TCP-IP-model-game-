/**
 * Animal Crossing Style Dialogue & Speech Bubble System
 * Features:
 * - FIFO Dialogue Queue (Sequential speaking, no trampled dialogues)
 * - Space-only progression (No auto-dismiss timer)
 * - Safe string guards (Prevents game loop crashes on undefined/null strings)
 * - Screen boundary clamping & RTL text wrapping
 */

import { audio } from '../audio/lofi.js';

export class DialogManager {
  constructor() {
    this.activeBubble = null;
    this.queue = [];
  }

  show(speaker, text, x, y, durationOrCharType = 'default', charTypeOrCb = null, onDismiss = null) {
    // Flexible argument parsing
    let charType = 'default';
    let cb = null;

    if (typeof durationOrCharType === 'string' && isNaN(Number(durationOrCharType))) {
      charType = durationOrCharType;
      cb = typeof charTypeOrCb === 'function' ? charTypeOrCb : onDismiss;
    } else {
      if (typeof charTypeOrCb === 'string') {
        charType = charTypeOrCb;
      }
      cb = typeof onDismiss === 'function' ? onDismiss : (typeof charTypeOrCb === 'function' ? charTypeOrCb : null);
    }

    // Safety guard: prevent undefined or null strings from crashing game loop
    let safeText = '...';
    if (typeof text === 'string' && text.trim().length > 0) {
      safeText = text;
    } else if (text !== undefined && text !== null) {
      safeText = String(text);
    } else {
      console.warn(`[DialogManager] Received undefined or empty text for speaker "${speaker}". Used fallback.`);
    }

    const item = {
      speaker: speaker || 'מסעדה',
      fullText: safeText,
      currentText: '',
      charIndex: 0,
      x: typeof x === 'number' && !isNaN(x) ? x : 480,
      y: typeof y === 'number' && !isNaN(y) ? y : 260,
      charType: charType || 'default',
      charTimer: 0.02,
      onDismiss: cb
    };

    if (this.activeBubble !== null) {
      this.queue.push(item);
    } else {
      this.startBubble(item);
    }
  }

  startBubble(item) {
    audio.playAnimalChatter(item.charType);
    this.activeBubble = item;
  }

  hasActiveBubble() {
    return this.activeBubble !== null;
  }

  clear() {
    this.activeBubble = null;
    this.queue = [];
  }

  dismiss() {
    if (!this.activeBubble) return false;

    // If typewriter is still typing, finish typing immediately on first Space
    if (this.activeBubble.charIndex < this.activeBubble.fullText.length) {
      this.activeBubble.charIndex = this.activeBubble.fullText.length;
      this.activeBubble.currentText = this.activeBubble.fullText;
      audio.playTicketSnap();
      return true;
    }

    // Space pressed on fully displayed text -> advance to next bubble or dismiss
    const finished = this.activeBubble;
    this.activeBubble = null;
    audio.playTicketSnap();

    if (finished.onDismiss && typeof finished.onDismiss === 'function') {
      try {
        finished.onDismiss();
      } catch (err) {
        console.error('[DialogManager] Error in dialogue onDismiss callback:', err);
      }
    }

    if (this.queue.length > 0) {
      const next = this.queue.shift();
      this.startBubble(next);
    }

    return true;
  }

  update(dt) {
    if (!this.activeBubble) return;

    const b = this.activeBubble;

    // Typewriter effect only (NO auto-dismiss countdown timer!)
    if (b.charIndex < b.fullText.length) {
      b.charTimer -= dt;
      if (b.charTimer <= 0) {
        b.charTimer = 0.02;
        b.charIndex++;
        b.currentText = b.fullText.substring(0, b.charIndex);
      }
    }
  }

  // Helper to split text into readable RTL lines
  getWrappedLines(text, maxChars = 28) {
    if (!text) return [];
    const words = text.split(' ');
    const lines = [];
    let currentLine = '';

    for (const word of words) {
      if ((currentLine + (currentLine ? ' ' : '') + word).length <= maxChars) {
        currentLine += (currentLine ? ' ' : '') + word;
      } else {
        if (currentLine) lines.push(currentLine);
        currentLine = word;
      }
    }
    if (currentLine) lines.push(currentLine);
    return lines;
  }

  draw(ctx, canvasWidth = 960, canvasHeight = 520) {
    if (!this.activeBubble) return;

    const b = this.activeBubble;
    const bubbleTargetX = b.x;
    const bubbleTargetY = b.y - 45;

    ctx.save();
    ctx.font = 'bold 10.5px Rubik, sans-serif';

    const lines = this.getWrappedLines(b.currentText, 32);

    // Calculate dynamic width based on actual lines
    let maxLineWidth = 140;
    for (const line of lines) {
      const w = ctx.measureText(line).width;
      if (w > maxLineWidth) maxLineWidth = w;
    }
    const boxW = Math.min(320, Math.max(160, maxLineWidth + 34));
    const boxH = Math.max(54, lines.length * 16 + 26);

    // Screen boundary clamping
    let boxX = Math.round(bubbleTargetX - boxW / 2);
    boxX = Math.max(16, Math.min(canvasWidth - boxW - 16, boxX));

    let isPointingDown = true;
    let boxY = Math.round(bubbleTargetY - boxH - 10);
    if (boxY < 14) {
      // If clipped above top of canvas, flip bubble below character
      boxY = Math.round(b.y + 25);
      isPointingDown = false;
    }

    // Pointer clamped between bubble boundaries
    const pointerX = Math.max(boxX + 16, Math.min(boxX + boxW - 16, bubbleTargetX));

    // Outer speech bubble shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(boxX + 2, boxY + 2, boxW, boxH);

    // Speech bubble background (warm retro cream card)
    ctx.fillStyle = '#fffdf7';
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    // Golden inner border
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 1;
    ctx.strokeRect(boxX + 2, boxY + 2, boxW - 4, boxH - 4);

    // Bubble pointer triangle
    ctx.fillStyle = '#fffdf7';
    ctx.beginPath();
    if (isPointingDown) {
      ctx.moveTo(pointerX - 7, boxY + boxH);
      ctx.lineTo(pointerX + 7, boxY + boxH);
      ctx.lineTo(pointerX, boxY + boxH + 8);
    } else {
      ctx.moveTo(pointerX - 7, boxY);
      ctx.lineTo(pointerX + 7, boxY);
      ctx.lineTo(pointerX, boxY - 8);
    }
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (isPointingDown) {
      ctx.moveTo(pointerX - 7, boxY + boxH);
      ctx.lineTo(pointerX, boxY + boxH + 8);
      ctx.lineTo(pointerX + 7, boxY + boxH);
    } else {
      ctx.moveTo(pointerX - 7, boxY);
      ctx.lineTo(pointerX, boxY - 8);
      ctx.lineTo(pointerX + 7, boxY);
    }
    ctx.stroke();

    // Speaker Name Tag Header Badge
    let displaySpeaker = b.speaker;
    if (typeof window !== 'undefined' && window.__chefDisplayMode && window.__chefDisplayMode.getSpeakerName) {
      displaySpeaker = window.__chefDisplayMode.getSpeakerName(b.speaker);
    }

    ctx.font = 'bold 8.5px Rubik, sans-serif';
    const speakerWidth = Math.max(70, ctx.measureText(displaySpeaker).width + 16);
    const badgeX = boxX + 6;
    const badgeY = boxY - 10;

    ctx.fillStyle = '#0f232d';
    ctx.fillRect(badgeX, badgeY, speakerWidth, 14);
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 1;
    ctx.strokeRect(badgeX, badgeY, speakerWidth, 14);

    ctx.fillStyle = '#ffd700';
    ctx.textAlign = 'center';
    ctx.fillText(displaySpeaker, badgeX + speakerWidth / 2, badgeY + 10);

    // Dialogue Lines (RTL alignment)
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 10px Rubik, sans-serif';
    ctx.textAlign = 'right';
    ctx.direction = 'rtl';

    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], boxX + boxW - 10, boxY + 18 + i * 16);
    }

    // Dismiss hint in bottom corner
    const isTyping = b.charIndex < b.fullText.length;
    ctx.fillStyle = isTyping ? '#94a3b8' : '#b45309';
    ctx.font = 'bold 7.5px Rubik, sans-serif';
    ctx.textAlign = 'left';
    ctx.direction = 'ltr';
    ctx.fillText(isTyping ? '⏎ רווח לסיום הקלדה' : '⏎ לחצו רווח להמשך', boxX + 8, boxY + boxH - 5);

    ctx.restore();
  }
}

export const dialogs = new DialogManager();
