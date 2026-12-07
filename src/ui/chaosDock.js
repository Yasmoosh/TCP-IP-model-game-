/**
 * Bottom Chaos Dock Controller
 * Handles user triggering the 5 network fault tools.
 */

import { FaultType } from '../types/index.js';
import { audio } from '../audio/lofi.js';

export class ChaosDockController {
  constructor() {
    this.buttons = document.querySelectorAll('.btn-chaos');
  }

  init(onFaultTriggered) {
    this.buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const faultType = btn.getAttribute('data-fault');
        audio.playSmokePoof();
        if (onFaultTriggered) {
          onFaultTriggered(faultType);
        }
      });
    });
  }
}

export const chaosDock = new ChaosDockController();
