/**
 * 2D Pixel-Art Dollhouse Diorama Tilemap Renderer
 * Renders the floating restaurant inside a pitch-black void:
 * - Left Wing: Dining Room (Subnet 192.168.1.x)
 * - Center: Mezzanine & Conveyor (Subnet 10.0.1.x)
 * - Right Wing: Kitchen Server (Subnet 10.0.0.1)
 * - Bottom: Physical Conduit (Bits & Conveyor)
 * - Arches: Router 1 & Router 2
 */

import { Palette } from './palette.js';
import { displayMode, ROOM_NAMES } from '../simulation/displayMode.js';
import { HOSTESS_STATION, CENTRAL_HALL_BALCONY } from '../simulation/playerController.js';

export const TILEMAP_ORIGIN = { x: 20, y: 20 };

export class TilemapRenderer {
  constructor() {
    this.conveyorOffset = 0;
    this.bitPulse = 0;
    this.roomBounds = {
      dining_room: { x: 60, y: 100, w: 260, h: 310, name: ROOM_NAMES.dining_room.restaurant },
      router1: { x: 315, y: 160, w: 40, h: 250, name: 'נתב 1 (R1)' },
      central_hall: { x: 355, y: 100, w: 260, h: 310, name: ROOM_NAMES.central_hall.restaurant },
      router2: { x: 610, y: 160, w: 40, h: 250, name: 'נתב 2 (R2)' },
      kitchen: { x: 650, y: 100, w: 250, h: 310, name: ROOM_NAMES.kitchen.restaurant }
    };
  }

  getRoomAt(x, y) {
    // Check routers first (narrow vertical gateways)
    if (x >= this.roomBounds.router1.x && x <= this.roomBounds.router1.x + this.roomBounds.router1.w &&
        y >= this.roomBounds.router1.y && y <= this.roomBounds.router1.y + this.roomBounds.router1.h) {
      return 'router1';
    }
    if (x >= this.roomBounds.router2.x && x <= this.roomBounds.router2.x + this.roomBounds.router2.w &&
        y >= this.roomBounds.router2.y && y <= this.roomBounds.router2.y + this.roomBounds.router2.h) {
      return 'router2';
    }
    if (x >= this.roomBounds.dining_room.x && x <= this.roomBounds.dining_room.x + this.roomBounds.dining_room.w &&
        y >= this.roomBounds.dining_room.y && y <= this.roomBounds.dining_room.y + this.roomBounds.dining_room.h) {
      return 'dining_room';
    }
    if (x >= this.roomBounds.central_hall.x && x <= this.roomBounds.central_hall.x + this.roomBounds.central_hall.w &&
        y >= this.roomBounds.central_hall.y && y <= this.roomBounds.central_hall.y + this.roomBounds.central_hall.h) {
      return 'central_hall';
    }
    if (x >= this.roomBounds.kitchen.x && x <= this.roomBounds.kitchen.x + this.roomBounds.kitchen.w &&
        y >= this.roomBounds.kitchen.y && y <= this.roomBounds.kitchen.y + this.roomBounds.kitchen.h) {
      return 'kitchen';
    }
    return null;
  }

  update(dt) {
    this.conveyorOffset = (this.conveyorOffset + dt * 60) % 16;
    this.bitPulse = (this.bitPulse + dt * 2) % (Math.PI * 2);
  }

  getTablePositions(totalStages = 3) {
    if (totalStages <= 3) {
      return [
        {
          id: 4,
          x: 92, y: 280,
          customerX: 92, customerY: 280,
          tableX: 98, tableY: 262, tableW: 44, tableH: 22,
          chairX: 86, chairY: 266, chairW: 12, chairH: 16,
          approachX: 154, approachY: 273,
          label: 'שולחן 4'
        },
        {
          id: 2,
          x: 204, y: 280,
          customerX: 204, customerY: 280,
          tableX: 210, tableY: 262, tableW: 44, tableH: 22,
          chairX: 198, chairY: 266, chairW: 12, chairH: 16,
          approachX: 268, approachY: 273,
          label: 'שולחן 2'
        },
        {
          id: 3,
          x: 146, y: 358,
          customerX: 146, customerY: 358,
          tableX: 152, tableY: 340, tableW: 44, tableH: 22,
          chairX: 140, chairY: 344, chairW: 12, chairH: 16,
          approachX: 174, approachY: 326,
          label: 'שולחן 3'
        }
      ];
    } else {
      return [
        {
          id: 1,
          x: 72, y: 360,
          customerX: 72, customerY: 360,
          tableX: 78, tableY: 342, tableW: 38, tableH: 22,
          chairX: 66, chairY: 346, chairW: 12, chairH: 16,
          approachX: 97, approachY: 328,
          label: 'שולחן 1'
        },
        {
          id: 2,
          x: 196, y: 276,
          customerX: 196, customerY: 276,
          tableX: 202, tableY: 258, tableW: 40, tableH: 22,
          chairX: 190, chairY: 262, chairW: 12, chairH: 16,
          approachX: 256, approachY: 269,
          label: 'שולחן 2'
        },
        {
          id: 3,
          x: 150, y: 360,
          customerX: 150, customerY: 360,
          tableX: 156, tableY: 342, tableW: 38, tableH: 22,
          chairX: 144, chairY: 346, chairW: 12, chairH: 16,
          approachX: 175, approachY: 328,
          label: 'שולחן 3'
        },
        {
          id: 4,
          x: 98, y: 276,
          customerX: 98, customerY: 276,
          tableX: 104, tableY: 258, tableW: 40, tableH: 22,
          chairX: 92, chairY: 262, chairW: 12, chairH: 16,
          approachX: 158, approachY: 269,
          label: 'שולחן 4'
        },
        {
          id: 5,
          x: 228, y: 360,
          customerX: 228, customerY: 360,
          tableX: 234, tableY: 342, tableW: 38, tableH: 22,
          chairX: 222, chairY: 346, chairW: 12, chairH: 16,
          approachX: 284, approachY: 352,
          label: 'שולחן 5'
        }
      ];
    }
  }

  /**
   * Central single source of truth for all physical solid objects (world-space AABBs)
   * matching the rendered furniture in Dining Room, Central Hall, and Kitchen.
   */
  getSolidColliders(totalStages = 3) {
    const colliders = [];

    // 1. Dining Room: Tables & Chairs
    const tables = this.getTablePositions(totalStages);
    for (const t of tables) {
      colliders.push({
        id: `table_${t.id}`,
        room: 'dining_room',
        kind: 'table',
        minX: t.tableX,
        maxX: t.tableX + t.tableW,
        minY: t.tableY,
        maxY: t.tableY + t.tableH
      });
      colliders.push({
        id: `chair_${t.id}`,
        room: 'dining_room',
        kind: 'chair',
        minX: t.chairX,
        maxX: t.chairX + t.chairW,
        minY: t.chairY,
        maxY: t.chairY + t.chairH
      });
    }

    // 1b. Dining Room: Unified Hostess Station Desk (beside Shira before Router 1)
    colliders.push({
      id: 'hostess_desk',
      room: 'dining_room',
      kind: 'desk',
      minX: HOSTESS_STATION.desk.x,
      maxX: HOSTESS_STATION.desk.x + HOSTESS_STATION.desk.w,
      minY: HOSTESS_STATION.desk.y,
      maxY: HOSTESS_STATION.desk.y + HOSTESS_STATION.desk.h
    });

    // 2. Central Hall: Upper Balcony Railings & Lower Credenza
    colliders.push(
      CENTRAL_HALL_BALCONY.railingCollider,
      CENTRAL_HALL_BALCONY.leftRailCollider,
      CENTRAL_HALL_BALCONY.rightRailCollider,
      { id: 'hall_credenza', room: 'central_hall', kind: 'furniture', minX: 364, maxX: 414, minY: 358, maxY: 384 }
    );

    // 3. Kitchen: Sink, Brick Oven, Industrial Fridge, Chef Pass Counter, Lower Prep Cabinet
    colliders.push(
      { id: 'kitchen_sink', room: 'kitchen', kind: 'kitchen_counter', minX: 664, maxX: 720, minY: 148, maxY: 178 },
      { id: 'kitchen_oven', room: 'kitchen', kind: 'oven', minX: 788, maxX: 854, minY: 136, maxY: 196 },
      { id: 'kitchen_fridge', room: 'kitchen', kind: 'fridge', minX: 844, maxX: 894, minY: 212, maxY: 294 },
      { id: 'chef_counter', room: 'kitchen', kind: 'counter', minX: 696, maxX: 776, minY: 244, maxY: 282 },
      { id: 'kitchen_prep_cabinet', room: 'kitchen', kind: 'cabinet', minX: 798, maxX: 884, minY: 332, maxY: 382 }
    );

    return colliders;
  }

  draw(ctx, width, height, totalStages = 3) {
    // 1. Fill pitch-black void
    ctx.fillStyle = Palette.VOID;
    ctx.fillRect(0, 0, width, height);

    // Base design resolution: 960x520 -> originX = 20, originY = 20
    const originX = Math.floor((width - 920) / 2);
    const originY = Math.floor((height - 480) / 2);

    ctx.save();
    ctx.translate(originX, originY);

    // 2. Draw Floating Island Drop Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.beginPath();
    ctx.roundRect(10, 470, 900, 30, 16);
    ctx.fill();

    // 3. Draw Cutaway Outer Shell (Angled Theatrical Diorama Walls)
    ctx.fillStyle = Palette.MAHOGANY;
    ctx.fillRect(36, 76, 848, 388);

    // 4. ROOM 1: Dining Wing (Left: Subnet 192.168.1.x)
    this.drawWoodFloor(ctx, 40, 80, 260, 310);
    // Decorative wall & ceiling elements (non-colliding)
    this.drawWindow(ctx, 56, 108, 48, 34);
    this.drawWallMenuBoard(ctx, 118, 110, 46, 26);
    this.drawPendantLamp(ctx, 86, 104);
    this.drawPendantLamp(ctx, 224, 104);
    this.drawPottedPlant(ctx, 45, 118);
    // Visual separation between upper staff zone and lower customer seating zone (decorative only)
    this.drawDiningSeatingZone(ctx, 46, 222, 238, 152);

    const tables = this.getTablePositions(totalStages);
    for (const t of tables) {
      this.drawDiningChair(ctx, t.chairX - originX, t.chairY - originY, t.chairW, t.chairH);
      this.drawDiningTable(ctx, t.tableX - originX, t.tableY - originY, t.tableW, t.tableH, t.label);
    }
    // Unified Hostess Desk right next to Shira in Room 1 before Router 1
    this.drawHostessDesk(ctx, HOSTESS_STATION.desk.x - originX, HOSTESS_STATION.desk.y - originY);

    // 5. ROOM 2: Central Hall & Mezzanine (Center: Subnet 10.0.1.x)
    this.drawStoneFloor(ctx, 335, 80, 260, 310);
    this.drawHallCarpetRunner(ctx, 335, 250, 260, 52);
    this.drawCentralHallBalconyAndStairs(ctx, originX, originY);
    this.drawHallSignage(ctx, 421, 108, 88, 18);
    this.drawWallSconce(ctx, 405, 114);
    this.drawWallSconce(ctx, 525, 114);
    this.drawPottedPlant(ctx, 566, 344);
    // Solid furniture in Central Hall
    this.drawHallCredenza(ctx, 364 - originX, 358 - originY);

    // 6. ROOM 3: Kitchen & Server Wing (Right: Subnet 10.0.0.1)
    this.drawKitchenFloor(ctx, 630, 80, 250, 310);
    this.drawKitchenWallShelf(ctx, 644, 108, 112, 16);
    this.drawKitchenFloorMat(ctx, 686, 278, 62, 24);
    // Solid kitchen equipment matching getSolidColliders()
    this.drawKitchenSink(ctx, 664 - originX, 148 - originY);
    this.drawBrickOven(ctx, 788 - originX, 136 - originY);
    this.drawKitchenFridge(ctx, 844 - originX, 212 - originY);
    this.drawChefCounter(ctx, 696 - originX, 244 - originY);
    this.drawKitchenPrepCabinet(ctx, 798 - originX, 332 - originY);

    // 7. ROUTER 1 & ROUTER 2 (Drawn after room floors so router labels are never clipped)
    const r1Title = displayMode.getRouterLabel(1);
    this.drawRouterArch(ctx, 295, 140, 40, 250, r1Title, displayMode.isNetworking() ? '192.168.1.1' : 'שער כניסה');

    const r2Title = displayMode.getRouterLabel(2);
    this.drawRouterArch(ctx, 590, 140, 40, 250, r2Title, displayMode.isNetworking() ? '10.0.0.254' : 'מעבר מטבח');

    // 9. LAYER 1: Physical Layer Conduit (Bottom Conveyor & Data Bus)
    this.drawPhysicalConduit(ctx, 40, 390, 840, 70);

    // 10. FOREGROUND HEADERS (Highest Z-Index Layer)
    this.drawRoomHeader(ctx, 40, 80, 260, displayMode.getRoomTitle(1), Palette.POP_APP);
    this.drawRoomHeader(ctx, 335, 80, 260, displayMode.getRoomTitle(2), Palette.POP_NETWORK);
    this.drawRoomHeader(ctx, 630, 80, 250, displayMode.getRoomTitle(3), Palette.POP_TRANSPORT);

    ctx.restore();
  }

  drawRoomHeader(ctx, x, y, w, title, color) {
    ctx.fillStyle = 'rgba(10, 18, 25, 0.9)';
    ctx.fillRect(x + 10, y + 6, w - 20, 20);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 10, y + 6, w - 20, 20);

    ctx.fillStyle = color;
    ctx.font = 'bold 11px Rubik, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, x + w / 2, y + 20);
  }

  drawWoodFloor(ctx, x, y, w, h) {
    ctx.fillStyle = Palette.WOOD_LIGHT;
    ctx.fillRect(x, y, w, h);

    // Planks pattern
    ctx.strokeStyle = Palette.WOOD_DARK;
    ctx.lineWidth = 1;
    for (let py = y + 20; py < y + h; py += 16) {
      ctx.beginPath();
      ctx.moveTo(x, py);
      ctx.lineTo(x + w, py);
      ctx.stroke();
    }
  }

  drawStoneFloor(ctx, x, y, w, h) {
    ctx.fillStyle = Palette.STONE_LIGHT;
    ctx.fillRect(x, y, w, h);

    // Stone tile grid
    ctx.strokeStyle = Palette.STONE_DARK;
    ctx.lineWidth = 1;
    for (let px = x; px < x + w; px += 24) {
      for (let py = y + 20; py < y + h; py += 16) {
        ctx.strokeRect(px, py, 24, 16);
      }
    }
  }

  drawKitchenFloor(ctx, x, y, w, h) {
    // Clean light teal / stone checkered tiles clipped cleanly to floor bounds
    const tileSize = 20;
    for (let px = x; px < x + w; px += tileSize) {
      const tw = Math.min(tileSize, (x + w) - px);
      for (let py = y + 20; py < y + h; py += tileSize) {
        const th = Math.min(tileSize, (y + h) - py);
        const isAlt = (Math.floor((px - x) / tileSize) + Math.floor((py - y) / tileSize)) % 2 === 0;
        ctx.fillStyle = isAlt ? '#72989c' : '#4d7074';
        ctx.fillRect(px, py, tw, th);
      }
    }
  }

  drawRouterArch(ctx, x, y, w, h, name, ip) {
    // Stone pillar left and right
    ctx.fillStyle = Palette.STONE_DARK;
    ctx.fillRect(x, y, 8, h);
    ctx.fillRect(x + w - 8, y, 8, h);

    // Top Arch
    ctx.fillStyle = Palette.STONE_MID;
    ctx.fillRect(x, y, w, 24);
    ctx.strokeStyle = Palette.GOLD_TRIM;
    ctx.strokeRect(x, y, w, 24);

    // Glowing Router Status LED
    ctx.fillStyle = '#2ecc71';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 12, 4, 0, Math.PI * 2);
    ctx.fill();

    // Router Label & IP Subnet interface with readable backdrop
    ctx.textAlign = 'center';
    ctx.font = 'bold 9px Rubik, sans-serif';
    const nameW = ctx.measureText(name).width;
    ctx.font = '8px monospace';
    const ipW = ctx.measureText(ip).width;
    const pillW = Math.max(nameW, ipW) + 12;
    const pillX = x + w / 2 - pillW / 2;

    ctx.fillStyle = 'rgba(10, 18, 25, 0.78)';
    ctx.fillRect(pillX, y + 26, pillW, 24);

    ctx.fillStyle = Palette.GOLD_BRIGHT;
    ctx.font = 'bold 9px Rubik, sans-serif';
    ctx.fillText(name, x + w / 2, y + 36);

    ctx.fillStyle = '#f1eed8';
    ctx.font = '8px monospace';
    ctx.fillText(ip, x + w / 2, y + 46);
  }

  drawDiningSeatingZone(ctx, x, y, w, h) {
    // Warm woven carpet clearly separating lower customer seating from upper staff corridor
    ctx.fillStyle = 'rgba(110, 40, 35, 0.42)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);
    // Low decorative trim line along top edge of seating zone (non-blocking)
    ctx.fillStyle = 'rgba(212, 175, 55, 0.25)';
    ctx.fillRect(x + 2, y + 2, w - 4, 3);
  }

  drawDiningChair(ctx, x, y, w = 12, h = 16) {
    ctx.fillStyle = Palette.SHADOW_DROP;
    ctx.fillRect(x, y + h - 2, w, 4);
    ctx.fillStyle = Palette.MAHOGANY;
    ctx.fillRect(x, y, 4, h); // Chair backrest
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(x + 4, y + 3, w - 4, h - 5); // Cushion seat
  }

  drawDiningTable(ctx, x, y, w = 44, h = 22, label = 'שולחן 1') {
    // Subtle tucked bottom chair accent
    ctx.fillStyle = Palette.MAHOGANY;
    ctx.fillRect(x + Math.floor(w / 2) - 5, y + h - 1, 10, 4);

    // Drop shadow
    ctx.fillStyle = Palette.SHADOW_DROP;
    ctx.fillRect(x - 2, y + h, w + 4, 6);

    // Tabletop
    ctx.fillStyle = Palette.WOOD_DARK;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = Palette.WOOD_LIGHT;
    ctx.fillRect(x + 2, y + 2, w - 4, h - 4);

    // Plates, glass & cutlery accents on table corners
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(x + 3, y + 3, 5, 5);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x + w - 8, y + 3, 4, 4);
    // Small flower/candle bud
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(x + w - 7, y + h - 7, 3, 3);

    // Table number sign
    const signW = Math.min(30, w - 10);
    const signX = x + Math.floor((w - signW) / 2);
    ctx.fillStyle = '#11222c';
    ctx.fillRect(signX, y + 5, signW, 12);
    ctx.strokeStyle = Palette.GOLD_TRIM;
    ctx.strokeRect(signX, y + 5, signW, 12);
    ctx.fillStyle = Palette.GOLD_BRIGHT;
    ctx.font = 'bold 7.5px Rubik, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y + 14);
  }

  drawTable4(ctx, x, y) {
    this.drawDiningTable(ctx, x, y, 44, 22, 'שולחן 4');
  }

  drawWallMenuBoard(ctx, x, y, w, h) {
    ctx.fillStyle = Palette.MAHOGANY;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#1b2e3c';
    ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
    ctx.strokeStyle = Palette.GOLD_TRIM;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
    ctx.fillStyle = Palette.GOLD_BRIGHT;
    ctx.font = 'bold 7px Rubik, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MENU', x + w / 2, y + 13);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(x + 8, y + 16, w - 16, 2);
    ctx.fillRect(x + 10, y + 20, w - 20, 2);
  }

  drawPendantLamp(ctx, x, y) {
    ctx.fillStyle = 'rgba(255, 215, 100, 0.14)';
    ctx.beginPath();
    ctx.arc(x, y + 12, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(x - 1, y - 4, 2, 6);
    ctx.fillStyle = Palette.GOLD_TRIM;
    ctx.fillRect(x - 5, y + 2, 10, 4);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(x - 3, y + 6, 6, 3);
  }

  drawPottedPlant(ctx, x, y) {
    // Small decorative corner potted plant (non-solid)
    ctx.fillStyle = '#8a3c26';
    ctx.fillRect(x + 2, y + 10, 10, 8);
    ctx.fillStyle = '#27ae60';
    ctx.fillRect(x, y + 4, 14, 7);
    ctx.fillStyle = '#2ecc71';
    ctx.fillRect(x + 3, y, 8, 6);
  }

  drawHallCarpetRunner(ctx, x, y, w, h) {
    ctx.fillStyle = 'rgba(130, 44, 44, 0.36)';
    ctx.fillRect(x + 4, y, w - 8, h);
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 6, y + 3, w - 12, h - 6);
  }

  drawHallSignage(ctx, x, y, w, h) {
    ctx.save();
    ctx.fillStyle = '#11222c';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = Palette.GOLD_TRIM;
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);

    const midX = x + w / 2;
    const textY = y + Math.floor(h / 2) + 3;

    // Center divider
    ctx.fillStyle = Palette.GOLD_TRIM;
    ctx.fillRect(midX - 0.5, y + 3, 1, h - 6);

    // Draw left & right halves independently so RTL bidi never flips arrows or word order
    ctx.direction = 'ltr';
    ctx.fillStyle = '#ffe699';
    ctx.font = 'bold 7.5px Rubik, sans-serif';
    ctx.textAlign = 'center';

    ctx.fillText('←', x + 9, textY);
    ctx.fillText('מטבח', x + 27, textY);

    ctx.fillText('סועדים', x + w - 28, textY);
    ctx.fillText('→', x + w - 9, textY);
    ctx.restore();
  }

  drawWallSconce(ctx, x, y) {
    ctx.fillStyle = 'rgba(255, 200, 90, 0.16)';
    ctx.beginPath();
    ctx.arc(x, y + 4, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = Palette.GOLD_TRIM;
    ctx.fillRect(x - 3, y, 6, 8);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(x - 2, y - 3, 4, 4);
  }

  drawHostessDesk(ctx, x, y) {
    // Drop shadow
    ctx.fillStyle = Palette.SHADOW_DROP;
    ctx.fillRect(x - 3, y + 29, 56, 7);

    // Desk
    ctx.fillStyle = Palette.MAHOGANY;
    ctx.fillRect(x, y, 50, 32);
    ctx.fillStyle = Palette.WOOD_LIGHT;
    ctx.fillRect(x + 2, y + 2, 46, 13);

    // Route map book
    ctx.fillStyle = '#f39c12';
    ctx.fillRect(x + 12, y + 4, 26, 9);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 6.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('IP ROUTE', x + 25, y + 11);
  }

  drawHallCredenza(ctx, x, y) {
    ctx.fillStyle = Palette.SHADOW_DROP;
    ctx.fillRect(x - 2, y + 24, 54, 5);
    ctx.fillStyle = Palette.MAHOGANY;
    ctx.fillRect(x, y, 50, 26);
    ctx.fillStyle = Palette.WOOD_LIGHT;
    ctx.fillRect(x + 2, y + 2, 46, 8);
    // Water pitcher & tray stack
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(x + 8, y + 3, 12, 5);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x + 32, y + 2, 6, 7);
  }

  drawKitchenWallShelf(ctx, x, y, w, h) {
    ctx.fillStyle = '#475569';
    ctx.fillRect(x, y, w, 4);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(x, y + 4, w, 3);
    // Hanging pans & utensils
    for (let px = x + 10; px < x + w - 12; px += 22) {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(px, y + 7, 2, 5);
      ctx.fillStyle = '#334155';
      ctx.fillRect(px - 3, y + 11, 8, 5);
    }
    // Stacked plates & jars on shelf
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(x + 6, y - 5, 10, 5);
    ctx.fillStyle = '#e67e22';
    ctx.fillRect(x + 22, y - 6, 6, 6);
    ctx.fillStyle = '#2ecc71';
    ctx.fillRect(x + 32, y - 6, 6, 6);
  }

  drawKitchenFloorMat(ctx, x, y, w, h) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  }

  drawKitchenSink(ctx, x, y) {
    ctx.fillStyle = Palette.SHADOW_DROP;
    ctx.fillRect(x - 2, y + 28, 60, 5);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(x, y, 56, 30);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(x + 2, y + 2, 52, 22);
    // Double sink basins & faucet
    ctx.fillStyle = '#334155';
    ctx.fillRect(x + 6, y + 5, 20, 14);
    ctx.fillRect(x + 30, y + 5, 20, 14);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(x + 26, y + 1, 4, 6);
  }

  drawKitchenFridge(ctx, x, y) {
    ctx.fillStyle = Palette.SHADOW_DROP;
    ctx.fillRect(x - 3, y + 78, 54, 6);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(x, y, 50, 82);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(x + 2, y + 2, 46, 76);
    // Double door seam & stainless handles
    ctx.fillStyle = '#475569';
    ctx.fillRect(x + 2, y + 38, 46, 2);
    ctx.fillStyle = '#334155';
    ctx.fillRect(x + 8, y + 14, 3, 16);
    ctx.fillRect(x + 8, y + 48, 3, 18);
  }

  drawKitchenPrepCabinet(ctx, x, y) {
    ctx.fillStyle = Palette.SHADOW_DROP;
    ctx.fillRect(x - 3, y + 46, 92, 6);
    ctx.fillStyle = '#475569';
    ctx.fillRect(x, y, 86, 50);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(x + 2, y + 2, 82, 18);
    // Cutting board, pan & cabinet doors
    ctx.fillStyle = Palette.WOOD_LIGHT;
    ctx.fillRect(x + 10, y + 5, 24, 12);
    ctx.fillStyle = '#2ecc71';
    ctx.fillRect(x + 16, y + 8, 8, 5);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x + 48, y + 5, 16, 12);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(x + 64, y + 9, 10, 3);
    ctx.fillStyle = '#334155';
    ctx.fillRect(x + 6, y + 24, 34, 22);
    ctx.fillRect(x + 46, y + 24, 34, 22);
  }

  drawChefCounter(ctx, x, y) {
    ctx.fillStyle = Palette.SHADOW_DROP;
    ctx.fillRect(x - 5, y + 36, 90, 10);

    ctx.fillStyle = Palette.MAHOGANY;
    ctx.fillRect(x, y, 80, 38);
    // Stainless steel counter pass
    ctx.fillStyle = '#b0bec5';
    ctx.fillRect(x + 2, y + 2, 76, 14);
    // Service bell & plated dish pass
    ctx.fillStyle = Palette.GOLD_BRIGHT;
    ctx.fillRect(x + 12, y + 5, 8, 7);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(x + 36, y + 4, 14, 9);
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(x + 56, y + 5, 10, 7);
  }

  drawBrickOven(ctx, x, y) {
    ctx.fillStyle = Palette.BRICK_DARK;
    ctx.fillRect(x, y, 66, 60);
    ctx.fillStyle = Palette.BRICK_RED;
    ctx.fillRect(x + 4, y + 4, 58, 52);

    // Fire opening
    ctx.fillStyle = '#1a0b08';
    ctx.fillRect(x + 14, y + 22, 38, 30);
    // Animated fire glow
    const fireFlicker = Math.sin(Date.now() / 150) * 4;
    ctx.fillStyle = '#ff7043';
    ctx.fillRect(x + 19, y + 34 - fireFlicker, 28, 16 + fireFlicker);
    ctx.fillStyle = '#ffeb3b';
    ctx.fillRect(x + 25, y + 39 - fireFlicker, 16, 10 + fireFlicker);
  }

  drawStairs(ctx, x, y, w, h, options = {}) {
    const steps = options.steps || 6;
    const stepH = h / steps;
    const ascendingUp = options.ascendingUp !== false;

    // Soft shadow under staircase edges
    ctx.fillStyle = Palette.SHADOW_DROP;
    ctx.fillRect(x - 2, y + h, w + 4, 5);

    // Stair stringer base
    ctx.fillStyle = Palette.MAHOGANY;
    ctx.fillRect(x, y, w, h);

    for (let i = 0; i < steps; i++) {
      const sy = y + i * stepH;
      const depthShade = ascendingUp ? (steps - 1 - i) : i;
      ctx.fillStyle = Palette.WOOD_DARK;
      ctx.fillRect(x + 2, sy, w - 4, stepH);

      // Step tread (warmer/brighter toward upper balcony)
      ctx.fillStyle = depthShade % 2 === 0 ? Palette.WOOD_LIGHT : '#ba8d4a';
      ctx.fillRect(x + 3, sy + 1, w - 6, Math.max(2, stepH - 4));

      // Crisp gold/cream nosing highlight on front edge of each step
      ctx.fillStyle = '#ebd09a';
      ctx.fillRect(x + 3, sy + 1, w - 6, 2);

      // Dark riser shadow line
      ctx.fillStyle = '#3b210e';
      ctx.fillRect(x + 2, sy + stepH - 2, w - 4, 2);
    }

    // Subtle brass direction chevrons in center of steps to signify elevation change
    ctx.fillStyle = 'rgba(255, 230, 153, 0.45)';
    const midX = x + Math.floor(w / 2);
    for (let i = 1; i < steps - 1; i += 2) {
      const cy = y + i * stepH + Math.floor(stepH / 2);
      ctx.fillRect(midX - 3, cy, 6, 1.5);
      ctx.fillRect(midX - 1, cy - 2, 2, 2);
    }
  }

  drawCentralHallBalconyAndStairs(ctx, originX, originY) {
    const ls = CENTRAL_HALL_BALCONY.leftStairs;
    const dk = CENTRAL_HALL_BALCONY.deck;
    const rs = CENTRAL_HALL_BALCONY.rightStairs;
    const rail = CENTRAL_HALL_BALCONY.railingCollider;

    const lsX = ls.minX - originX;
    const lsY = ls.minY - originY;
    const lsW = ls.maxX - ls.minX;
    const lsH = ls.maxY - ls.minY;

    const dkX = dk.minX - originX;
    const dkY = dk.minY - originY;
    const dkW = dk.maxX - dk.minX;
    const dkH = dk.maxY - dk.minY;

    const rsX = rs.minX - originX;
    const rsY = rs.minY - originY;
    const rsW = rs.maxX - rs.minX;
    const rsH = rs.maxY - rs.minY;

    // 1. Cast shadow beneath elevated balcony deck
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.fillRect(dkX - 2, dkY + dkH, dkW + 4, 14);

    // 2. Elevated Upper Balcony Deck (warm wood mezzanine connecting both staircases)
    ctx.fillStyle = Palette.MAHOGANY;
    ctx.fillRect(dkX - 2, dkY - 2, dkW + 4, dkH + 4);
    ctx.fillStyle = Palette.WOOD_LIGHT;
    ctx.fillRect(dkX, dkY, dkW, dkH);
    ctx.strokeStyle = Palette.WOOD_DARK;
    ctx.lineWidth = 1;
    for (let py = dkY + 10; py < dkY + dkH; py += 10) {
      ctx.beginPath();
      ctx.moveTo(dkX, py);
      ctx.lineTo(dkX + dkW, py);
      ctx.stroke();
    }

    // Subtle crimson/gold runner carpet across balcony walkway
    ctx.fillStyle = 'rgba(130, 44, 44, 0.55)';
    ctx.fillRect(dkX, dkY + 18, dkW, 20);
    ctx.fillStyle = 'rgba(212, 175, 55, 0.55)';
    ctx.fillRect(dkX, dkY + 18, dkW, 1.5);
    ctx.fillRect(dkX, dkY + 36.5, dkW, 1.5);

    // 3. Left & Right Staircases (connecting lower stone floor <-> upper balcony)
    this.drawStairs(ctx, lsX, lsY, lsW, lsH, { steps: 6, ascendingUp: true });
    this.drawStairs(ctx, rsX, rsY, rsW, rsH, { steps: 6, ascendingUp: true });

    // Welcoming threshold plates at bottom of staircases
    ctx.fillStyle = 'rgba(212, 175, 55, 0.35)';
    ctx.fillRect(lsX + 4, lsY + lsH, lsW - 8, 4);
    ctx.fillRect(rsX + 4, rsY + rsH, rsW - 8, 4);

    // 4. Outer Staircase Banisters (Left edge & Right edge) matching side colliders
    const drawVerticalRail = (rx, ry, rh) => {
      ctx.fillStyle = Palette.MAHOGANY;
      ctx.fillRect(rx, ry, 5, rh);
      ctx.fillStyle = Palette.GOLD_TRIM;
      ctx.fillRect(rx + 1, ry, 3, 4);
      ctx.fillRect(rx + 1, ry + rh - 4, 3, 4);
    };
    drawVerticalRail(CENTRAL_HALL_BALCONY.leftRailCollider.minX - originX, lsY - 4, lsH + 4);
    drawVerticalRail(CENTRAL_HALL_BALCONY.rightRailCollider.minX - originX, rsY - 4, rsH + 4);

    // 5. Front Balcony Railing (Balusters + Top Rail + Corner Newel Posts) matching railingCollider
    const railX = rail.minX - originX;
    const railY = rail.minY - originY;
    const railW = rail.maxX - rail.minX;
    const railH = rail.maxY - rail.minY;

    // Baluster posts
    ctx.fillStyle = Palette.WOOD_DARK;
    for (let bx = railX + 6; bx < railX + railW - 4; bx += 10) {
      ctx.fillRect(bx, railY + 2, 3, railH - 2);
    }
    // Top mahogany handrail with gold highlight
    ctx.fillStyle = Palette.MAHOGANY;
    ctx.fillRect(railX - 2, railY, railW + 4, 5);
    ctx.fillStyle = Palette.GOLD_TRIM;
    ctx.fillRect(railX - 2, railY, railW + 4, 2);
    // Corner newel posts framing left & right stair openings
    ctx.fillStyle = Palette.MAHOGANY;
    ctx.fillRect(railX - 3, railY - 2, 6, railH + 3);
    ctx.fillRect(railX + railW - 3, railY - 2, 6, railH + 3);
    ctx.fillStyle = Palette.GOLD_BRIGHT;
    ctx.fillRect(railX - 2, railY - 2, 4, 3);
    ctx.fillRect(railX + railW - 2, railY - 2, 4, 3);
  }

  drawWindow(ctx, x, y, w, h) {
    ctx.fillStyle = Palette.MAHOGANY;
    ctx.fillRect(x, y, w, h);
    // Cozy sky
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
    // Window cross
    ctx.fillStyle = Palette.MAHOGANY;
    ctx.fillRect(x + w / 2 - 2, y + 4, 4, h - 8);
    ctx.fillRect(x + 4, y + h / 2 - 2, w - 8, 4);
  }

  drawPhysicalConduit(ctx, x, y, w, h) {
    // Dark metallic foundation
    ctx.fillStyle = '#1a1f26';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = Palette.POP_PHYSICAL;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);

    // Physical layer header
    ctx.fillStyle = Palette.POP_PHYSICAL;
    ctx.font = 'bold 11px Rubik, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('שכבה 1: השכבה הפיזית (Physical Layer) - תווך כבלים, מסוע וביטים (0101)', x + w - 16, y + 18);

    // Conveyor Belt with moving stripes
    const beltY = y + 28;
    const beltH = 26;
    ctx.fillStyle = '#2b333e';
    ctx.fillRect(x + 10, beltY, w - 20, beltH);

    ctx.strokeStyle = '#4f5d6f';
    ctx.lineWidth = 2;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 10, beltY, w - 20, beltH);
    ctx.clip();

    for (let sx = x + 10 - 20 + this.conveyorOffset; sx < x + w; sx += 20) {
      ctx.beginPath();
      ctx.moveTo(sx, beltY);
      ctx.lineTo(sx + 10, beltY + beltH);
      ctx.stroke();
    }
    ctx.restore();

    // Animated glowing digital bits
    const bits = '01001000 01100101 01101100 01110000 01101111 01110010 01110100';
    ctx.fillStyle = `rgba(231, 76, 60, ${0.7 + Math.sin(this.bitPulse) * 0.3})`;
    ctx.font = '10px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`BITS: ${bits}`, x + 20, y + 64);
  }
}
