/**
 * Chaos Fault Engine - "איש המגבעת האפל"
 * The Dark Top-Hat Saboteur physically steps out of the shadows, walks to the character,
 * performs the sabotage on-screen with dialogue & effects, and retreats into the shadows.
 */

import { FaultType, PacketState } from '../types/index.js';
import { dialogs } from '../renderer/dialogs.js';

export class FaultEngine {
  constructor() {
    this.name = 'איש המגבעת האפל';
    this.active = false;
    this.state = 'IDLE'; // 'IDLE', 'APPROACHING', 'WAITING_DISMISS', 'RETREATING'

    this.x = 450;
    this.y = 50;
    this.targetX = 450;
    this.targetY = 280;
    this.alpha = 0;

    this.currentFault = null;
    this.isCorridorBlocked = false;
    this.onRetreatDone = null;
  }

  reset() {
    this.active = false;
    this.state = 'IDLE';
    this.alpha = 0;
    this.isCorridorBlocked = false;
    this.currentFault = null;
    this.onRetreatDone = null;
  }

  triggerFault(type, packet, callbacks = {}, targetX = 450, targetY = 280) {
    this.currentFault = type;
    this.active = true;
    this.state = 'APPROACHING';
    this.alpha = 1.0;

    // Start outside the room in the shadows above
    this.x = targetX + 40;
    this.y = targetY - 110;
    this.targetX = targetX;
    this.targetY = targetY;

    this.onRetreatDone = callbacks.onRetreatDone || null;

    this.performFaultAction = () => {
      // 1. Perform the logical fault action immediately once
      if (type === FaultType.PACKET_LOSS) {
        if (callbacks.onLoss) callbacks.onLoss(packet);
      } else if (type === FaultType.BIT_CORRUPTION) {
        if (callbacks.onCorrupt) callbacks.onCorrupt(packet);
      } else if (type === FaultType.CONGESTION) {
        this.isCorridorBlocked = true;
        if (callbacks.onCongest) callbacks.onCongest(true);
      } else if (type === FaultType.DUPLICATE) {
        if (callbacks.onDuplicate) callbacks.onDuplicate(packet);
      } else if (type === FaultType.REORDER) {
        if (callbacks.onReorder) callbacks.onReorder(packet);
      }

      // 2. Determine saboteur line
      let text = 'מוחעחעחע!';
      if (type === FaultType.PACKET_LOSS) {
        text = 'מוחעחעחע! פתק ההזמנה הזה נעלם איתי אל הצללים! השף לעולם לא יקבל אותו!';
      } else if (type === FaultType.BIT_CORRUPTION) {
        text = 'קצת רוטב על פתק ההזמנה... מוחעחע!';
      } else if (type === FaultType.CONGESTION) {
        text = 'המסדרון הזה סגור לרגל שיבושים!';
      } else if (type === FaultType.DUPLICATE) {
        text = 'הנה פתק הזמנה כפול! נראה אם השף ישים לב!';
      } else if (type === FaultType.REORDER) {
        text = 'הפכתי את כל כיווני המדרגות! פתק 2/2 יגיע למטבח לפני פתק 1/2!';
      }

      // 3. Keep saboteur in place with alpha=1.0 until Space is pressed to dismiss dialogue
      this.state = 'WAITING_DISMISS';
      this.alpha = 1.0;

      dialogs.show('איש המגבעת האפל', text, this.x, this.y, null, 'saboteur', () => {
        // Dialogue dismissed by player pressing Space -> now retreat into the shadows!
        this.retreat(() => {
          if (callbacks.onAfterRetreat) {
            callbacks.onAfterRetreat();
          }
        });
      });
    };
  }

  retreat(callback) {
    this.state = 'RETREATING';
    if (callback) {
      this.onRetreatDone = callback;
    }
  }

  update(dt) {
    if (!this.active) return;

    if (this.state === 'APPROACHING') {
      // Walk down towards target
      const dx = this.targetX - this.x;
      const dy = this.targetY - this.y;
      const dist = Math.hypot(dx, dy);

      if (dist > 6) {
        this.x += (dx / dist) * 160 * dt;
        this.y += (dy / dist) * 160 * dt;
      } else {
        // Reached target -> Perform sabotage action!
        this.x = this.targetX;
        this.y = this.targetY;
        if (this.performFaultAction) {
          const action = this.performFaultAction;
          this.performFaultAction = null;
          action();
        }
      }
    } else if (this.state === 'WAITING_DISMISS') {
      // Remain fully visible and stationary at target position
      this.alpha = 1.0;
    } else if (this.state === 'RETREATING') {
      // Walk back into darkness and fade
      this.y -= 130 * dt;
      this.alpha = Math.max(0, this.alpha - dt * 1.2);

      if (this.alpha <= 0.05) {
        this.active = false;
        this.state = 'IDLE';
        this.alpha = 0;
        const cb = this.onRetreatDone;
        this.onRetreatDone = null;
        if (cb) cb();
      }
    }
  }
}

export const faults = new FaultEngine();
