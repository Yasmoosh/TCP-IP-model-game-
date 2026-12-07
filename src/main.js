/**
 * Main Application Orchestrator for Network Chef (רשת-שף)
 * Connects Keyboard Movement, Pure Restaurant Dialogues, Interactive In-Game Tour,
 * Clickable Entity Inspection, and Stage Scenarios.
 */

import { TilemapRenderer } from './renderer/tilemap.js';
import { SpriteRenderer } from './renderer/sprites.js';
import { VisualEffects } from './renderer/effects.js';
import { dialogs } from './renderer/dialogs.js';
import { audio } from './audio/lofi.js';
import { tourVoiceover } from './audio/tourVoiceover.js';
import { hud } from './ui/hud.js';
import { packetXray } from './ui/packetXray.js';
import { modals } from './ui/modals.js';
import { transport } from './simulation/transport.js';
import { faults } from './simulation/faults.js';
import { scenarios } from './simulation/scenarios.js';
import { playerCtrl, STAGE3_ROADBLOCK, HOSTESS_STATION, CENTRAL_HALL_BALCONY } from './simulation/playerController.js';
import { Router1, Router2 } from './simulation/router.js';
import { Layers, PacketState, FaultType, ActiveCharacter } from './types/index.js';
import { he } from './locales/he.js';
import { displayMode } from './simulation/displayMode.js';

class NetworkChefGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');

    this.tilemap = new TilemapRenderer();
    this.sprites = new SpriteRenderer();
    this.effects = new VisualEffects();

    this.baseWidth = 960;
    this.baseHeight = 520;
    this.scale = 1.0;
    this.offsetX = 0;
    this.offsetY = 0;

    this.stations = {
      table1: { x: 89, y: 185, label: 'שולחן 1 (קבלת הזמנה)' },
      table4: { x: 89, y: 185, label: 'שולחן 4 (קבלת הזמנה)' },
      expediter: { x: 185, y: 188, label: 'פליקס (חלוקת מנות)' },
      hostess: { x: HOSTESS_STATION.shira.x, y: HOSTESS_STATION.shira.y, label: 'שירה (רשימת פתק)' },
      router1: { x: 315, y: 270, label: 'נתב 1 (העברת מגש לנועה)' },
      router2: { x: 605, y: 270, label: 'נתב 2 (העברת מגש לעומר)' },
      chef: { x: 742, y: 222, label: 'השף ברונו (בישול המנה)' },
      chefAccess: { x: 736, y: 298, label: 'דלפק השף ברונו (בישול המנה)' }
    };

    this.currentPacket = null;
    this.brunoOrderConfirmedStage = null;
    this.lastTime = performance.now();
    this.isGameRunning = false;

    // Felix Guided Tour State (runs once on first difficulty choice)
    this.hasSeenTour = false;
    this.isTourActive = false;
    this.tourStepIndex = 0;
    this.gameContainer = document.getElementById('game-container');
    this.felixTourOverlay = document.getElementById('felix-tour-overlay');
    this.felixPortraitWrap = document.getElementById('felix-portrait-wrap');
    this.felixDialogueCard = document.getElementById('felix-dialogue-card');
    this.felixTourCanvas = document.getElementById('felix-tour-canvas');
    this.felixTourCtx = this.felixTourCanvas ? this.felixTourCanvas.getContext('2d') : null;
    this.felixTourText = document.getElementById('felix-tour-text');
    this.felixTourCounter = document.getElementById('felix-tour-counter');
    this.felixTourStationTitle = document.getElementById('felix-tour-station-title');
    this.btnTourPrev = document.getElementById('btn-tour-prev');
    this.btnTourNext = document.getElementById('btn-tour-next');
    this.btnTourMute = document.getElementById('btn-tour-mute');
    this.tourMuteIcon = document.getElementById('tour-mute-icon');
    this.tourMuteLabel = document.getElementById('tour-mute-label');
    this.btnTourGameAudio = document.getElementById('btn-tour-game-audio');
    this.tourGameAudioIcon = document.getElementById('tour-game-audio-icon');
    this.tourGameAudioLabel = document.getElementById('tour-game-audio-label');
    this.felixTourAudioAlert = document.getElementById('felix-tour-audio-alert');
    this.felixTourAudioAlertText = document.getElementById('felix-tour-audio-alert-text');
    this.btnTourAudioRetry = document.getElementById('btn-tour-audio-retry');
    this.btnSkipTour = document.getElementById('btn-skip-tour');
  }

  init() {
    this.handleResize();
    window.addEventListener('resize', () => this.handleResize());
    this.ctx.imageSmoothingEnabled = false;

    playerCtrl.init();
    playerCtrl.isInputLocked = true;
    playerCtrl.setStaticColliders(this.tilemap.getSolidColliders(scenarios.getTotalStages()));

    hud.init({
      onOpenDictionary: () => {
        if (!this.isTourActive) {
          modals.openDictionary();
        }
      }
    });

    packetXray.init();

    tourVoiceover.setStatusListener((status) => this.updateTourAudioUI(status));
    audio.onMuteChange((isMuted) => this.updateTourGameAudioUI(isMuted));
    this.updateTourGameAudioUI(audio.isMuted);

    modals.init({
      onStartGame: (chosenDifficulty) => {
        this.resetGameSession(chosenDifficulty);
        if (!this.hasSeenTour) {
          this.startInteractiveTour();
        } else {
          this.isTourActive = false;
          this.isGameRunning = true;
          playerCtrl.isInputLocked = false;
          if (this.felixTourOverlay) this.felixTourOverlay.classList.add('hidden');
          this.startStage(1);
        }
      },
      onFeedbackClosed: () => {
        this.handleFeedbackClosed();
      },
      onNextStage: () => {
        if (scenarios.nextStage()) {
          this.startStage(scenarios.currentStage);
        } else {
          // Return directly to Slide 3 (Difficulty Selection) after finishing Easy or Hard mode
          this.isGameRunning = false;
          this.isTourActive = false;
          if (this.gameContainer) this.gameContainer.classList.remove('tour-active');
          tourVoiceover.stop();
          playerCtrl.isInputLocked = true;
          playerCtrl.clearWaypoint();
          playerCtrl.resetKeys();
          dialogs.clear();
          faults.reset();
          this.effects.clearSplatters();
          modals.openOnboarding(3);
        }
      }
    });

    // Tour Navigation & Control Buttons (centralized handlers shared with keyboard arrows)
    if (this.btnTourPrev) {
      this.btnTourPrev.addEventListener('click', () => {
        this.btnTourPrev.blur();
        this.goToPrevTourStation();
      });
    }

    if (this.btnTourNext) {
      this.btnTourNext.addEventListener('click', () => {
        this.btnTourNext.blur();
        this.goToNextTourStation();
      });
    }

    if (this.btnTourMute) {
      this.btnTourMute.addEventListener('click', () => {
        this.btnTourMute.blur();
        tourVoiceover.toggleMute();
      });
    }

    if (this.btnTourGameAudio) {
      this.btnTourGameAudio.addEventListener('click', () => {
        this.btnTourGameAudio.blur();
        audio.toggleMute();
      });
    }

    if (this.btnTourAudioRetry) {
      this.btnTourAudioRetry.addEventListener('click', () => {
        this.btnTourAudioRetry.blur();
        tourVoiceover.retryCurrentPlayback();
      });
    }

    if (this.btnSkipTour) {
      this.btnSkipTour.addEventListener('click', () => {
        this.btnSkipTour.blur();
        this.endTour();
      });
    }

    // Canvas Mouse Click: Entity Inspection (disabled during tour & dialogue)
    this.canvas.addEventListener('click', (e) => this.handleCanvasClick(e));

    // Keyboard State Machine: Modal -> Felix Guided Tour (ArrowRight/ArrowLeft) -> Active Gameplay Dialogues
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        if (modals.hasOpenModal()) {
          e.preventDefault();
          e.stopPropagation();
          if (!e.repeat) {
            modals.handleConfirmKey();
          }
          return;
        }
      }

      if (this.isTourActive) {
        if (e.code === 'ArrowRight' || e.key === 'ArrowRight') {
          e.preventDefault();
          e.stopPropagation();
          if (!e.repeat) {
            this.goToNextTourStation();
          }
          return;
        }
        if (e.code === 'ArrowLeft' || e.key === 'ArrowLeft') {
          e.preventDefault();
          e.stopPropagation();
          if (!e.repeat) {
            this.goToPrevTourStation();
          }
          return;
        }
        if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'ArrowDown') {
          e.preventDefault();
          return;
        }
        return;
      }

      if (e.code === 'Space') {
        if (e.repeat) {
          e.preventDefault();
          return;
        }
        if (dialogs.dismiss()) {
          e.preventDefault();
        }
      }
    });

    // Toggle Display Mode button listener
    const btnToggleMode = document.getElementById('btn-toggle-display-mode');
    const modeText = document.getElementById('display-mode-text');
    const updateModeUI = () => {
      if (modeText) {
        modeText.textContent = `[CTRL] ${displayMode.getModeLabel()}`;
      }
      if (btnToggleMode) {
        btnToggleMode.classList.toggle('active-mode', displayMode.isNetworking());
      }
    };
    displayMode.onChange(updateModeUI);
    if (btnToggleMode) {
      btnToggleMode.addEventListener('click', () => {
        displayMode.toggle();
      });
    }
    updateModeUI();

    requestAnimationFrame((t) => this.loop(t));
  }

  handleResize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;

    const scaleX = this.canvas.width / this.baseWidth;
    const scaleY = this.canvas.height / this.baseHeight;
    this.scale = Math.min(scaleX, scaleY, 1.4);
    this.offsetX = Math.floor((this.canvas.width - this.baseWidth * this.scale) / 2);
    this.offsetY = Math.floor((this.canvas.height - this.baseHeight * this.scale) / 2);

    if (this.isTourActive) {
      this.syncFelixPortraitSize();
    }
  }

  syncFelixPortraitSize() {
    if (!this.felixDialogueCard || !this.felixPortraitWrap || !this.felixTourCanvas || !this.felixTourCtx) {
      return;
    }
    const cardHeight = Math.round(this.felixDialogueCard.getBoundingClientRect().height);
    if (cardHeight <= 0) return;

    // Keep circle 1:1 and match outer height of the dialogue card exactly
    this.felixPortraitWrap.style.width = `${cardHeight}px`;
    this.felixPortraitWrap.style.height = `${cardHeight}px`;

    if (this.felixTourCanvas.width !== cardHeight || this.felixTourCanvas.height !== cardHeight) {
      this.felixTourCanvas.width = cardHeight;
      this.felixTourCanvas.height = cardHeight;
    }
    this.sprites.drawFelixPortrait(this.felixTourCtx, this.felixTourCanvas.width, this.felixTourCanvas.height);
  }

  resetGameSession(chosenDifficulty) {
    scenarios.setDifficulty(chosenDifficulty);
    faults.reset();
    dialogs.clear();
    this.effects.clearSplatters();
    playerCtrl.clearWaypoint();
    playerCtrl.resetKeys();
    transport.activePackets = [];
    transport.retransmissionQueue = [];
  }

  // --- Felix Guided Tour System (13 Stations + Bidirectional Navigation + Voiceover) ---
  startInteractiveTour() {
    this.hasSeenTour = true;
    this.isTourActive = true;
    this.isGameRunning = false;
    this.tourStepIndex = 0;
    playerCtrl.isInputLocked = true;
    playerCtrl.resetKeys();
    playerCtrl.clearWaypoint();
    dialogs.clear();
    faults.reset();

    // Pause background music during tour so Felix's voiceover is clear (without touching tourVoiceover mute)
    audio.pauseForTour();
    this.updateTourGameAudioUI(audio.isMuted);

    // Place characters at neat visible positions in the restaurant diorama
    playerCtrl.positions[ActiveCharacter.DANNY] = { x: 116, y: 196, vx: 0, vy: 0, facing: 'down', carryingTray: false };
    playerCtrl.positions[ActiveCharacter.NOA] = { x: 370, y: 290, vx: 0, vy: 0, facing: 'right', carryingTray: false };
    playerCtrl.positions[ActiveCharacter.OMER] = { x: 658, y: 296, vx: 0, vy: 0, facing: 'right', carryingTray: false };
    playerCtrl.setActiveCharacter(ActiveCharacter.DANNY);
    playerCtrl.setStaticColliders(this.tilemap.getSolidColliders(scenarios.getTotalStages()));

    // Initial packet for consistency
    const segments = transport.createSegments(he.customers[0].order);
    this.currentPacket = segments[0];
    this.currentPacket.networkHeader.srcIP = he.customers[0].ip;
    packetXray.updatePacket(this.currentPacket);

    if (this.felixTourOverlay) {
      this.felixTourOverlay.classList.remove('hidden');
    }
    if (this.gameContainer) {
      this.gameContainer.classList.add('tour-active');
    }

    hud.setShiftTitle(scenarios.getStageBadgeText());
    hud.setStageDetails({
      goal: 'סיור היכרות מודרך עם פליקס – הכרת רשת המסעדה',
      concept: 'שכבות TCP/IP: יישום, תעבורה, רשת, קישור נתונים ושכבה פיזית',
      action: 'נווטו בין התחנות עם חץ ימינה / שמאלה או כפתורי התיבה'
    });

    this.updateTourStation();
    this.syncFelixPortraitSize();
    requestAnimationFrame(() => {
      if (this.isTourActive) this.syncFelixPortraitSize();
    });
    tourVoiceover.startTour(he.tourSteps[0], 0);
  }

  goToTourStation(index) {
    if (!this.isTourActive) return;
    if (index < 0 || index >= he.tourSteps.length) return;
    this.tourStepIndex = index;
    this.updateTourStation();
    tourVoiceover.playStation(this.tourStepIndex, he.tourSteps[this.tourStepIndex]);
  }

  goToNextTourStation() {
    if (!this.isTourActive) return;
    if (this.tourStepIndex < he.tourSteps.length - 1) {
      this.goToTourStation(this.tourStepIndex + 1);
    } else {
      this.endTour();
    }
  }

  goToPrevTourStation() {
    if (!this.isTourActive) return;
    if (this.tourStepIndex > 0) {
      this.goToTourStation(this.tourStepIndex - 1);
    }
  }

  updateTourStation() {
    const step = he.tourSteps[this.tourStepIndex];
    if (!step) return;
    const total = he.tourSteps.length;
    const isFirst = this.tourStepIndex === 0;
    const isLast = this.tourStepIndex === total - 1;

    if (this.felixTourCounter) {
      this.felixTourCounter.textContent = `תחנה ${this.tourStepIndex + 1} מתוך ${total}`;
    }
    if (this.felixTourStationTitle) {
      this.felixTourStationTitle.textContent = step.targetName;
    }
    if (this.felixTourText) {
      this.felixTourText.textContent = step.text;
      this.felixTourText.scrollTop = 0;
    }
    if (this.btnTourPrev) {
      this.btnTourPrev.disabled = isFirst;
    }
    if (this.btnTourNext) {
      this.btnTourNext.textContent = isLast ? 'סיום הסיור והתחלת המשחק ◀' : 'הבא ◀';
    }
    requestAnimationFrame(() => {
      if (this.isTourActive) this.syncFelixPortraitSize();
    });
  }

  updateTourGameAudioUI(isMuted) {
    if (!this.btnTourGameAudio) return;
    const muted = Boolean(isMuted);
    this.btnTourGameAudio.classList.toggle('is-muted', muted);
    this.btnTourGameAudio.setAttribute('aria-pressed', muted ? 'true' : 'false');
    if (this.tourGameAudioIcon) {
      this.tourGameAudioIcon.textContent = muted ? '🔇' : '🔊';
    }
    if (this.tourGameAudioLabel) {
      this.tourGameAudioLabel.textContent = muted ? 'צלילי משחק מושתקים' : 'צלילי משחק';
    }
  }

  updateTourAudioUI(status) {
    if (this.btnTourMute) {
      const localMuted = Boolean(status && status.isMuted);
      this.btnTourMute.classList.toggle('is-muted', localMuted);
      this.btnTourMute.setAttribute('aria-pressed', localMuted ? 'true' : 'false');
      if (this.tourMuteIcon) {
        this.tourMuteIcon.textContent = localMuted ? '🔇' : '🔊';
      }
      if (this.tourMuteLabel) {
        this.tourMuteLabel.textContent = localMuted ? 'קריינות מושתקת' : 'קריינות פעילה';
      }
    }

    if (this.felixTourAudioAlert) {
      const showAlert = Boolean(status && status.isActive && (status.isAutoplayBlocked || status.hasLoadError));
      this.felixTourAudioAlert.classList.toggle('hidden', !showAlert);
      if (showAlert && this.felixTourAudioAlertText) {
        this.felixTourAudioAlertText.textContent = status.hasLoadError
          ? 'לא ניתן לטעון את קובץ הקריינות.'
          : 'הדפדפן חסם הפעלה אוטומטית של הקריינות.';
      }
      if (this.btnTourAudioRetry) {
        this.btnTourAudioRetry.classList.toggle('hidden', Boolean(status && status.hasLoadError));
      }
    }
  }

  advanceTour() {
    this.goToNextTourStation();
  }

  endTour() {
    tourVoiceover.stop();
    audio.resumeAfterTour();
    this.isTourActive = false;
    this.isGameRunning = true;
    this.tourStepIndex = 0;
    playerCtrl.resetKeys();
    playerCtrl.isInputLocked = false;
    if (this.felixTourOverlay) {
      this.felixTourOverlay.classList.add('hidden');
    }
    if (this.gameContainer) {
      this.gameContainer.classList.remove('tour-active');
    }
    this.startStage(1);
  }

  getTourHighlight(stepIndex) {
    const step = he.tourSteps[stepIndex];
    if (!step) return null;

    const tables = this.tilemap.getTablePositions(scenarios.getTotalStages());
    const mayaTable = tables.find(t => t.id === 4) || tables[0];
    const danny = playerCtrl.positions[ActiveCharacter.DANNY];
    const noa = playerCtrl.positions[ActiveCharacter.NOA];
    const omer = playerCtrl.positions[ActiveCharacter.OMER];

    switch (step.entityId) {
      case 'whole_restaurant':
        return { box: { x: 56, y: 96, w: 848, h: 388 } };
      case 'dining_room':
        return { box: { x: 60, y: 100, w: 260, h: 310 }, label: displayMode.getRoomTitle('dining_room') };
      case 'maya':
        return {
          point: { x: mayaTable.x, y: mayaTable.y - 12, radius: 34 },
          label: 'מיה (שולחן 4)'
        };
      case 'felix':
        return {
          point: { x: this.stations.expediter.x, y: this.stations.expediter.y - 18, radius: 34 },
          label: 'פליקס (שכבת התעבורה)'
        };
      case 'shira':
        return {
          point: { x: this.stations.hostess.x, y: this.stations.hostess.y - 18, radius: 34 },
          callout: { x: this.stations.hostess.x, y: this.stations.hostess.y - 68, text: 'פתק IP: מיה ➔ המטבח', color: '#f39c12' },
          label: 'שירה (שכבת הרשת)'
        };
      case 'danny':
        return {
          point: { x: danny.x, y: danny.y - 16, radius: 32 },
          path: [{ x: danny.x, y: danny.y }, { x: this.stations.router1.x, y: this.stations.router1.y }],
          label: 'דני (MAC: AA:11)'
        };
      case 'router1':
        return {
          box: { x: 315, y: 160, w: 40, h: 250 },
          point: { x: this.stations.router1.x, y: this.stations.router1.y - 10, radius: 36 },
          callout: { x: 335, y: 145, text: 'MAC: AA:11 ➔ BB:22 | IP קבוע', color: '#ffd700' },
          label: 'נתב 1 (R1)'
        };
      case 'central_hall':
        return {
          box: { x: 355, y: 100, w: 260, h: 310 },
          path: [
            { x: 335, y: 270 },
            CENTRAL_HALL_BALCONY.waypoints.leftEntry,
            CENTRAL_HALL_BALCONY.waypoints.leftTop,
            CENTRAL_HALL_BALCONY.waypoints.rightTop,
            CENTRAL_HALL_BALCONY.waypoints.rightExit,
            { x: 605, y: 270 }
          ],
          label: displayMode.getRoomTitle('central_hall')
        };
      case 'noa':
        return {
          point: { x: noa.x, y: noa.y - 16, radius: 32 },
          path: [{ x: noa.x, y: noa.y }, { x: this.stations.router2.x, y: this.stations.router2.y }],
          label: 'נועה (MAC: BB:22)'
        };
      case 'router2':
        return {
          box: { x: 610, y: 160, w: 40, h: 250 },
          point: { x: this.stations.router2.x, y: this.stations.router2.y - 10, radius: 36 },
          callout: { x: 625, y: 145, text: 'MAC: BB:22 ➔ CC:33 | IP קבוע', color: '#ffd700' },
          label: 'נתב 2 (R2)'
        };
      case 'omer':
        return {
          point: { x: omer.x, y: omer.y - 16, radius: 32 },
          path: [{ x: omer.x, y: omer.y }, { x: this.stations.chefAccess.x, y: this.stations.chefAccess.y }],
          label: 'עומר (MAC: CC:33)'
        };
      case 'kitchen':
        return {
          box: { x: 650, y: 100, w: 250, h: 310 },
          point: { x: this.stations.chef.x, y: this.stations.chef.y - 20, radius: 44 },
          label: 'המטבח הראשי והשף ברונו'
        };
      case 'tour_summary':
        return {
          box: { x: 56, y: 96, w: 848, h: 388 },
          path: [
            { x: mayaTable.x, y: mayaTable.y },
            { x: danny.x, y: danny.y },
            { x: this.stations.router1.x, y: this.stations.router1.y },
            { x: noa.x, y: noa.y },
            { x: this.stations.router2.x, y: this.stations.router2.y },
            { x: omer.x, y: omer.y },
            { x: this.stations.chefAccess.x, y: this.stations.chefAccess.y }
          ]
        };
      default:
        return null;
    }
  }

  // --- Click Detection & Inspection ---
  getEntityAt(x, y) {
    // 1. Check characters first (smaller bounding radius)
    const danny = playerCtrl.positions[ActiveCharacter.DANNY];
    if (danny && Math.hypot(x - danny.x, y - (danny.y - 15)) < 30) return 'danny';

    const noa = playerCtrl.positions[ActiveCharacter.NOA];
    if (noa && Math.hypot(x - noa.x, y - (noa.y - 15)) < 30) return 'noa';

    const omer = playerCtrl.positions[ActiveCharacter.OMER];
    if (omer && Math.hypot(x - omer.x, y - (omer.y - 15)) < 30) return 'omer';

    // Check all dining room tables and their seated customers
    const totalStages = scenarios.getTotalStages();
    const tables = this.tilemap.getTablePositions(totalStages);
    for (const table of tables) {
      const tw = table.tableW || 44;
      const th = table.tableH || 24;
      if (Math.hypot(x - table.x, y - (table.y - 15)) < 32 ||
          (x >= table.tableX && x <= table.tableX + tw && y >= table.tableY && y <= table.tableY + th)) {
        const cust = he.customers.find(c => c.tableId === table.id);
        return cust ? cust.id : 'maya';
      }
    }

    if (Math.hypot(x - this.stations.expediter.x, y - (this.stations.expediter.y - 15)) < 35) return 'felix';
    if (Math.hypot(x - this.stations.hostess.x, y - (this.stations.hostess.y - 15)) < 35 ||
        (x >= HOSTESS_STATION.desk.x && x <= HOSTESS_STATION.desk.x + HOSTESS_STATION.desk.w &&
         y >= HOSTESS_STATION.desk.y && y <= HOSTESS_STATION.desk.y + HOSTESS_STATION.desk.h)) {
      return 'shira';
    }
    if (Math.hypot(x - this.stations.chef.x, y - (this.stations.chef.y - 20)) < 45) return 'bruno';

    if (faults.alpha > 0.1 && Math.hypot(x - faults.x, y - (faults.y - 20)) < 35) return 'saboteur';

    // 2. Check Routers
    if (x >= 315 && x <= 355 && y >= 160 && y <= 410) return 'router1';
    if (x >= 610 && x <= 650 && y >= 160 && y <= 410) return 'router2';

    // 3. Check Rooms
    if (x >= 60 && x < 315 && y >= 100 && y <= 410) return 'dining_room';
    if (x >= 355 && x < 610 && y >= 100 && y <= 410) return 'central_hall';
    if (x >= 650 && x <= 900 && y >= 100 && y <= 410) return 'kitchen';

    return null;
  }

  handleCanvasClick(e) {
    // Freeze inspection during Felix's guided tour, open modals, or active speech bubbles
    if (this.isTourActive || !this.isGameRunning || modals.hasOpenModal() || dialogs.hasActiveBubble()) {
      return;
    }

    const rect = this.canvas.getBoundingClientRect();
    const clickX = (e.clientX - rect.left - this.offsetX) / this.scale;
    const clickY = (e.clientY - rect.top - this.offsetY) / this.scale;

    const clickedEntity = this.getEntityAt(clickX, clickY);

    // Normal Gameplay: Clicking any entity opens the Inspection Card!
    if (clickedEntity) {
      modals.showEntityInfo(clickedEntity, false);
    }
  }

  getCustomerForStage(stageIndex) {
    const idx = (stageIndex - 1) % he.customers.length;
    return he.customers[idx];
  }

  getCustomerTablePos(customer) {
    const totalStages = scenarios.getTotalStages();
    const tables = this.tilemap.getTablePositions(totalStages);
    return tables.find(t => t.id === customer.tableId) || tables[0] || { x: 89, y: 185, label: 'שולחן 1' };
  }

  // --- Gameplay Stages ---
  startStage(stageIndex) {
    this.effects.clearSplatters();
    dialogs.clear();
    faults.reset();
    this.brunoOrderConfirmedStage = null;

    const customer = this.getCustomerForStage(stageIndex);
    const tablePos = this.getCustomerTablePos(customer);

    // Register solid furniture colliders for current difficulty
    playerCtrl.setStaticColliders(this.tilemap.getSolidColliders(scenarios.getTotalStages()));

    // Reset character positions (Danny starts in the upper staff zone, unobstructed by seating furniture)
    playerCtrl.positions[ActiveCharacter.DANNY] = {
      x: 116,
      y: 196,
      vx: 0,
      vy: 0,
      facing: 'down',
      carryingTray: false
    };
    playerCtrl.positions[ActiveCharacter.NOA] = { x: 370, y: 290, vx: 0, vy: 0, facing: 'right', carryingTray: false };
    playerCtrl.positions[ActiveCharacter.OMER] = { x: 658, y: 296, vx: 0, vy: 0, facing: 'right', carryingTray: false };
    playerCtrl.setActiveCharacter(ActiveCharacter.DANNY);

    const segments = transport.createSegments(customer.order);
    this.currentPacket = segments[0];
    this.currentPacket.networkHeader.srcIP = customer.ip;
    this.currentPacket.appData.payload = customer.order;
    packetXray.updatePacket(this.currentPacket);

    // Update HUD Badge & Goal Banner
    const info = scenarios.getCurrentStageInfo();
    hud.setShiftTitle(scenarios.getStageBadgeText());
    hud.setStageDetails(info, info.action);

    // Guide Danny to active customer's walkable access spot beside their table
    const targetX = typeof tablePos.approachX === 'number' ? tablePos.approachX : tablePos.x;
    const targetY = typeof tablePos.approachY === 'number' ? tablePos.approachY : tablePos.y;
    playerCtrl.setWaypoint({
      x: targetX,
      y: targetY,
      radius: 32,
      label: `${customer.tableName} - ${customer.name}`,
      onReached: () => this.handleReachedCustomerTable(customer, tablePos)
    });
  }

  // --- Step 1: Customer at Table ---
  handleReachedCustomerTable(customer, tablePos) {
    audio.playTicketSnap();
    const danny = playerCtrl.positions[ActiveCharacter.DANNY];
    danny.carryingTray = true;
    this.currentPacket.encapsulate(Layers.APPLICATION);
    packetXray.updatePacket(this.currentPacket);

    // Pure restaurant dialogue from customer, emanating from customer table position
    dialogs.show(`${customer.name} (${customer.tableName})`, customer.greeting, tablePos.x, tablePos.y, null, 'maya');

    hud.setActionText('הזיזו את דני לפליקס אחראי המשמרת לחלוקת ההזמנה לפתקים');
    playerCtrl.setWaypoint({
      x: this.stations.expediter.x,
      y: this.stations.expediter.y,
      radius: 35,
      label: 'פליקס - חלוקת מנות',
      onReached: () => this.handleReachedExpediter()
    });
  }

  handleReachedTable4() {
    const customer = this.getCustomerForStage(scenarios.currentStage);
    const tablePos = this.getCustomerTablePos(customer);
    this.handleReachedCustomerTable(customer, tablePos);
  }

  // --- Step 2: Felix (Transport Layer) ---
  handleReachedExpediter() {
    audio.playTicketSnap();
    this.currentPacket.encapsulate(Layers.TRANSPORT);
    packetXray.updatePacket(this.currentPacket);

    // Pure restaurant dialogue from Felix
    dialogs.show('פליקס (אחראי משמרת)', he.dialogues.felix_split, this.stations.expediter.x, this.stations.expediter.y, null, 'felix');

    hud.setActionText('הזיזו את דני לשירה המארחת לרשימת פתק המסלול');
    playerCtrl.setWaypoint({
      x: this.stations.hostess.x,
      y: this.stations.hostess.y,
      radius: 35,
      label: 'שירה - פתק מסלול לשף',
      onReached: () => this.handleReachedHostess()
    });
  }

  // --- Step 3: Hostess Shira (Network Layer) ---
  handleReachedHostess() {
    audio.playTicketSnap();
    this.currentPacket.encapsulate(Layers.NETWORK);
    packetXray.updatePacket(this.currentPacket);

    // Pure restaurant dialogue from Shira
    dialogs.show('שירה (המארחת)', he.dialogues.shira_address, this.stations.hostess.x, this.stations.hostess.y, null, 'default');

    if (scenarios.currentStage === 2) {
      // Stage 2 special: Guide Danny toward Router 1, where Saboteur will strike!
      hud.setActionText('הובילו את דני לעבר שער נתב 1...');
      playerCtrl.setWaypoint({
        x: 270,
        y: 270,
        radius: 30,
        label: 'לפני נתב 1',
        onReached: () => {
          // Dark Saboteur pops up in Room 1!
          faults.triggerFault(FaultType.BIT_CORRUPTION, this.currentPacket, {
            onCorrupt: (pkt) => {
              this.effects.addSauceSplatter(270, 270);
              audio.playSplat();
              packetXray.updatePacket(pkt);
            },
            onAfterRetreat: () => {
              const dannyPos = playerCtrl.positions[ActiveCharacter.DANNY];
              dialogs.show('דני המלצר', he.dialogues.danny_sauce, dannyPos.x, dannyPos.y, null, 'default');

              // Router 1 will reject!
      hud.setActionText('רוטב נשפך על פתק ההזמנה! נסו לחצות את נתב 1 ובדקו האם הפתק יעבור');
              playerCtrl.setWaypoint({
                x: this.stations.router1.x,
                y: this.stations.router1.y,
                radius: 30,
                label: 'נתב 1 (בדיקת תקינות ההזמנה)',
                onReached: () => {
                  audio.playBuzzer();
                  this.effects.triggerScreenShake(7);
                  const dPos = playerCtrl.positions[ActiveCharacter.DANNY];
                  // Dialogue strictly from restaurant worker Danny
                  dialogs.show('דני המלצר', he.dialogues.danny_gate_rejected, dPos.x, dPos.y, null, 'default');
                  // Shira calls out from the hostess station, advancing with Space to feedback modal
                  dialogs.show('שירה (המארחת)', he.dialogues.shira_seal_soiled, this.stations.hostess.x, this.stations.hostess.y, null, 'default', () => {
                    modals.showFeedback(FaultType.BIT_CORRUPTION);
                  });
                }
              });
            }
          }, 270, 270);
        }
      });
    } else {
      // Regular: Guide Danny to Router 1 Archway
      hud.setActionText('הובילו את דני לעבר שער נתב 1!');
      playerCtrl.setWaypoint({
        x: this.stations.router1.x,
        y: this.stations.router1.y,
        radius: 30,
        label: 'נתב 1 - שער מעבר',
        onReached: () => this.handleReachedRouter1()
      });
    }
  }

  // --- Step 4: Router 1 Cross & Hand-off to Noa ---
  handleReachedRouter1() {
    Router1.routeHop(this.currentPacket, 'FORWARD');
    audio.playRouterHop();
    packetXray.updatePacket(this.currentPacket);

    // Hand-off
    playerCtrl.positions[ActiveCharacter.DANNY].carryingTray = false;
    playerCtrl.positions[ActiveCharacter.NOA].carryingTray = true;
    playerCtrl.setActiveCharacter(ActiveCharacter.NOA);

    dialogs.show('דני המלצר', he.dialogues.danny_to_noa, this.stations.router1.x - 20, this.stations.router1.y, null, 'default');

    this.executeStageFaultLogic();
  }

  // --- Execute Stage-Specific Fault in Room 2 (Central Hall) ---
  executeStageFaultLogic() {
    const stage = scenarios.currentStage;

    if (stage === 1) {
      // Stage 1: Packet Loss in Central Hall
      hud.setActionText('הזיזו את נועה דרך האולם המרכזי לעבר נתב 2...');
      playerCtrl.setWaypoint({
        x: 450,
        y: 290,
        radius: 30,
        label: 'מרכז האולם',
        onReached: () => {
          // Dark Saboteur physically intrudes and steals the tray!
          faults.triggerFault(FaultType.PACKET_LOSS, this.currentPacket, {
            onLoss: () => {
              this.effects.addSmokePoof(450, 290);
              this.effects.triggerScreenShake(8);
              audio.playBuzzer();
              playerCtrl.positions[ActiveCharacter.NOA].carryingTray = false;
            },
            onAfterRetreat: () => {
              // Felix notices timeout after saboteur retreats into darkness
              dialogs.show('פליקס (אחראי משמרת)', he.dialogues.felix_timeout, this.stations.expediter.x, this.stations.expediter.y, null, 'felix', () => {
                modals.showFeedback(FaultType.PACKET_LOSS);
              });
            }
          }, 450, 290);
        }
      });
    } else if (stage === 3) {
      // Stage 3: Congestion & Dynamic Routing — substantial corridor roadblock requiring upper-balcony detour
      faults.triggerFault(FaultType.CONGESTION, this.currentPacket, {
        onCongest: () => {
          faults.isCorridorBlocked = true;
          this.effects.triggerScreenShake(5);
        },
        onAfterRetreat: () => {
          const noaPos = playerCtrl.positions[ActiveCharacter.NOA];
          dialogs.show('נועה המלצרית', he.dialogues.noa_blocked, noaPos.x, noaPos.y, null, 'default');
        }
      }, 475, 250);

      hud.setActionText('המסדרון המרכזי נחסם במחסום! עלו למעלה דרך המרפסת העליונה ונווטו אל נתב 2');
      playerCtrl.setWaypoint({
        x: this.stations.router2.x,
        y: this.stations.router2.y,
        radius: 30,
        label: 'נתב 2 (דרך המרפסת העליונה)',
        onReached: () => {
          faults.isCorridorBlocked = false;
          dialogs.show('שירה (המארחת)', he.dialogues.shira_bypass_ok, this.stations.hostess.x, this.stations.hostess.y, null, 'default');
          this.handleReachedRouter2();
        }
      });
    } else if (stage === 4) {
      // Stage 4: Duplicate Packet (Hard Mode)
      hud.setActionText('הובילו את נועה לעבר נתב 2 (שימו לב לאיש המגבעת האפל)');
      playerCtrl.setWaypoint({
        x: 450,
        y: 290,
        radius: 30,
        label: 'מרכז האולם',
        onReached: () => {
          faults.triggerFault(FaultType.DUPLICATE, this.currentPacket, {
            onDuplicate: () => {},
            onAfterRetreat: () => {
              dialogs.show('נועה המלצרית', he.dialogues.noa_duplicate, 450, 290, null, 'default');
              playerCtrl.setWaypoint({
                x: this.stations.router2.x,
                y: this.stations.router2.y,
                radius: 30,
                label: 'נתב 2',
                onReached: () => this.handleReachedRouter2()
              });
            }
          }, 450, 290);
        }
      });
    } else if (stage === 5) {
      // Stage 5: Out of Order Delivery (Hard Mode)
      faults.triggerFault(FaultType.REORDER, this.currentPacket, {
        onReorder: () => {},
        onAfterRetreat: () => {
          dialogs.show('נועה המלצרית', he.dialogues.noa_reorder, 450, 290, null, 'default');
          playerCtrl.setWaypoint({
            x: this.stations.router2.x,
            y: this.stations.router2.y,
            radius: 30,
            label: 'נתב 2',
            onReached: () => this.handleReachedRouter2()
          });
        }
      }, 450, 290);
    }
  }

  // --- Router 2 Crossed: Hand-off to Omer in Kitchen ---
  handleReachedRouter2() {
    Router2.routeHop(this.currentPacket, 'FORWARD');
    audio.playRouterHop();
    packetXray.updatePacket(this.currentPacket);

    playerCtrl.positions[ActiveCharacter.NOA].carryingTray = false;
    playerCtrl.positions[ActiveCharacter.OMER].carryingTray = true;
    playerCtrl.setActiveCharacter(ActiveCharacter.OMER);

    dialogs.show('נועה המלצרית', he.dialogues.noa_to_omer, this.stations.router2.x - 20, this.stations.router2.y, null, 'default');

    hud.setActionText('הובילו את עומר אל השף ברונו למסירת פתק ההזמנה');
    playerCtrl.setWaypoint({
      x: this.stations.chefAccess.x,
      y: this.stations.chefAccess.y,
      radius: 34,
      label: 'שף ברונו (מסירת הזמנה)',
      onReached: () => this.handleReachedChef()
    });
  }

  getBrunoOrderDialogue(customer = this.getCustomerForStage(scenarios.currentStage)) {
    const byCustomer = he.dialogues.bruno_success_by_customer || {};
    if (customer && customer.id && byCustomer[customer.id]) {
      return byCustomer[customer.id];
    }
    if (customer && customer.name && customer.order) {
      return `גררר! ההזמנה של ${customer.name} (${customer.order}) הגיעה! מיד מתחיל בהכנה!`;
    }
    return he.dialogues.bruno_success;
  }

  showBrunoOrderReadyDialogue() {
    const stage = scenarios.currentStage;
    if (this.brunoOrderConfirmedStage === stage) {
      return;
    }
    this.brunoOrderConfirmedStage = stage;

    const customer = this.getCustomerForStage(stage);
    const dialogueText = this.getBrunoOrderDialogue(customer);
    dialogs.show('השף ברונו', dialogueText, this.stations.chef.x, this.stations.chef.y, null, 'bruno', () => {
      const isFinal = stage >= scenarios.getTotalStages();
      modals.showStageCompleted(stage, scenarios.getTotalStages(), isFinal);
    });
  }

  // --- Chef Bruno Reached ---
  handleReachedChef() {
    audio.playAckBell();
    this.currentPacket.state = PacketState.COOKING;
    transport.receiveAck(this.currentPacket.transportHeader.seq);
    playerCtrl.positions[ActiveCharacter.OMER].carryingTray = false;
    packetXray.updatePacket(this.currentPacket);

    if (scenarios.currentStage === 4) {
      dialogs.show('השף ברונו', he.dialogues.bruno_duplicate_drop, this.stations.chef.x, this.stations.chef.y, null, 'bruno', () => {
        modals.showFeedback(FaultType.DUPLICATE);
      });
      return;
    } else if (scenarios.currentStage === 5) {
      dialogs.show('השף ברונו', he.dialogues.bruno_reorder_buffer, this.stations.chef.x, this.stations.chef.y, null, 'bruno', () => {
        modals.showFeedback(FaultType.REORDER);
      });
      return;
    }

    // Success dialogue tailored to active customer's full order - advance with Space to stage completed modal
    this.showBrunoOrderReadyDialogue();
  }

  // --- Handle Feedback Modal Closed ---
  handleFeedbackClosed() {
    const stage = scenarios.currentStage;

    if (stage === 1) {
      hud.setActionText('עותק חדש של ההזמנה יוצא! השליטה חוזרת לדני לשליחת הפתק');
      playerCtrl.setActiveCharacter(ActiveCharacter.DANNY);
      playerCtrl.positions[ActiveCharacter.DANNY].carryingTray = true;

      this.currentPacket = transport.retransmit(this.currentPacket);
      packetXray.updatePacket(this.currentPacket);

      const dannyPos = playerCtrl.positions[ActiveCharacter.DANNY];
      dialogs.show('דני המלצר', he.dialogues.danny_retransmit, dannyPos.x, dannyPos.y, null, 'default');

      playerCtrl.setWaypoint({
        x: this.stations.router1.x,
        y: this.stations.router1.y,
        radius: 30,
        label: 'נתב 1 (עותק חדש)',
        onReached: () => {
          Router1.routeHop(this.currentPacket, 'FORWARD');
          audio.playRouterHop();
          packetXray.updatePacket(this.currentPacket);

          playerCtrl.positions[ActiveCharacter.DANNY].carryingTray = false;
          playerCtrl.positions[ActiveCharacter.NOA].carryingTray = true;
          playerCtrl.setActiveCharacter(ActiveCharacter.NOA);

          hud.setActionText('פתק ההזמנה החלופי עובר חלק באולם! המשיכו במקלדת אל נתב 2');
          playerCtrl.setWaypoint({
            x: this.stations.router2.x,
            y: this.stations.router2.y,
            radius: 30,
            label: 'נתב 2',
            onReached: () => this.handleReachedRouter2()
          });
        }
      });
    } else if (stage === 2) {
      hud.setActionText('פתק ההזמנה הוכתם ברוטב! חזרו לשירה המארחת להנפקת פתק נקי וחדש');

      playerCtrl.setWaypoint({
        x: this.stations.hostess.x,
        y: this.stations.hostess.y,
        radius: 35,
        label: 'שירה - הנפקת פתק נקי',
        onReached: () => {
          audio.playTicketSnap();
          this.currentPacket.dataLinkHeader.crcValid = true;
          this.currentPacket.dataLinkHeader.isCorrupted = false;
          this.effects.clearSplatters();
          packetXray.updatePacket(this.currentPacket);

          dialogs.show('שירה (המארחת)', he.dialogues.shira_clean_seal, this.stations.hostess.x, this.stations.hostess.y, null, 'default');

          hud.setActionText('פתק ההזמנה נקי וקריא! הובילו את דני לעבור את נתב 1');
          playerCtrl.setWaypoint({
            x: this.stations.router1.x,
            y: this.stations.router1.y,
            radius: 30,
            label: 'נתב 1 (מעבר תקין)',
            onReached: () => {
              Router1.routeHop(this.currentPacket, 'FORWARD');
              audio.playRouterHop();
              packetXray.updatePacket(this.currentPacket);

              playerCtrl.positions[ActiveCharacter.DANNY].carryingTray = false;
              playerCtrl.positions[ActiveCharacter.NOA].carryingTray = true;
              playerCtrl.setActiveCharacter(ActiveCharacter.NOA);

              hud.setActionText('ההזמנה תקינה! המשיכו עם נועה לעבר נתב 2');
              playerCtrl.setWaypoint({
                x: this.stations.router2.x,
                y: this.stations.router2.y,
                radius: 30,
                label: 'נתב 2',
                onReached: () => this.handleReachedRouter2()
              });
            }
          });
        }
      });
    } else if (stage === 4 || stage === 5) {
      this.showBrunoOrderReadyDialogue();
    }
  }

  update(dt) {
    this.tilemap.update(dt);
    this.sprites.update(dt);
    this.effects.update(dt);
    dialogs.update(dt);
    faults.update(dt);
    Router1.update(dt);
    Router2.update(dt);

    // Only update movement if game is running and not in tour
    if (this.isGameRunning && !this.isTourActive) {
      const colliders = this.tilemap.getSolidColliders(scenarios.getTotalStages());
      playerCtrl.update(dt, faults.isCorridorBlocked, colliders);
    }
  }

  getDetourPathPoints(fromX, fromY, toX, toY) {
    const { leftEntry, leftTop, rightTop, rightExit } = CENTRAL_HALL_BALCONY.waypoints;
    const { deck, rightStairs } = CENTRAL_HALL_BALCONY;

    if (fromX >= rightStairs.minX && fromY > deck.maxY) {
      return [{ x: fromX, y: fromY }, { x: toX, y: toY }];
    }
    if (fromX >= rightStairs.minX && fromY <= rightStairs.maxY) {
      return [{ x: fromX, y: fromY }, rightExit, { x: toX, y: toY }];
    }
    if (fromY <= deck.maxY) {
      return [{ x: fromX, y: fromY }, rightTop, rightExit, { x: toX, y: toY }];
    }
    return [
      { x: fromX, y: fromY },
      leftEntry,
      leftTop,
      rightTop,
      rightExit,
      { x: toX, y: toY }
    ];
  }

  render() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    const shake = this.effects.getShakeOffset();
    this.ctx.save();
    this.ctx.translate(this.offsetX + shake.x, this.offsetY + shake.y);
    this.ctx.scale(this.scale, this.scale);

    // 1. Draw Dollhouse Tilemap (Passing totalStages so it draws 3 or 5 dining tables)
    const totalStages = scenarios.getTotalStages();
    this.tilemap.draw(this.ctx, this.baseWidth, this.baseHeight, totalStages);

    // 2. Draw Corridor Roadblock if active (Stage 3)
    if (faults.isCorridorBlocked) {
      this.effects.drawRoadblock(this.ctx, STAGE3_ROADBLOCK);
    }

    // 3. Draw Visual Effects (Sauce splatters, smoke)
    this.effects.draw(this.ctx);

    // 4. Draw Waypoint Guidance & Trail (During normal gameplay)
    if (!this.isTourActive && playerCtrl.activeWaypoint) {
      const activeCharPos = playerCtrl.getActivePos();
      const useDetourTrail = faults.isCorridorBlocked && playerCtrl.activeCharacter === ActiveCharacter.NOA;
      const trailPoints = useDetourTrail
        ? this.getDetourPathPoints(activeCharPos.x, activeCharPos.y, playerCtrl.activeWaypoint.x, playerCtrl.activeWaypoint.y)
        : null;

      this.effects.drawGuidanceTrail(
        this.ctx,
        activeCharPos.x,
        activeCharPos.y,
        playerCtrl.activeWaypoint.x,
        playerCtrl.activeWaypoint.y,
        trailPoints
      );

      const dynamicLabel = displayMode.getWaypointLabel(playerCtrl.activeWaypoint.label);
      this.effects.drawWaypoint(
        this.ctx,
        playerCtrl.activeWaypoint.x,
        playerCtrl.activeWaypoint.y,
        dynamicLabel
      );
    }

    // 5. Draw Customers at all dining tables (3 in EASY, 5 in HARD)
    const tables = this.tilemap.getTablePositions(totalStages);
    const currentCustomer = this.getCustomerForStage(scenarios.currentStage);

    tables.forEach(table => {
      const cust = he.customers.find(c => c.tableId === table.id) || {
        name: 'סועד',
        shirtColor: '#9b59b6',
        hairColor: '#34495e',
        ip: '192.168.1.10'
      };
      const isCurrent = this.isGameRunning && !this.isTourActive && (cust.tableId === currentCustomer.tableId);
      this.sprites.drawCustomer(
        this.ctx,
        table.x,
        table.y,
        cust.name,
        table.label,
        cust.shirtColor,
        cust.hairColor,
        isCurrent,
        cust.ip
      );
    });

    this.sprites.drawExpediter(this.ctx, this.stations.expediter.x, this.stations.expediter.y, this.currentPacket);
    this.sprites.drawHostess(this.ctx, this.stations.hostess.x, this.stations.hostess.y);
    this.sprites.drawChef(this.ctx, this.stations.chef.x, this.stations.chef.y);

    // 6. Draw Waiters
    const danny = playerCtrl.positions[ActiveCharacter.DANNY];
    this.sprites.drawWaiter(
      this.ctx,
      danny.x,
      danny.y,
      'דני',
      '#2980b9',
      'AA:11',
      this.isGameRunning && !this.isTourActive && playerCtrl.activeCharacter === ActiveCharacter.DANNY,
      danny.facing,
      danny.carryingTray,
      this.currentPacket ? this.currentPacket.dataLinkHeader : null,
      'danny'
    );

    const noa = playerCtrl.positions[ActiveCharacter.NOA];
    this.sprites.drawWaiter(
      this.ctx,
      noa.x,
      noa.y,
      'נועה',
      '#27ae60',
      'BB:22',
      this.isGameRunning && !this.isTourActive && playerCtrl.activeCharacter === ActiveCharacter.NOA,
      noa.facing,
      noa.carryingTray,
      this.currentPacket ? this.currentPacket.dataLinkHeader : null,
      'noa'
    );

    const omer = playerCtrl.positions[ActiveCharacter.OMER];
    this.sprites.drawWaiter(
      this.ctx,
      omer.x,
      omer.y,
      'עומר',
      '#8e44ad',
      'CC:33',
      this.isGameRunning && !this.isTourActive && playerCtrl.activeCharacter === ActiveCharacter.OMER,
      omer.facing,
      omer.carryingTray,
      this.currentPacket ? this.currentPacket.dataLinkHeader : null,
      'omer'
    );

    // 7. Draw "איש המגבעת האפל"
    this.sprites.drawSaboteur(this.ctx, faults.x, faults.y, faults.alpha);

    // 8. If Felix Guided Tour is active, draw visual highlight on the active station!
    if (this.isTourActive) {
      const highlight = this.getTourHighlight(this.tourStepIndex);
      if (highlight) {
        this.effects.drawTourHighlight(this.ctx, highlight);
      }
    }

    // 9. Draw Animal Crossing Speech Bubble on top of everything
    dialogs.draw(this.ctx);

    this.ctx.restore();
  }

  loop(currentTime) {
    const dt = Math.min((currentTime - this.lastTime) / 1000, 0.1);
    this.lastTime = currentTime;

    this.update(dt);
    this.render();

    requestAnimationFrame((t) => this.loop(t));
  }
}

function startChefGameApp() {
  const game = new NetworkChefGame();
  game.init();
  window.__chefGame = game;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startChefGameApp);
} else {
  startChefGameApp();
}
