/**
 * Transport Layer Logic: TCP & UDP
 * Event-Driven (No annoying background time-based popups while moving!)
 */

import { TransportProtocol, PacketState } from '../types/index.js';
import { PacketOrder } from './packet.js';

export class TransportManager {
  constructor() {
    this.protocol = TransportProtocol.TCP;
    this.activePackets = [];
    this.retransmissionQueue = [];
  }

  setProtocol(proto) {
    this.protocol = proto;
  }

  createSegments(fullOrderText = 'סלט קיסר + המבורגר מדיום') {
    this.activePackets = [];

    if (this.protocol === TransportProtocol.TCP) {
      // Split into 2 segments due to MTU limit
      const seg1 = new PacketOrder('pkt-1', 'מנה 1/2: סלט קיסר', 1, 2);
      seg1.transportHeader.protocol = TransportProtocol.TCP;
      seg1.transportHeader.requiresAck = true;

      const seg2 = new PacketOrder('pkt-2', 'מנה 2/2: המבורגר מדיום', 2, 2);
      seg2.transportHeader.protocol = TransportProtocol.TCP;
      seg2.transportHeader.requiresAck = true;

      this.activePackets = [seg1, seg2];
    } else {
      const udpPkt = new PacketOrder('pkt-udp', fullOrderText, 1, 1);
      udpPkt.transportHeader.protocol = TransportProtocol.UDP;
      udpPkt.transportHeader.requiresAck = false;
      this.activePackets = [udpPkt];
    }

    return this.activePackets;
  }

  receiveAck(seq) {
    const pkt = this.activePackets.find(p => p.transportHeader.seq === seq);
    if (pkt) {
      pkt.transportHeader.ackReceived = true;
      pkt.state = PacketState.COMPLETED;
    }
  }

  retransmit(originalPacket) {
    const rePkt = new PacketOrder(
      `pkt-re-${originalPacket.transportHeader.seq}`,
      originalPacket.appData.payload,
      originalPacket.transportHeader.seq,
      originalPacket.transportHeader.totalSegments
    );
    rePkt.transportHeader.protocol = TransportProtocol.TCP;
    rePkt.transportHeader.isRetransmission = true;
    rePkt.x = 180;
    rePkt.y = 380;
    rePkt.state = PacketState.IN_TRANSIT;
    rePkt.currentHop = 'DINING';

    const idx = this.activePackets.findIndex(p => p.transportHeader.seq === originalPacket.transportHeader.seq);
    if (idx !== -1) {
      this.activePackets[idx] = rePkt;
    } else {
      this.activePackets.push(rePkt);
    }
    return rePkt;
  }
}

export const transport = new TransportManager();
