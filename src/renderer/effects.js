/**
 * Visual Juice, Particles, Guidance Waypoints & Roadblocks
 */

import { Palette } from './palette.js';
import { CENTRAL_HALL_BALCONY } from '../simulation/playerController.js';

export class VisualEffects {
  constructor() {
    this.particles = [];
    this.splatters = [];
    this.shakeIntensity = 0;
    this.pulseTime = 0;
  }

  triggerScreenShake(amount = 6) {
    this.shakeIntensity = amount;
  }

  addSmokePoof(x, y, count = 14) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 22,
        y: y + (Math.random() - 0.5) * 22,
        vx: (Math.random() - 0.5) * 45,
        vy: -Math.random() * 55 - 12,
        size: Math.random() * 9 + 4,
        alpha: 1.0,
        color: '#64748b',
        life: 0.75
      });
    }
  }

  addSauceSplatter(x, y) {
    this.splatters.push({
      x: x + (Math.random() - 0.5) * 18,
      y: y + (Math.random() - 0.5) * 12,
      radius: Math.random() * 9 + 6,
      color: '#c0392b'
    });
  }

  clearSplatters() {
    this.splatters = [];
  }

  update(dt) {
    this.pulseTime += dt;

    if (this.shakeIntensity > 0) {
      this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 15);
    }

    // Update smoke particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      p.alpha = Math.max(0, p.life / 0.75);
      p.size += dt * 6;

      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  draw(ctx) {
    // 1. Draw Sauce Splatters on floor
    for (const s of this.splatters) {
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Draw Smoke Particles
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Draw Pulsing Floor Waypoint with guidance label
  drawWaypoint(ctx, x, y, label = '') {
    const pulse = (this.pulseTime * 3) % 1; // 0 to 1
    const ringRadius = 15 + pulse * 22;
    const ringAlpha = Math.max(0, 1 - pulse);

    ctx.save();

    // Expanding pulsing gold ring
    ctx.strokeStyle = `rgba(255, 215, 0, ${ringAlpha})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(x, y + 6, ringRadius, ringRadius * 0.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Solid inner glowing floor pad
    ctx.fillStyle = 'rgba(255, 215, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(x, y + 6, 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = Palette.GOLD_BRIGHT;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Bouncing Arrow (Elevated so label hovers at y - 82 above character)
    const bounce = Math.sin(this.pulseTime * 5) * 4;
    const arrowY = y - 58 + bounce;

    ctx.fillStyle = Palette.GOLD_BRIGHT;
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.moveTo(x, arrowY + 12);
    ctx.lineTo(x - 7, arrowY + 2);
    ctx.lineTo(x - 3, arrowY + 2);
    ctx.lineTo(x - 3, arrowY - 8);
    ctx.lineTo(x + 3, arrowY - 8);
    ctx.lineTo(x + 3, arrowY + 2);
    ctx.lineTo(x + 7, arrowY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Waypoint text label (Elevated to y - 82, completely clear of character heads)
    if (label) {
      ctx.font = 'bold 9px Rubik, sans-serif';
      const tw = ctx.measureText(label).width;
      ctx.fillStyle = 'rgba(10, 20, 30, 0.95)';
      ctx.fillRect(x - tw / 2 - 5, arrowY - 24, tw + 10, 14);
      ctx.strokeStyle = Palette.GOLD_BRIGHT;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x - tw / 2 - 5, arrowY - 24, tw + 10, 14);
      ctx.fillStyle = Palette.GOLD_BRIGHT;
      ctx.textAlign = 'center';
      ctx.fillText(label, x, arrowY - 14);
    }

    ctx.restore();
  }

  // Draw rich visual highlight for Felix Guided Tour stations
  drawTourHighlight(ctx, highlight) {
    if (!highlight) return;
    const pulseAlpha = 0.45 + Math.sin(this.pulseTime * 4) * 0.25;

    ctx.save();

    // 1. Optional room / area glowing box
    if (highlight.box) {
      const b = highlight.box;
      ctx.fillStyle = `rgba(0, 240, 255, ${0.10 + Math.sin(this.pulseTime * 4) * 0.05})`;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = `rgba(255, 215, 0, ${0.7 + Math.sin(this.pulseTime * 4) * 0.3})`;
      ctx.lineWidth = 3;
      ctx.strokeRect(b.x, b.y, b.w, b.h);

      if (highlight.label && !highlight.point) {
        ctx.font = 'bold 11px Rubik, sans-serif';
        const tw = ctx.measureText(highlight.label).width;
        const lx = b.x + b.w / 2;
        const ly = Math.max(22, b.y - 8);
        ctx.fillStyle = 'rgba(10, 25, 35, 0.94)';
        ctx.fillRect(lx - tw / 2 - 8, ly - 13, tw + 16, 18);
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(lx - tw / 2 - 8, ly - 13, tw + 16, 18);
        ctx.fillStyle = '#ffd700';
        ctx.textAlign = 'center';
        ctx.fillText(highlight.label, lx, ly);
      }
    }

    // 2. Optional path/route visualization (e.g., waiter local hop or full end-to-end summary)
    if (Array.isArray(highlight.path) && highlight.path.length >= 2) {
      ctx.strokeStyle = `rgba(255, 215, 0, ${pulseAlpha + 0.25})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -this.pulseTime * 28;
      ctx.beginPath();
      ctx.moveTo(highlight.path[0].x, highlight.path[0].y);
      for (let i = 1; i < highlight.path.length; i++) {
        ctx.lineTo(highlight.path[i].x, highlight.path[i].y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 3. Optional character/router focal aura
    if (highlight.point) {
      this.drawTourAura(ctx, highlight.point.x, highlight.point.y, highlight.point.radius || 32, highlight.label || '');
    }

    // 4. Optional educational visual callout pill (e.g., IP note at Shira, MAC rewrite at Router 1)
    if (highlight.callout) {
      const c = highlight.callout;
      ctx.font = 'bold 9.5px Rubik, sans-serif';
      const tw = ctx.measureText(c.text).width;
      ctx.fillStyle = 'rgba(12, 28, 38, 0.95)';
      ctx.fillRect(c.x - tw / 2 - 8, c.y - 11, tw + 16, 19);
      ctx.strokeStyle = c.color || '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(c.x - tw / 2 - 8, c.y - 11, tw + 16, 19);
      ctx.fillStyle = c.color || '#bae6fd';
      ctx.textAlign = 'center';
      ctx.fillText(c.text, c.x, c.y + 2);
    }

    ctx.restore();
  }

  // Draw Pulsing Tour Target Aura for Interactive Click Tour
  drawTourAura(ctx, x, y, radius = 32, label = '') {
    const pulse = (this.pulseTime * 3.5) % 1;
    const ringRadius = radius + pulse * 18;
    const alpha = Math.max(0, 1 - pulse);

    ctx.save();
    ctx.strokeStyle = `rgba(0, 240, 255, ${alpha})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, ringRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(0, 240, 255, 0.22)';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 2;
    ctx.stroke();

    if (label) {
      ctx.font = 'bold 10px Rubik, sans-serif';
      const tw = ctx.measureText(label).width;
      ctx.fillStyle = 'rgba(10, 25, 35, 0.95)';
      ctx.fillRect(x - tw / 2 - 6, y - radius - 24, tw + 12, 16);
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x - tw / 2 - 6, y - radius - 24, tw + 12, 16);
      ctx.fillStyle = '#00f0ff';
      ctx.textAlign = 'center';
      ctx.fillText(label, x, y - radius - 12);
    }
    ctx.restore();
  }

  // Draw guidance dotted trail connecting player to target (supports detour waypoints)
  drawGuidanceTrail(ctx, fromX, fromY, toX, toY, pathPoints = null) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 215, 0, 0.42)';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([5, 6]);
    ctx.lineDashOffset = -this.pulseTime * 22;

    ctx.beginPath();
    if (Array.isArray(pathPoints) && pathPoints.length >= 2) {
      ctx.moveTo(pathPoints[0].x, pathPoints[0].y);
      for (let i = 1; i < pathPoints.length; i++) {
        ctx.lineTo(pathPoints[i].x, pathPoints[i].y);
      }
    } else {
      ctx.moveTo(fromX, fromY);
      ctx.lineTo(toX, toY);
    }
    ctx.stroke();

    ctx.restore();
  }

  // Draw Corridor Roadblock (for Stage 3 Dynamic Routing) matching exact collision AABB
  drawRoadblock(ctx, bounds = { minX: 430, maxX: 525, minY: 215, maxY: 385 }) {
    const x = bounds.minX;
    const y = bounds.minY;
    const w = bounds.maxX - bounds.minX;
    const h = bounds.maxY - bounds.minY;
    const cx = x + w / 2;
    const cy = y + h / 2;

    ctx.save();

    // Floor caution zone shadow
    ctx.fillStyle = 'rgba(183, 28, 28, 0.22)';
    ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.strokeStyle = 'rgba(251, 192, 45, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(x, y, w, h);
    ctx.setLineDash([]);

    // Stacked wooden crates & barrels across the lower-center corridor
    const drawCrate = (cx0, cy0, cw, ch) => {
      ctx.fillStyle = '#5d3a1a';
      ctx.fillRect(cx0, cy0, cw, ch);
      ctx.fillStyle = '#8d5b2d';
      ctx.fillRect(cx0 + 3, cy0 + 3, cw - 6, ch - 6);
      ctx.strokeStyle = '#3b220c';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(cx0, cy0, cw, ch);
      ctx.beginPath();
      ctx.moveTo(cx0 + 3, cy0 + 3);
      ctx.lineTo(cx0 + cw - 3, cy0 + ch - 3);
      ctx.moveTo(cx0 + cw - 3, cy0 + 3);
      ctx.lineTo(cx0 + 3, cy0 + ch - 3);
      ctx.stroke();
    };

    drawCrate(x + 8, y + 36, 36, 34);
    drawCrate(x + 50, y + 40, 36, 34);
    drawCrate(x + 12, y + 114, 34, 34);
    drawCrate(x + 52, y + 110, 34, 34);

    // Three wide hazard barrier beams across the blocked zone
    const beamOffsets = [8, Math.floor(h / 2) - 10, h - 26];
    for (const byOff of beamOffsets) {
      const by = y + byOff;
      ctx.fillStyle = '#b71c1c';
      ctx.fillRect(x + 3, by, w - 6, 18);

      ctx.save();
      ctx.beginPath();
      ctx.rect(x + 3, by, w - 6, 18);
      ctx.clip();
      ctx.strokeStyle = '#fbc02d';
      ctx.lineWidth = 5;
      for (let sx = x - 12; sx <= x + w + 12; sx += 14) {
        ctx.beginPath();
        ctx.moveTo(sx, by + 18);
        ctx.lineTo(sx + 10, by);
        ctx.stroke();
      }
      ctx.restore();

      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 3, by, w - 6, 18);
    }

    // Center Warning Banner
    ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
    ctx.fillRect(cx - 42, cy - 11, 84, 22);
    ctx.strokeStyle = '#fbc02d';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - 42, cy - 11, 84, 22);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 9.5px Rubik, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🚧 מעבר חסום!', cx, cy + 3);

    // Subtle animated detour guide markers on the open upper balcony
    const bob = Math.sin(this.pulseTime * 4) * 3;
    const drawDetourPill = (px, py, txt) => {
      ctx.font = 'bold 8.5px Rubik, sans-serif';
      const tw = ctx.measureText(txt).width;
      ctx.fillStyle = 'rgba(15, 35, 45, 0.9)';
      ctx.fillRect(px - tw / 2 - 5, py - 9, tw + 10, 15);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1;
      ctx.strokeRect(px - tw / 2 - 5, py - 9, tw + 10, 15);
      ctx.fillStyle = '#bae6fd';
      ctx.fillText(txt, px, py + 2);
    };

    const leftWp = CENTRAL_HALL_BALCONY.waypoints.leftEntry;
    const rightWp = CENTRAL_HALL_BALCONY.waypoints.rightExit;
    drawDetourPill(leftWp.x, leftWp.y - 2 + bob, '⬆️ עלו במדרגות למרפסת');
    drawDetourPill(rightWp.x, rightWp.y - 2 - bob, '⬇️ רדו לנתב 2');

    ctx.restore();
  }

  getShakeOffset() {
    if (this.shakeIntensity <= 0) return { x: 0, y: 0 };
    return {
      x: (Math.random() - 0.5) * this.shakeIntensity,
      y: (Math.random() - 0.5) * this.shakeIntensity
    };
  }
}
