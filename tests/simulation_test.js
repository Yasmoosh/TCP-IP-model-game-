/**
 * Automated Verification Suite for Network Chef Simulation
 */

import { PacketOrder } from '../src/simulation/packet.js';
import { Router1, Router2 } from '../src/simulation/router.js';
import { TransportManager } from '../src/simulation/transport.js';
import { FaultEngine } from '../src/simulation/faults.js';
import { ScenarioManager } from '../src/simulation/scenarios.js';
import { PlayerController, STAGE3_ROADBLOCK, HOSTESS_STATION, CENTRAL_HALL_BALCONY } from '../src/simulation/playerController.js';
import { DialogManager } from '../src/renderer/dialogs.js';
import { TilemapRenderer } from '../src/renderer/tilemap.js';
import { displayMode } from '../src/simulation/displayMode.js';
import { audio } from '../src/audio/lofi.js';
import { TourVoiceoverController, TOUR_VOICEOVER_SRC } from '../src/audio/tourVoiceover.js';
import { Layers, TransportProtocol, PacketState, FaultType, Difficulty, ActiveCharacter } from '../src/types/index.js';
import { he } from '../src/locales/he.js';

let passed = 0;
let failed = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`✓ PASS: ${testName}`);
    passed++;
  } else {
    console.error(`✗ FAIL: ${testName}`);
    failed++;
  }
}

console.log('--- RUNNING SIMULATION TESTS ---\n');

// 1. Difficulty & Stage Manager
const sm = new ScenarioManager();
sm.setDifficulty(Difficulty.EASY);
assert(sm.getTotalStages() === 3, 'EASY difficulty has 3 stages');
assert(sm.getCurrentStageInfo().id === 1, 'Stage 1 starts active');
assert(sm.getStageBadgeText().includes('3'), 'Stage badge indicates 3 total stages');

sm.nextStage();
assert(sm.currentStage === 2, 'Advances to stage 2');
sm.nextStage();
assert(sm.currentStage === 3, 'Advances to stage 3');
assert(sm.nextStage() === false, 'Cannot advance past max stage in EASY mode');

sm.setDifficulty(Difficulty.HARD);
assert(sm.getTotalStages() === 5, 'HARD difficulty has 5 stages');

// 2. Keyboard Player Controller & Movement
const pc = new PlayerController();
assert(pc.activeCharacter === ActiveCharacter.DANNY, 'Initial character is Danny');
const initX = pc.getActivePos().x;

pc.keys.right = true;
pc.update(0.1);
assert(pc.getActivePos().x > initX, 'Character moves right on right arrow');
assert(pc.getActivePos().facing === 'right', 'Facing direction updates to right');
pc.keys.right = false;

// Router 1 handoff
pc.setActiveCharacter(ActiveCharacter.NOA);
assert(pc.activeCharacter === ActiveCharacter.NOA, 'Active character switches to Noa');
assert(pc.getActivePos().x >= 320, 'Noa starts inside Room 2 (Central Hall)');

// Waypoint Detection
let waypointTriggered = false;
pc.setWaypoint({
  x: pc.getActivePos().x,
  y: pc.getActivePos().y,
  radius: 30,
  onReached: () => {
    waypointTriggered = true;
  }
});
pc.update(0.01);
assert(waypointTriggered === true, 'Waypoint triggered upon arrival');

// 3. Encapsulation & Packet Order
const pkt = new PacketOrder('test-1', 'סלט קיסר', 1, 2);
assert(pkt.currentLayer === Layers.APPLICATION, 'Initial layer is Application (5)');
assert(pkt.appData.payload === 'סלט קיסר', 'Payload holds original order text');
assert(pkt.networkHeader.srcIP === '192.168.1.10', 'Source IP is Table 1 (192.168.1.10)');
assert(pkt.networkHeader.dstIP === '10.0.0.1', 'Destination IP is Kitchen Server (10.0.0.1)');

// 4. Transport Segmentation
const tm = new TransportManager();
const tcpSegments = tm.createSegments('סלט קיסר + המבורגר מדיום');
assert(tcpSegments.length === 2, 'TCP divides order into 2 segments due to MTU limit');
assert(tcpSegments[0].transportHeader.seq === 1, 'First segment sequence is 1');
assert(tcpSegments[1].transportHeader.seq === 2, 'Second segment sequence is 2');

// 5. Router 1 & 2 MAC Rewriting
const testPkt = tcpSegments[0];
assert(testPkt.dataLinkHeader.srcMAC === 'AA:11', 'Initial MAC is Danny (AA:11)');
Router1.routeHop(testPkt, 'FORWARD');
assert(testPkt.dataLinkHeader.srcMAC.includes('BB:22'), 'Router 1 rewrites MAC to Noa (BB:22)');
Router2.routeHop(testPkt, 'FORWARD');
assert(testPkt.dataLinkHeader.srcMAC.includes('CC:33'), 'Router 2 rewrites MAC to Omer (CC:33)');
assert(testPkt.networkHeader.srcIP === '192.168.1.10', 'Source IP unchanged after routers');
assert(testPkt.networkHeader.dstIP === '10.0.0.1', 'Destination IP unchanged after routers');

// 6. Bit Corruption & CRC Failure
testPkt.corruptChecksum();
assert(testPkt.dataLinkHeader.crcValid === false, 'CRC checksum invalid after sauce splatter');
assert(testPkt.state === PacketState.CORRUPTED, 'Packet state is CORRUPTED');

// 7. Retransmission
const rePkt = tm.retransmit(testPkt);
assert(rePkt.transportHeader.isRetransmission === true, 'Retransmission packet created');

// 8. Dialog Manager FIFO Queue & Typewriter Space Dismiss
const dm = new DialogManager();
let callbackFired = false;
dm.show('השף ברונו', 'גררר! המנה הגיעה!', 750, 215, null, 'bruno', () => {
  callbackFired = true;
});
assert(dm.hasActiveBubble() === true, 'Dialog bubble is active');
assert(dm.activeBubble.speaker === 'השף ברונו', 'Correct speaker on dialog bubble');
for (let i = 0; i < 30; i++) dm.update(0.05);
dm.update(10.0);
assert(dm.hasActiveBubble() === true && dm.activeBubble.currentText === 'גררר! המנה הגיעה!', 'No automatic timeout - bubble persists indefinitely after typing completes');

// Queue second dialogue
dm.show('דני המלצר', 'מיד מגיש לשולחן!', 150, 250, null, 'default');
assert(dm.queue.length === 1, 'Second dialogue queued cleanly without trampling first');

// Space press 1 on a partially typed bubble completes typewriter
const dm2 = new DialogManager();
dm2.show('פליקס', 'הודעה לבדיקת הקלדה', 210, 190, null, 'felix');
dm2.update(0.03);
dm2.dismiss();
assert(dm2.hasActiveBubble() === true && dm2.activeBubble.currentText === dm2.activeBubble.fullText && dm2.activeBubble.charIndex === dm2.activeBubble.fullText.length, 'First Space press completes typewriter effect');

// Space press 2: dismisses first bubble, triggers callback, and displays second bubble
dm.dismiss();
assert(callbackFired === true, 'First bubble onDismiss callback fired on dismissal');
assert(dm.activeBubble !== null && dm.activeBubble.speaker === 'דני המלצר', 'Second queued bubble now active');

// Complete second bubble
dm.dismiss(); // complete text
dm.dismiss(); // dismiss bubble
assert(dm.hasActiveBubble() === false, 'All dialog bubbles dismissed cleanly');

// 8b. DisplayMode Toggle (Restaurant vs Networking) - Unified Clean Room Names
assert(displayMode.isNetworking() === false, 'Default display mode is pure Restaurant');
assert(displayMode.getRoomTitle(1) === 'חדר הסועדים', 'Room 1 uses exact restaurant name: חדר הסועדים');
assert(displayMode.getRoomTitle(2) === 'האולם המרכזי', 'Room 2 uses exact restaurant name: האולם המרכזי');
assert(displayMode.getRoomTitle(3) === 'המטבח הראשי', 'Room 3 uses exact restaurant name: המטבח הראשי');
displayMode.toggle();
assert(displayMode.isNetworking() === true, 'Toggled to Networking mode (TCP/IP)');
assert(displayMode.getRoomTitle(1) === 'הרשת המקומית', 'Room 1 uses exact networking name: הרשת המקומית');
assert(displayMode.getRoomTitle(2) === 'רשת המעבר', 'Room 2 uses exact networking name: רשת המעבר');
assert(displayMode.getRoomTitle(3) === 'שרת היעד', 'Room 3 uses exact networking name: שרת היעד');
assert(
  [1, 2, 3].every(id => !/[()/]/.test(displayMode.getRoomTitle(id))),
  'Networking room titles contain no parentheses or slashes'
);
displayMode.toggle();
assert(displayMode.isNetworking() === false, 'Toggled back to Restaurant mode');
assert(
  [1, 2, 3].every(id => !/[()/]/.test(displayMode.getRoomTitle(id))),
  'Restaurant room titles contain no parentheses or slashes'
);

// 9. Onboarding 3 Tabs Model & Felix 13-Station Guided Tour
assert(he.onboarding.tabs.length === 3, 'Onboarding modal has exactly 3 tabs');
assert(he.onboarding.slides.length === 3, 'Onboarding modal has exactly 3 slides');
assert(he.onboarding.slides[1].text.includes('CTRL'), 'Onboarding slide 2 documents CTRL display mode toggle');
assert(he.tourSteps.length === 13, 'Felix guided tour has exactly 13 stations');
assert(Array.isArray(he.tourVoiceoverCues) && he.tourVoiceoverCues.length === 15, 'Tour voiceover defines all 15 cue timestamps');
assert(he.tourSteps[0].audioStart === 0 && he.tourSteps[0].audioEnd === 22, 'Station 1 maps to 00:00..00:22 (including 00:13 cue)');
assert(he.tourSteps[5].audioStart === 87 && he.tourSteps[5].audioEnd === 106, 'Station 6 maps to 01:27..01:46');
assert(he.tourSteps[12].audioStart === 196 && he.tourSteps[12].audioEnd === null, 'Station 13 maps to 03:16..EOF (including 03:29 cue)');
assert(he.tourSteps[0].text.startsWith('מיאו, שלום וברוכים הבאים'), 'Station 1 text matches Felix welcome script');
assert(he.tourSteps[2].entityId === 'maya' && he.tourSteps[2].text.includes('שולחן ארבע'), 'Station 3 describes Maya at Table 4');
assert(he.tourSteps[12].entityId === 'tour_summary' && he.tourSteps[12].text.includes('מוכנים למשמרת הראשונה?'), 'Station 13 is tour summary');
assert(he.entities.dining_room && he.entities.kitchen && he.entities.maya && he.entities.bruno, 'Entity inspection catalog fully populated');
assert(sm.getStageBadgeText() === 'שלב 1 מתוך 5', 'Stage badge is short: שלב X מתוך Y without long title');

// 9b. Tour Voiceover Controller Synchronization, Seeking & Muting
const mockAudio = {
  src: '',
  preload: 'none',
  readyState: 4,
  currentTime: 0,
  muted: false,
  paused: true,
  playCalls: 0,
  pauseCalls: 0,
  listeners: {},
  addEventListener(ev, fn) { (this.listeners[ev] = this.listeners[ev] || []).push(fn); },
  removeEventListener(ev, fn) { this.listeners[ev] = (this.listeners[ev] || []).filter(f => f !== fn); },
  load() {},
  play() { this.paused = false; this.playCalls++; return Promise.resolve(); },
  pause() { this.paused = true; this.pauseCalls++; }
};
const tv = new TourVoiceoverController(mockAudio);
assert(tv.src === './assets/audio/felix-tour-voiceover.wav' && TOUR_VOICEOVER_SRC === './assets/audio/felix-tour-voiceover.wav', 'Tour voiceover points to local WAV file');
tv.startTour(he.tourSteps[0], 0);
assert(tv.isActive === true && mockAudio.currentTime === 0 && mockAudio.paused === false && mockAudio.playCalls === 1, 'Tour voiceover starts at 00:00 on station 1');
mockAudio.currentTime = 22.1;
assert(tv.checkBoundary() === true && mockAudio.paused === true && tv.isSegmentFinished === true, 'Voiceover pauses cleanly at station 1 end boundary without advancing');
tv.playStation(6, he.tourSteps[6]); // Station 7 (1:46 = 106s)
assert(mockAudio.currentTime === 106 && mockAudio.paused === false, 'Forward navigation seeks to station 7 timestamp (106s)');
mockAudio.currentTime = 118.4;
tv.playStation(5, he.tourSteps[5]); // Back to Station 6 (1:27 = 87s)
assert(mockAudio.currentTime === 87 && mockAudio.paused === false, 'Backward navigation restarts previous station from its original timestamp (87s)');
mockAudio.currentTime = 95.5;
tv.toggleMute();
assert(tv.isMuted === true && mockAudio.muted === true && mockAudio.currentTime === 95.5 && mockAudio.paused === false, 'Muting voiceover sets audio.muted without resetting currentTime or pausing');
tv.playStation(7, he.tourSteps[7]);
assert(tv.isMuted === true && mockAudio.muted === true && mockAudio.currentTime === 131, 'Mute state persists across station transitions');
// Independence between game SFX/music (audio) and Felix voiceover (tourVoiceover)
audio.pauseForTour();
audio.setMuted(true);
assert(audio.isMuted === true && tv.isMuted === true, 'Game audio muted independently');
tv.toggleMute();
assert(tv.isMuted === false && mockAudio.muted === false && audio.isMuted === true, 'Unmuting Felix voiceover leaves game audio muted');
audio.setMuted(false);
assert(audio.isMuted === false && audio.isPlayingMusic === false, 'Unmuting game audio during tour does not start background music while paused for tour');
tv.toggleMute();
assert(tv.isMuted === true && audio.isMuted === false, 'Muting Felix voiceover does not mute game audio');
tv.toggleMute();
audio.resumeAfterTour();
assert(audio.isPausedForTour === false, 'Audio resumes cleanly after tour in Node without window');

// Test LofiAudioEngine with a mock AudioContext (verifies startMusic/stopMusic/playAckBell)
const prevAudioContext = globalThis.AudioContext;
let oscCount = 0;
globalThis.AudioContext = class MockAudioContext {
  constructor() { this.currentTime = 0; this.state = 'running'; this.destination = {}; }
  resume() {}
  createBiquadFilter() { return { type: '', frequency: { setValueAtTime() {} }, Q: { setValueAtTime() {} }, connect() {} }; }
  createGain() { return { gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {} }, connect() {} }; }
  createOscillator() { oscCount++; return { type: '', frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {} }, connect() {}, start() {}, stop() {} }; }
};
audio.ctx = null;
audio.resumeAfterTour();
assert(audio.isPlayingMusic === true && oscCount > 0, 'Audio starts playing chords with AudioContext');
audio.playAckBell();
assert(oscCount > 5, 'Audio playAckBell plays bell tones cleanly');
audio.stopMusic();
audio.ctx = null;
globalThis.AudioContext = prevAudioContext;
mockAudio.currentTime = 138.2;
tv.toggleMute();
assert(tv.isMuted === true && mockAudio.muted === true && mockAudio.currentTime === 138.2, 'Muting at 138.2s keeps currentTime intact');
tv.toggleMute();
assert(tv.isMuted === false && mockAudio.muted === false && mockAudio.currentTime === 138.2, 'Unmuting resumes hearing from current playback position');
tv.stop();
assert(tv.isActive === false && mockAudio.paused === true && mockAudio.currentTime === 0, 'Stopping tour halts voiceover playback completely');

// 10. Multi-Customer & Table Scaling (Maya consistently at Table 4)
assert(Array.isArray(he.customers) && he.customers.length === 5, '5 distinct customers defined in locale');
assert(he.customers[0].id === 'maya' && he.customers[0].tableId === 4, 'Customer 1 is Maya at Table 4');
assert(he.customers[1].id === 'yoav' && he.customers[1].tableId === 2, 'Customer 2 is Yoav at Table 2');
assert(he.customers[2].id === 'dana' && he.customers[2].tableId === 3, 'Customer 3 is Dana at Table 3');
assert(he.customers[3].id === 'lior' && he.customers[3].tableId === 1, 'Customer 4 is Lior at Table 1');
assert(he.customers[4].id === 'itamar' && he.customers[4].tableId === 5, 'Customer 5 is Itamar at Table 5');

const tmRenderer = new TilemapRenderer();
const easyTables = tmRenderer.getTablePositions(3);
assert(easyTables.length === 3, 'Easy mode provides 3 dining tables');
assert(easyTables.some(t => t.id === 4), 'Easy mode renders Table 4 for Maya');
assert(easyTables.every(t => t.tableY >= 250), 'All Easy mode tables are placed in lower seating zone');
assert(easyTables.every(t => typeof t.x === 'number' && !isNaN(t.x) && typeof t.y === 'number' && !isNaN(t.y)), 'All Easy tables have valid x and y numbers');

const hardTables = tmRenderer.getTablePositions(5);
assert(hardTables.length === 5, 'Hard mode provides 5 dining tables');
assert(hardTables.some(t => t.id === 4), 'Hard mode renders Table 4 for Maya');
assert(hardTables.every(t => t.tableY >= 250), 'All Hard mode tables are placed in lower seating zone');
assert(hardTables.every(t => typeof t.x === 'number' && !isNaN(t.x) && typeof t.y === 'number' && !isNaN(t.y)), 'All Hard tables have valid x and y numbers');

// 10b. Solid Furniture Colliders & Interaction Reachability
const easyColliders = tmRenderer.getSolidColliders(3);
const hardColliders = tmRenderer.getSolidColliders(5);
assert(easyColliders.some(c => c.kind === 'table') && easyColliders.some(c => c.kind === 'chair'), 'Dining tables and chairs have solid colliders');
assert(hardColliders.some(c => c.id === 'hostess_desk') && hardColliders.some(c => c.id === 'kitchen_fridge') && hardColliders.some(c => c.id === 'kitchen_oven') && hardColliders.some(c => c.id === 'chef_counter') && hardColliders.some(c => c.id === 'kitchen_sink'), 'Central Hall and Kitchen equipment have solid colliders');

const pcFurn = new PlayerController();
pcFurn.setStaticColliders(hardColliders);
// All table approach points & key stations must not overlap any collider
const allEasyApproachesFree = easyTables.every(t => !pcFurn._findOverlappingCollider(t.approachX, t.approachY, easyColliders));
const allHardApproachesFree = hardTables.every(t => !pcFurn._findOverlappingCollider(t.approachX, t.approachY, hardColliders));
assert(allEasyApproachesFree && allHardApproachesFree, 'All Easy and Hard table approach points are free of collider overlap');
assert(
  !pcFurn._findOverlappingCollider(185, 188, hardColliders) &&
  !pcFurn._findOverlappingCollider(278, 202, hardColliders) &&
  !pcFurn._findOverlappingCollider(315, 270, hardColliders) &&
  !pcFurn._findOverlappingCollider(605, 270, hardColliders) &&
  !pcFurn._findOverlappingCollider(736, 298, hardColliders),
  'All staff & router waypoints are unobstructed by furniture colliders'
);

// Danny cannot walk through Table 4 (104..144 x 258..280) horizontally or diagonally
pcFurn.setActiveCharacter(ActiveCharacter.DANNY);
pcFurn.positions[ActiveCharacter.DANNY] = { x: 148, y: 208, vx: 0, vy: 0, facing: 'down', carryingTray: false };
// Move down directly into Table 4 top edge (table4: minY = 258, centered at x=124)
pcFurn.positions[ActiveCharacter.DANNY].x = 124;
pcFurn.keys.down = true;
for (let i = 0; i < 30; i++) pcFurn.update(0.05, false);
pcFurn.keys.down = false;
assert(pcFurn.getActivePos().y <= 258 - pcFurn.hitbox.bottomOffset + 0.01, 'Danny stops at Table 4 top edge without entering table');

// Diagonal movement slides cleanly along table top without penetrating
const beforeSlideX = pcFurn.getActivePos().x;
pcFurn.keys.down = true;
pcFurn.keys.right = true;
for (let i = 0; i < 12; i++) pcFurn.update(0.05, false);
pcFurn.keys.down = false;
pcFurn.keys.right = false;
assert(pcFurn.getActivePos().x > beforeSlideX && !pcFurn._findOverlappingCollider(pcFurn.getActivePos().x, pcFurn.getActivePos().y, hardColliders), 'Diagonal movement slides smoothly along furniture without penetrating');

// Omer cannot walk through Chef Counter (696..776 x 244..282) or Fridge (844..894)
pcFurn.setActiveCharacter(ActiveCharacter.OMER);
pcFurn.positions[ActiveCharacter.OMER] = { x: 736, y: 298, vx: 0, vy: 0, facing: 'up', carryingTray: true };
pcFurn.keys.up = true;
for (let i = 0; i < 20; i++) pcFurn.update(0.05, false);
pcFurn.keys.up = false;
assert(pcFurn.getActivePos().y >= 282 + pcFurn.hitbox.topOffset - 0.01, 'Omer stops cleanly in front of Chef Pass Counter');

// 11. Stage 3 Corridor Roadblock Collision & Balcony Detour Verification
const pcStage3 = new PlayerController();
pcStage3.setStaticColliders(hardColliders);
pcStage3.setActiveCharacter(ActiveCharacter.NOA);
pcStage3.positions[ActiveCharacter.NOA] = { x: 370, y: 290, vx: 0, vy: 0, facing: 'right', carryingTray: true };
pcStage3.keys.right = true;
for (let i = 0; i < 40; i++) pcStage3.update(0.05, true);
assert(pcStage3.getActivePos().x <= STAGE3_ROADBLOCK.minX, 'Stage 3 roadblock prevents direct horizontal passage');
pcStage3.keys.right = false;

// Attempt to bypass underneath along bottom wall
pcStage3.keys.down = true;
for (let i = 0; i < 30; i++) pcStage3.update(0.05, true);
pcStage3.keys.down = false;
pcStage3.keys.right = true;
for (let i = 0; i < 30; i++) pcStage3.update(0.05, true);
assert(pcStage3.getActivePos().x <= STAGE3_ROADBLOCK.minX, 'Stage 3 roadblock cannot be bypassed underneath');
pcStage3.keys.right = false;

// Detour up over upper balcony and down to Router 2 (with hostess_desk solid collider active!)
pcStage3.keys.up = true;
for (let i = 0; i < 30; i++) pcStage3.update(0.05, true);
pcStage3.keys.up = false;
assert(pcStage3.getActivePos().y < STAGE3_ROADBLOCK.minY, 'Noa can climb to upper balcony above roadblock');
pcStage3.keys.right = true;
for (let i = 0; i < 40; i++) pcStage3.update(0.05, true);
pcStage3.keys.right = false;
assert(pcStage3.getActivePos().x > STAGE3_ROADBLOCK.maxX, 'Noa crosses upper balcony past roadblock without hitting hostess desk');
pcStage3.keys.down = true;
for (let i = 0; i < 20; i++) pcStage3.update(0.05, true);
pcStage3.keys.down = false;
assert(pcStage3.getActivePos().x >= 590 && pcStage3.getActivePos().y >= 240, 'Noa reaches Router 2 zone via upper balcony detour');

// 12. Replay Reset Verification (Difficulty & Fault Reset)
const smReset = new ScenarioManager();
smReset.setDifficulty(Difficulty.HARD);
for (let s = 0; s < 4; s++) smReset.nextStage();
assert(smReset.currentStage === 5 && smReset.nextStage() === false && smReset.gameCompleted === true, 'Completing stage 5 marks game completed');
smReset.setDifficulty(Difficulty.EASY);
assert(smReset.currentStage === 1 && smReset.gameCompleted === false && smReset.getTotalStages() === 3, 'Switching difficulty resets stage to 1 and clears gameCompleted');
const feReset = new FaultEngine();
feReset.isCorridorBlocked = true;
feReset.reset();
assert(feReset.isCorridorBlocked === false && feReset.active === false, 'FaultEngine reset clears Stage 3 corridor block');

// Speech bubble origin verification (Restaurant staff personas)
assert(typeof he.dialogues.danny_gate_rejected === 'string', 'Danny has gate rejection dialogue');
assert(typeof he.dialogues.shira_seal_soiled === 'string', 'Shira has seal soiled alert dialogue');
assert(typeof he.dialogues.danny_retransmit === 'string', 'Danny has retransmit dialogue');

// 13. Chef Bruno Dynamic Order Dialogues per Customer
const brunoByCust = he.dialogues.bruno_success_by_customer;
assert(Boolean(brunoByCust) && Object.keys(brunoByCust).length === 5, 'Bruno has custom dialogues for all 5 customers');
assert(brunoByCust.maya.includes('סלט הקיסר') && brunoByCust.maya.includes('לימונדה') && !brunoByCust.maya.includes('טאבון'), 'Stage 1 Bruno mentions Maya Caesar salad & lemonade without brick oven');
assert(brunoByCust.yoav.includes('פסטה') && brunoByCust.yoav.includes('לחם שום') && !brunoByCust.yoav.includes('טאבון'), 'Stage 2 Bruno mentions Yoav pasta & garlic bread without brick oven');
assert(brunoByCust.dana.includes('המבורגר') && brunoByCust.dana.includes('צ׳יפס') && !brunoByCust.dana.includes('טאבון'), 'Stage 3 Bruno mentions Dana burger & fries without brick oven');
assert(brunoByCust.lior.includes('פנקייק') && brunoByCust.lior.includes('שוקו') && brunoByCust.lior.includes('מחבת'), 'Stage 4 Bruno mentions Lior pancakes & cocoa on pan');
assert(brunoByCust.itamar.includes('ראמן') && brunoByCust.itamar.includes('גיוזה') && !brunoByCust.itamar.includes('טאבון'), 'Stage 5 Bruno mentions Itamar ramen & steamed gyoza without brick oven');

// 14. Unified Hostess Station & Balcony Railing / Staircase Navigation
assert(
  !pcFurn._findOverlappingCollider(HOSTESS_STATION.shira.x, HOSTESS_STATION.shira.y, hardColliders) &&
  hardColliders.some(c => c.id === 'hostess_desk' && c.room === 'dining_room'),
  'Hostess desk is unified with Shira in Dining Room and does not overlap her waypoint'
);
assert(
  !pcFurn._findOverlappingCollider(CENTRAL_HALL_BALCONY.waypoints.leftEntry.x, CENTRAL_HALL_BALCONY.waypoints.leftEntry.y, hardColliders) &&
  !pcFurn._findOverlappingCollider(CENTRAL_HALL_BALCONY.waypoints.leftTop.x, CENTRAL_HALL_BALCONY.waypoints.leftTop.y, hardColliders) &&
  !pcFurn._findOverlappingCollider(CENTRAL_HALL_BALCONY.waypoints.rightTop.x, CENTRAL_HALL_BALCONY.waypoints.rightTop.y, hardColliders) &&
  !pcFurn._findOverlappingCollider(CENTRAL_HALL_BALCONY.waypoints.rightExit.x, CENTRAL_HALL_BALCONY.waypoints.rightExit.y, hardColliders),
  'All balcony staircase waypoints are unobstructed'
);

// Balcony railing blocks direct climb through the middle without using stairs
pcStage3.positions[ActiveCharacter.NOA] = { x: 475, y: 226, vx: 0, vy: 0, facing: 'up', carryingTray: true };
pcStage3.keys.up = true;
for (let i = 0; i < 20; i++) pcStage3.update(0.05, false);
pcStage3.keys.up = false;
assert(pcStage3.getActivePos().y >= CENTRAL_HALL_BALCONY.railingCollider.maxY, 'Balcony front railing prevents bypassing stairs directly from middle floor');

// 15. Hall Signage Visual Order Check (Left: ← מטבח | Right: סועדים →)
const drawnTexts = [];
const mockCtx = {
  direction: 'rtl',
  fillStyle: '',
  strokeStyle: '',
  lineWidth: 1,
  font: '',
  textAlign: '',
  save() {},
  restore() {},
  fillRect() {},
  strokeRect() {},
  fillText(text, x, y) { drawnTexts.push({ text, x, y, direction: this.direction }); }
};
tmRenderer.drawHallSignage(mockCtx, 421, 108, 88, 18);
const leftArrow = drawnTexts.find(t => t.text === '←');
const kitchenWord = drawnTexts.find(t => t.text === 'מטבח');
const diningWord = drawnTexts.find(t => t.text === 'סועדים');
const rightArrow = drawnTexts.find(t => t.text === '→');
assert(
  Boolean(leftArrow && kitchenWord && diningWord && rightArrow) &&
  leftArrow.x < kitchenWord.x && kitchenWord.x < diningWord.x && diningWord.x < rightArrow.x,
  'Hall signage draws ← מטבח on left and סועדים → on right in exact visual order'
);

console.log(`\n--- TEST SUMMARY: ${passed} PASSED, ${failed} FAILED ---`);
if (failed > 0 && typeof process !== 'undefined' && process.exit) process.exit(1);
