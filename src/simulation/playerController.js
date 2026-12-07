/**
 * Player Keyboard Controller & Movement System
 * Handles Arrow keys and WASD for physical movement of characters in the restaurant.
 * Guides the player through waypoints and handles Hop-by-Hop router hand-offs.
 */

import { ActiveCharacter } from '../types/index.js';
import { dialogs } from '../renderer/dialogs.js';
import { displayMode } from './displayMode.js';

export const STAGE3_ROADBLOCK = {
  minX: 430,
  maxX: 525,
  minY: 215,
  maxY: 385
};

export const HOSTESS_STATION = {
  shira: { x: 278, y: 202 },
  desk: { x: 206, y: 148, w: 50, h: 32 }
};

export const CENTRAL_HALL_BALCONY = {
  leftStairs: { minX: 362, maxX: 428, minY: 152, maxY: 234 },
  deck: { minX: 428, maxX: 530, minY: 148, maxY: 204 },
  rightStairs: { minX: 530, maxX: 598, minY: 152, maxY: 234 },
  railingCollider: { id: 'balcony_railing', room: 'central_hall', kind: 'railing', minX: 432, maxX: 523, minY: 202, maxY: 214 },
  leftRailCollider: { id: 'stairs_left_rail', room: 'central_hall', kind: 'railing', minX: 355, maxX: 362, minY: 140, maxY: 232 },
  rightRailCollider: { id: 'stairs_right_rail', room: 'central_hall', kind: 'railing', minX: 598, maxX: 604, minY: 140, maxY: 232 },
  waypoints: {
    leftEntry: { x: 394, y: 242 },
    leftTop: { x: 394, y: 176 },
    rightTop: { x: 564, y: 176 },
    rightExit: { x: 564, y: 242 }
  }
};

export class PlayerController {
  constructor() {
    this.keys = {
      up: false,
      down: false,
      left: false,
      right: false
    };

    // Active controlled character
    this.activeCharacter = ActiveCharacter.DANNY;

    // Positions for each character
    this.positions = {
      [ActiveCharacter.DANNY]: { x: 148, y: 208, vx: 0, vy: 0, facing: 'down', carryingTray: false },
      [ActiveCharacter.NOA]: { x: 370, y: 290, vx: 0, vy: 0, facing: 'right', carryingTray: false },
      [ActiveCharacter.OMER]: { x: 658, y: 296, vx: 0, vy: 0, facing: 'right', carryingTray: false }
    };

    // Walkable boundaries per room
    this.bounds = {
      [ActiveCharacter.DANNY]: { minX: 60, maxX: 310, minY: 140, maxY: 385 },
      [ActiveCharacter.NOA]: { minX: 320, maxX: 605, minY: 140, maxY: 382 },
      [ActiveCharacter.OMER]: { minX: 615, maxX: 850, minY: 140, maxY: 382 }
    };

    // Character floor-contact Hitbox (relative to character's foot anchor x, y)
    this.hitbox = {
      halfW: 7,
      topOffset: 10,
      bottomOffset: 2
    };

    this.staticColliders = [];
    this.speed = 175; // Pixels per second
    this.activeWaypoint = null;
    this.isInputLocked = false;
  }

  setStaticColliders(colliders) {
    this.staticColliders = Array.isArray(colliders) ? colliders : [];
  }

  init() {
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
    window.addEventListener('keyup', (e) => this.handleKeyUp(e));
  }

  handleKeyDown(e) {
    if (e.key === 'Control' || e.code === 'ControlLeft' || e.code === 'ControlRight') {
      if (!e.repeat) {
        displayMode.toggle();
      }
      return;
    }

    if (this.isInputLocked || dialogs.hasActiveBubble() || (typeof window !== 'undefined' && window.__chefModals && window.__chefModals.hasOpenModal())) {
      this.resetKeys();
      return;
    }

    if (e.key === 'ArrowUp' || e.code === 'KeyW') {
      this.keys.up = true;
      e.preventDefault();
    } else if (e.key === 'ArrowDown' || e.code === 'KeyS') {
      this.keys.down = true;
      e.preventDefault();
    } else if (e.key === 'ArrowLeft' || e.code === 'KeyA') {
      this.keys.left = true;
      e.preventDefault();
    } else if (e.key === 'ArrowRight' || e.code === 'KeyD') {
      this.keys.right = true;
      e.preventDefault();
    }
  }

  handleKeyUp(e) {
    if (e.key === 'ArrowUp' || e.code === 'KeyW') {
      this.keys.up = false;
    } else if (e.key === 'ArrowDown' || e.code === 'KeyS') {
      this.keys.down = false;
    } else if (e.key === 'ArrowLeft' || e.code === 'KeyA') {
      this.keys.left = false;
    } else if (e.key === 'ArrowRight' || e.code === 'KeyD') {
      this.keys.right = false;
    }
  }

  resetKeys() {
    this.keys.up = false;
    this.keys.down = false;
    this.keys.left = false;
    this.keys.right = false;
  }

  setActiveCharacter(charKey) {
    this.activeCharacter = charKey;
    this.resetKeys();
  }

  getActivePos() {
    return this.positions[this.activeCharacter];
  }

  setWaypoint(wp) {
    this.activeWaypoint = wp; // { x, y, radius, label, onReached }
  }

  clearWaypoint() {
    this.activeWaypoint = null;
  }

  update(dt, isCorridorBlocked = false, staticColliders = null) {
    if (this.isInputLocked || dialogs.hasActiveBubble() || (typeof window !== 'undefined' && window.__chefModals && window.__chefModals.hasOpenModal())) {
      this.resetKeys();
      return;
    }

    const char = this.positions[this.activeCharacter];
    const bound = this.bounds[this.activeCharacter];

    let moveX = 0;
    let moveY = 0;

    if (this.keys.left) moveX -= 1;
    if (this.keys.right) moveX += 1;
    if (this.keys.up) moveY -= 1;
    if (this.keys.down) moveY += 1;

    // Normalize diagonal movement
    if (moveX !== 0 && moveY !== 0) {
      moveX *= 0.7071;
      moveY *= 0.7071;
    }

    // Determine facing direction
    if (moveX > 0) char.facing = 'right';
    else if (moveX < 0) char.facing = 'left';
    else if (moveY > 0) char.facing = 'down';
    else if (moveY < 0) char.facing = 'up';

    const totalDX = moveX * this.speed * dt;
    const totalDY = moveY * this.speed * dt;

    // Build active solid colliders list (static furniture + optional Stage 3 corridor roadblock)
    const baseStatic = Array.isArray(staticColliders) ? staticColliders : this.staticColliders;
    const activeColliders = baseStatic.slice();
    if (isCorridorBlocked && this.activeCharacter === ActiveCharacter.NOA) {
      activeColliders.push(STAGE3_ROADBLOCK);
    }

    // Sub-step axis-separated movement so high dt or diagonal movement cannot tunnel through or get stuck
    const maxStep = 6;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(totalDX), Math.abs(totalDY)) / maxStep));
    const stepX = totalDX / steps;
    const stepY = totalDY / steps;

    for (let s = 0; s < steps; s++) {
      // Safety unstuck if character somehow overlaps any solid object at start of step
      const initialHit = this._findOverlappingCollider(char.x, char.y, activeColliders);
      if (initialHit) {
        this._ejectFromCollider(char, initialHit, bound);
      }

      // 1. Resolve X axis
      if (stepX !== 0) {
        const prevX = char.x;
        char.x = Math.max(bound.minX, Math.min(bound.maxX, char.x + stepX));
        const hitX = this._findOverlappingCollider(char.x, char.y, activeColliders);
        if (hitX) {
          if (stepX > 0 && prevX + this.hitbox.halfW <= hitX.minX + 0.5) {
            char.x = hitX.minX - this.hitbox.halfW;
          } else if (stepX < 0 && prevX - this.hitbox.halfW >= hitX.maxX - 0.5) {
            char.x = hitX.maxX + this.hitbox.halfW;
          } else {
            char.x = prevX;
          }
        }
      }

      // 2. Resolve Y axis
      if (stepY !== 0) {
        const prevY = char.y;
        char.y = Math.max(bound.minY, Math.min(bound.maxY, char.y + stepY));
        const hitY = this._findOverlappingCollider(char.x, char.y, activeColliders);
        if (hitY) {
          if (stepY > 0 && prevY + this.hitbox.bottomOffset <= hitY.minY + 0.5) {
            char.y = hitY.minY - this.hitbox.bottomOffset;
          } else if (stepY < 0 && prevY - this.hitbox.topOffset >= hitY.maxY - 0.5) {
            char.y = hitY.maxY + this.hitbox.topOffset;
          } else {
            char.y = prevY;
          }
        }
      }
    }

    // Check Waypoint arrival
    if (this.activeWaypoint) {
      const dist = Math.hypot(char.x - this.activeWaypoint.x, char.y - this.activeWaypoint.y);
      const reqDist = this.activeWaypoint.radius || 35;
      if (dist <= reqDist) {
        const wp = this.activeWaypoint;
        this.activeWaypoint = null;
        if (wp.onReached) {
          wp.onReached();
        }
      }
    }
  }

  _overlapsRect(x, y, r) {
    return (
      x + this.hitbox.halfW > r.minX &&
      x - this.hitbox.halfW < r.maxX &&
      y + this.hitbox.bottomOffset > r.minY &&
      y - this.hitbox.topOffset < r.maxY
    );
  }

  _findOverlappingCollider(x, y, colliders) {
    for (let i = 0; i < colliders.length; i++) {
      if (this._overlapsRect(x, y, colliders[i])) {
        return colliders[i];
      }
    }
    return null;
  }

  _ejectFromCollider(char, r, bound) {
    const candidates = [
      { x: r.minX - this.hitbox.halfW, y: char.y },
      { x: r.maxX + this.hitbox.halfW, y: char.y },
      { x: char.x, y: r.minY - this.hitbox.bottomOffset },
      { x: char.x, y: r.maxY + this.hitbox.topOffset }
    ].filter(c => c.x >= bound.minX && c.x <= bound.maxX && c.y >= bound.minY && c.y <= bound.maxY);

    if (candidates.length === 0) return;

    let best = candidates[0];
    let bestDist = Math.hypot(best.x - char.x, best.y - char.y);
    for (let i = 1; i < candidates.length; i++) {
      const d = Math.hypot(candidates[i].x - char.x, candidates[i].y - char.y);
      if (d < bestDist) {
        bestDist = d;
        best = candidates[i];
      }
    }
    char.x = best.x;
    char.y = best.y;
  }
}

export const playerCtrl = new PlayerController();
