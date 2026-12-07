/**
 * Packet & Encapsulation Model
 * Implements the 5-layer nested encapsulation stack:
 * Layer 5 (App Payload) -> Layer 4 (Transport Segment) -> Layer 3 (Network IP Packet) -> Layer 2 (Data Link Frame) -> Layer 1 (Physical Bits)
 */

import { Layers, TransportProtocol, PacketState } from '../types/index.js';

export class PacketOrder {
  constructor(id, payload = 'סלט קיסר + המבורגר מדיום', segmentIndex = 1, totalSegments = 2) {
    this.id = id;
    this.state = PacketState.ORDERING;
    this.currentLayer = Layers.APPLICATION;

    // Layer 5 - Application Data
    this.appData = {
      payload: payload,
      clientName: 'מיה (שולחן 4)'
    };

    // Layer 4 - Transport Header
    this.transportHeader = {
      protocol: TransportProtocol.TCP,
      seq: segmentIndex,
      totalSegments: totalSegments,
      requiresAck: true,
      ackReceived: false,
      timeoutSeconds: 8.0,
      timerRemaining: 8.0,
      isTimerActive: false,
      isRetransmission: false
    };

    // Layer 3 - Network Header (End-to-End, NEVER changes during hops!)
    this.networkHeader = {
      srcIP: '192.168.1.10', // Table 1
      dstIP: '10.0.0.1',    // Kitchen / Server
      ttl: 64
    };

    // Layer 2 - Data Link Header (Hop-by-Hop, UPDATES at every router!)
    this.dataLinkHeader = {
      srcMAC: 'AA:11',      // Danny (Waiter)
      dstMAC: 'נתב 1 (R1)',
      crcValid: true,       // Tamper seal / checksum
      isCorrupted: false
    };

    // Layer 1 - Physical Transmission
    this.physicalState = {
      medium: 'רצפת עץ ואבן',
      signalBits: '01001000 01100101',
      speedMultiplier: 1.0
    };

    // Visual Position and Animation in Diorama
    this.x = 180;
    this.y = 380;
    this.targetX = 180;
    this.targetY = 380;
    this.progress = 0; // 0.0 to 1.0 along current leg
    this.currentHop = 'DINING'; // 'DINING' -> 'ROUTER_1' -> 'CENTRAL_HALL' -> 'ROUTER_2' -> 'KITCHEN'
    this.isAckPacket = false;
  }

  /** Encapsulate up to specified layer */
  encapsulate(layer) {
    this.currentLayer = layer;
  }

  /** Update MAC address when passing through a router */
  rewriteMAC(newSrcMAC, newDstMAC) {
    this.dataLinkHeader.srcMAC = newSrcMAC;
    this.dataLinkHeader.dstMAC = newDstMAC;
  }

  /** Corrupt bit/sauce splatter */
  corruptChecksum() {
    this.dataLinkHeader.crcValid = false;
    this.dataLinkHeader.isCorrupted = true;
    this.state = PacketState.CORRUPTED;
  }
}
