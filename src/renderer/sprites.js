/**
 * Procedural Pixel-Art Sprite Renderer
 * Supports keyboard directional movement, walking animations, carried trays, and "איש המגבעת האפל".
 */

import { Palette } from './palette.js';
import { displayMode } from '../simulation/displayMode.js';

export class SpriteRenderer {
  constructor() {
    this.animTime = 0;
  }

  update(dt) {
    this.animTime += dt;
  }

  // --- Dynamic Customer (Sitting at table) ---
  drawCustomer(ctx, x, y, name = 'מיה', tableText = 'שולחן 1', shirtColor = '#3498db', hairColor = '#5c3116', isHighlighted = false, customerIP = '') {
    this.drawDropShadow(ctx, x, y, 22, 8);
    const bob = Math.sin(this.animTime * 3 + x) * 1.5;

    ctx.fillStyle = shirtColor || '#3498db';
    ctx.fillRect(x - 8, y - 18 + bob, 16, 16);

    ctx.fillStyle = '#fcd0a1';
    ctx.fillRect(x - 7, y - 29 + bob, 14, 12);

    ctx.fillStyle = hairColor || '#5c3116';
    ctx.fillRect(x - 9, y - 32 + bob, 18, 6);
    ctx.fillRect(x - 9, y - 28 + bob, 4, 10);
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(x + 5, y - 31 + bob, 4, 4);

    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(x - 4, y - 24 + bob, 2, 3);
    ctx.fillRect(x + 2, y - 24 + bob, 2, 3);

    ctx.fillStyle = '#f5eedc';
    ctx.fillRect(x + 6, y - 20 + bob, 8, 10);
    ctx.strokeStyle = '#c89b58';
    ctx.strokeRect(x + 6, y - 20 + bob, 8, 10);

    const tagText = displayMode.getCustomerName(name, tableText, customerIP);
    this.drawNameTag(ctx, x, y - 38 + bob, tagText, Palette.POP_APP, isHighlighted);
  }

  // --- Cat Head Expediter (Transport Layer) ---
  drawExpediter(ctx, x, y, isHighlighted = false, options = {}) {
    const showShadow = options.showShadow !== false;
    const showNameTag = options.showNameTag !== false;
    if (showShadow) {
      this.drawDropShadow(ctx, x, y, 24, 8);
    }
    const bob = options.staticPose ? 0 : Math.sin(this.animTime * 2.5) * 1.5;

    ctx.fillStyle = '#7f8c8d';
    ctx.fillRect(x - 9, y - 20 + bob, 18, 18);
    ctx.fillStyle = '#962d3e';
    ctx.fillRect(x - 4, y - 18 + bob, 8, 12);

    ctx.fillStyle = '#95a5a6';
    ctx.fillRect(x - 8, y - 31 + bob, 16, 12);

    ctx.fillStyle = '#7f8c8d';
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 31 + bob);
    ctx.lineTo(x - 5, y - 38 + bob);
    ctx.lineTo(x - 2, y - 31 + bob);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x + 2, y - 31 + bob);
    ctx.lineTo(x + 5, y - 38 + bob);
    ctx.lineTo(x + 8, y - 31 + bob);
    ctx.fill();

    ctx.fillStyle = '#2ecc71';
    ctx.fillRect(x - 5, y - 26 + bob, 3, 3);
    ctx.fillRect(x + 2, y - 26 + bob, 3, 3);

    ctx.fillStyle = '#6e411f';
    ctx.fillRect(x - 14, y - 22 + bob, 7, 10);
    ctx.fillStyle = '#fff';
    ctx.fillRect(x - 13, y - 20 + bob, 5, 7);

    if (showNameTag) {
      const tagText = displayMode.getCharacterName('פליקס');
      this.drawNameTag(ctx, x, y - 42 + bob, tagText, Palette.POP_TRANSPORT, isHighlighted);
    }
  }

  /**
   * Renders a large crisp Pixel-Art portrait of Felix using the game's Felix sprite style
   * for the guided tour foreground composition.
   */
  drawFelixPortrait(ctx, width, height) {
    ctx.save();
    ctx.clearRect(0, 0, width, height);
    ctx.imageSmoothingEnabled = false;

    const size = Math.min(width, height);
    const cx = width / 2;
    const cy = height / 2;
    const outerRadius = Math.max(8, size / 2 - 2);

    // Symmetric circular glow backdrop that stays strictly inside the 1:1 bounds
    const bgGrad = ctx.createRadialGradient(cx, cy, outerRadius * 0.15, cx, cy, outerRadius);
    bgGrad.addColorStop(0, 'rgba(46, 204, 113, 0.28)');
    bgGrad.addColorStop(0.68, 'rgba(46, 204, 113, 0.14)');
    bgGrad.addColorStop(1, 'rgba(15, 35, 45, 0.0)');
    ctx.fillStyle = bgGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius, 0, Math.PI * 2);
    ctx.fill();

    // Subtle inner pixel-style accent ring
    ctx.strokeStyle = 'rgba(255, 215, 0, 0.35)';
    ctx.lineWidth = Math.max(1.5, size * 0.01);
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(6, outerRadius - 5), 0, Math.PI * 2);
    ctx.stroke();

    // Uniform 1:1 scale so Felix is never distorted and fits cleanly with ears & mug inside the circle
    const spriteScale = size / 50;
    const centerX = width / (2 * spriteScale) + 1.5;
    const baseY = height / (2 * spriteScale) + 20;

    ctx.scale(spriteScale, spriteScale);

    // Base Felix sprite scaled up cleanly without tiny floor shadow or tag
    this.drawExpediter(ctx, centerX, baseY, false, {
      showShadow: false,
      showNameTag: false,
      staticPose: true
    });

    // Extra crisp pixel-art facial details visible at portrait scale (inner ears, whiskers, nose, vest buttons)
    ctx.fillStyle = '#e6b8b8';
    ctx.fillRect(centerX - 6, baseY - 34, 2, 2);
    ctx.fillRect(centerX + 4, baseY - 34, 2, 2);

    ctx.fillStyle = '#f48fb1';
    ctx.fillRect(centerX - 1, baseY - 23, 2, 1.5);

    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(centerX - 10, baseY - 24, 3, 0.8);
    ctx.fillRect(centerX - 10, baseY - 22, 3, 0.8);
    ctx.fillRect(centerX + 7, baseY - 24, 3, 0.8);
    ctx.fillRect(centerX + 7, baseY - 22, 3, 0.8);

    // Gold buttons on Felix's crimson vest
    ctx.fillStyle = Palette.GOLD_BRIGHT;
    ctx.fillRect(centerX - 1, baseY - 15, 2, 2);
    ctx.fillRect(centerX - 1, baseY - 11, 2, 2);

    ctx.restore();
  }

  // --- Hostess Shira (Network Layer) ---
  drawHostess(ctx, x, y, isHighlighted = false) {
    this.drawDropShadow(ctx, x, y, 22, 8);
    const bob = Math.sin(this.animTime * 2.8) * 1.5;

    ctx.fillStyle = '#d35400';
    ctx.fillRect(x - 8, y - 19 + bob, 16, 17);

    ctx.fillStyle = '#fcd0a1';
    ctx.fillRect(x - 7, y - 30 + bob, 14, 12);
    ctx.fillStyle = '#2c1e14';
    ctx.fillRect(x - 8, y - 33 + bob, 16, 6);
    ctx.fillRect(x - 4, y - 37 + bob, 8, 5);

    ctx.fillStyle = '#111';
    ctx.fillRect(x - 4, y - 26 + bob, 2, 3);
    ctx.fillRect(x + 2, y - 26 + bob, 2, 3);

    const tagText = displayMode.getCharacterName('שירה');
    this.drawNameTag(ctx, x, y - 42 + bob, tagText, Palette.POP_NETWORK, isHighlighted);
  }

  // --- Waiters: Danny, Noa, Omer (Keyboard Controlled, Visually Distinct Identities) ---
  drawWaiter(ctx, x, y, name, apronColor, macText, isHighlighted = false, facing = 'right', carryingTray = false, trayData = null, roleId = null) {
    const role = roleId || (name.includes('נועה') ? 'noa' : (name.includes('עומר') ? 'omer' : 'danny'));

    // 1. Glowing golden halo under feet when actively controlled
    if (isHighlighted) {
      ctx.save();
      const pulse = 1.0 + Math.sin(this.animTime * 6) * 0.12;
      ctx.fillStyle = 'rgba(255, 215, 0, 0.28)';
      ctx.beginPath();
      ctx.ellipse(x, y + 2, 18 * pulse, 7 * pulse, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }

    this.drawDropShadow(ctx, x, y, 24, 8);

    const walk = isHighlighted ? Math.sin(this.animTime * 8) * 2 : 0;
    const dirSign = facing === 'left' ? -1 : 1;

    if (role === 'danny') {
      // --- DANNY: Classic Dining Room Waiter (Navy waistcoat, bow tie, service towel, neat parted hair) ---
      // White dress shirt & slacks
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x - 7, y - 19 + walk, 14, 10);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x - 7, y - 9 + walk, 14, 7);

      // Formal charcoal-navy vest + golden badge pin
      ctx.fillStyle = '#1f3a52';
      ctx.fillRect(x - 6, y - 18 + walk, 12, 8);
      ctx.fillStyle = '#e74c3c'; // Red bow tie
      ctx.fillRect(x - 3, y - 18 + walk, 6, 2);
      ctx.fillStyle = '#ffd700'; // Brass nametag pin
      ctx.fillRect(x + 2, y - 15 + walk, 3, 2);

      // Classic Royal-Blue Dining Apron
      ctx.fillStyle = apronColor;
      ctx.fillRect(x - 6, y - 11 + walk, 12, 9);

      // White service towel draped on arm
      const towelX = facing === 'left' ? x + 6 : x - 9;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(towelX, y - 15 + walk, 3, 8);
      ctx.fillStyle = '#d4af37';
      ctx.fillRect(towelX, y - 9 + walk, 3, 2);

      // Head & neat short side-parted hair
      ctx.fillStyle = '#fcd0a1';
      ctx.fillRect(x - 6, y - 30 + walk, 12, 12);
      ctx.fillStyle = '#3e2214';
      ctx.fillRect(x - 7, y - 33 + walk, 14, 5);
      ctx.fillRect(x - 7, y - 30 + walk, 2, 4);
      ctx.fillRect(x + 5, y - 30 + walk, 2, 4);
    } else if (role === 'noa') {
      // --- NOA: Central Hall Waitress (Flared teal tunic/skirt, emerald apron, ponytail + ribbon, route pouch) ---
      // Teal blouse & flared skirt silhouette
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(x - 6, y - 19 + walk, 12, 9);
      ctx.fillStyle = '#115e59';
      ctx.fillRect(x - 8, y - 10 + walk, 16, 8);

      // Emerald waist apron with cream trim
      ctx.fillStyle = apronColor;
      ctx.fillRect(x - 6, y - 11 + walk, 12, 8);
      ctx.fillStyle = '#d1fae5';
      ctx.fillRect(x - 6, y - 4 + walk, 12, 1.5);

      // Amber collar scarf
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(x - 3, y - 19 + walk, 6, 3);

      // Messenger pouch on hip
      const pouchX = facing === 'left' ? x + 5 : x - 8;
      ctx.fillStyle = '#92400e';
      ctx.fillRect(pouchX, y - 11 + walk, 4, 5);

      // Head & rich auburn hair with swinging ponytail + bright hair bow
      ctx.fillStyle = '#fcd0a1';
      ctx.fillRect(x - 6, y - 30 + walk, 12, 12);
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(x - 7, y - 33 + walk, 14, 5);
      ctx.fillRect(x - 7, y - 30 + walk, 2, 6);
      ctx.fillRect(x + 5, y - 30 + walk, 2, 6);

      // Swinging ponytail (opposite to facing direction)
      const tailX = facing === 'left' ? x + 6 : x - 10;
      const tailSwing = isHighlighted ? Math.sin(this.animTime * 9) * 1.5 : 0;
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(tailX, y - 28 + walk + tailSwing, 4, 11);
      ctx.fillStyle = '#f59e0b'; // Bright gold-amber hair tie
      ctx.fillRect(tailX - (facing === 'left' ? 1 : -1), y - 29 + walk, 3, 3);
    } else {
      // --- OMER: Kitchen Waiter (Dark slate kitchen tee, full bib purple apron, orange kitchen towel & headband) ---
      // Dark slate kitchen shirt with bare forearms
      ctx.fillStyle = '#334155';
      ctx.fillRect(x - 8, y - 19 + walk, 16, 17);
      ctx.fillStyle = '#fcd0a1';
      ctx.fillRect(x - 9, y - 13 + walk, 2, 5);
      ctx.fillRect(x + 7, y - 13 + walk, 2, 5);

      // Full-bib plum/purple kitchen apron with straps & front pocket
      ctx.fillStyle = apronColor;
      ctx.fillRect(x - 6, y - 18 + walk, 12, 16);
      ctx.fillStyle = '#a855f7';
      ctx.fillRect(x - 5, y - 19 + walk, 2, 3);
      ctx.fillRect(x + 3, y - 19 + walk, 2, 3);
      ctx.fillStyle = '#581c87';
      ctx.fillRect(x - 4, y - 10 + walk, 8, 5);

      // Folded orange kitchen towel tucked in belt
      ctx.fillStyle = '#f97316';
      ctx.fillRect(x + (dirSign * 4), y - 12 + walk, 4, 6);
      ctx.fillStyle = '#fff';
      ctx.fillRect(x + (dirSign * 4), y - 7 + walk, 4, 1.5);

      // Head, black hair & kitchen bandana/headband
      ctx.fillStyle = '#fcd0a1';
      ctx.fillRect(x - 6, y - 30 + walk, 12, 12);
      ctx.fillStyle = '#18181b';
      ctx.fillRect(x - 7, y - 34 + walk, 14, 5);
      // Orange kitchen headband + knot
      ctx.fillStyle = '#f97316';
      ctx.fillRect(x - 7, y - 31 + walk, 14, 3);
      const knotX = facing === 'left' ? x + 6 : x - 9;
      ctx.fillRect(knotX, y - 30 + walk, 3, 4);
    }

    // Active Controlled Highlight Frame & Golden Star Crest
    if (isHighlighted) {
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x - 7, y - 19 + walk, 14, 17);
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(x - 2, y - 38 + walk, 4, 3);
    }

    // Eyes direction
    ctx.fillStyle = '#222';
    if (facing === 'left') {
      ctx.fillRect(x - 5, y - 25 + walk, 2, 2);
      ctx.fillRect(x - 1, y - 25 + walk, 2, 2);
    } else if (facing === 'right') {
      ctx.fillRect(x - 1, y - 25 + walk, 2, 2);
      ctx.fillRect(x + 3, y - 25 + walk, 2, 2);
    } else {
      ctx.fillRect(x - 3, y - 25 + walk, 2, 2);
      ctx.fillRect(x + 2, y - 25 + walk, 2, 2);
    }

    // Carried Tray in Waiter's hands
    if (carryingTray) {
      const trayOffsetX = facing === 'left' ? -14 : (facing === 'right' ? 14 : 0);
      const trayOffsetY = facing === 'up' ? -20 : -10;
      this.drawCarriedTray(ctx, x + trayOffsetX, y + trayOffsetY + walk, trayData);
    }

    // Name tag: Clean character name based on active displayMode
    const charName = displayMode.getCharacterName(name, macText);
    const tagText = isHighlighted ? `★ ${charName} ★` : charName;
    this.drawNameTag(ctx, x, y - 42 + walk, tagText, apronColor, isHighlighted);
  }

  drawCarriedTray(ctx, tx, ty, trayData = null) {
    ctx.fillStyle = '#1c1326';
    ctx.fillRect(tx - 11, ty - 5, 22, 10);
    ctx.strokeStyle = Palette.POP_DATALINK;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(tx - 11, ty - 5, 22, 10);

    const crcOk = trayData ? trayData.crcValid : true;
    ctx.fillStyle = crcOk ? Palette.GOLD_BRIGHT : '#e74c3c';
    ctx.beginPath();
    ctx.arc(tx + 8, ty - 1, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#27ae60';
    ctx.beginPath();
    ctx.arc(tx - 2, ty - 3, 4, Math.PI, 0);
    ctx.fill();
  }

  // --- Bear Chef Bruno (Server) ---
  drawChef(ctx, x, y, isHighlighted = false) {
    this.drawDropShadow(ctx, x, y, 32, 10);
    const bob = Math.sin(this.animTime * 2.2) * 2;

    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(x - 14, y - 26 + bob, 28, 24);

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(x - 11, y - 22 + bob, 22, 18);
    ctx.fillStyle = '#2980b9';
    ctx.fillRect(x - 4, y - 22 + bob, 8, 6);

    ctx.fillStyle = '#a06535';
    ctx.fillRect(x - 10, y - 38 + bob, 20, 16);
    ctx.fillStyle = '#d2a679';
    ctx.fillRect(x - 5, y - 31 + bob, 10, 8);
    ctx.fillStyle = '#1a0b08';
    ctx.fillRect(x - 2, y - 31 + bob, 4, 3);

    ctx.fillStyle = '#8b5a2b';
    ctx.beginPath();
    ctx.arc(x - 9, y - 37 + bob, 4, 0, Math.PI * 2);
    ctx.arc(x + 9, y - 37 + bob, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#000';
    ctx.fillRect(x - 6, y - 34 + bob, 2, 3);
    ctx.fillRect(x + 4, y - 34 + bob, 2, 3);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 8, y - 50 + bob, 16, 13);
    ctx.beginPath();
    ctx.arc(x, y - 50 + bob, 10, Math.PI, 0);
    ctx.fill();

    const tagText = displayMode.getCharacterName('ברונו');
    this.drawNameTag(ctx, x, y - 64 + bob, tagText, Palette.POP_APP, isHighlighted);
  }

  // --- איש המגבעת האפל (The Dark Top-Hat Saboteur) ---
  drawSaboteur(ctx, x, y, alpha = 1.0) {
    if (alpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = alpha;

    this.drawDropShadow(ctx, x, y, 26, 10);
    const walk = Math.sin(this.animTime * 9) * 2;

    // Pitch Black Body
    ctx.fillStyle = '#05070a';
    ctx.fillRect(x - 8, y - 24 + walk, 16, 22);

    // Head
    ctx.fillRect(x - 6, y - 36 + walk, 12, 13);

    // Tall Victorian Top Hat
    ctx.fillRect(x - 11, y - 38 + walk, 22, 3);
    ctx.fillRect(x - 7, y - 55 + walk, 14, 18);
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(x - 7, y - 41 + walk, 14, 3);

    // Glowing Piercing Eyes
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 4, y - 32 + walk, 2, 3);
    ctx.fillRect(x + 2, y - 32 + walk, 2, 3);

    const tagText = displayMode.getCharacterName('איש המגבעת האפל');
    ctx.fillStyle = '#e74c3c';
    ctx.font = 'bold 9px Rubik, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(tagText, x, y - 60 + walk);

    ctx.restore();
  }

  drawDropShadow(ctx, x, y, w, h) {
    ctx.fillStyle = Palette.SHADOW_DROP;
    ctx.beginPath();
    ctx.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawNameTag(ctx, x, y, text, color, isHighlighted = false) {
    ctx.save();
    ctx.font = 'bold 9px Rubik, sans-serif';
    const textWidth = ctx.measureText(text).width;

    ctx.fillStyle = 'rgba(10, 20, 30, 0.85)';
    ctx.fillRect(x - textWidth / 2 - 4, y - 9, textWidth + 8, 12);
    ctx.strokeStyle = isHighlighted ? Palette.GOLD_BRIGHT : color;
    ctx.lineWidth = isHighlighted ? 2 : 1;
    ctx.strokeRect(x - textWidth / 2 - 4, y - 9, textWidth + 8, 12);

    ctx.fillStyle = isHighlighted ? Palette.GOLD_BRIGHT : '#f8fafc';
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y);
    ctx.restore();
  }
}
