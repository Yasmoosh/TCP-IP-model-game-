/**
 * Packet X-Ray Modal Controller
 * Displays the 5-layer encapsulation headers in a lightweight, non-intrusive floating modal.
 */

export class PacketXrayController {
  constructor() {
    this.modal = document.getElementById('xray-modal');
    this.btnClose = document.getElementById('btn-close-xray');
    this.btnDone = document.getElementById('btn-xray-done');

    this.payloadEl = document.getElementById('xray-payload');
    this.segmentEl = document.getElementById('xray-segment');
    this.ackStatusEl = document.getElementById('xray-ack-status');
    this.srcIpEl = document.getElementById('xray-src-ip');
    this.srcMacEl = document.getElementById('xray-src-mac');
    this.dstMacEl = document.getElementById('xray-dst-mac');
    this.crcStatusEl = document.getElementById('xray-crc-status');
  }

  init() {
    const closeModal = () => {
      if (this.modal) this.modal.classList.add('hidden');
    };

    if (this.btnClose) this.btnClose.addEventListener('click', closeModal);
    if (this.btnDone) this.btnDone.addEventListener('click', closeModal);
  }

  open() {
    if (this.modal) this.modal.classList.remove('hidden');
  }

  close() {
    if (this.modal) this.modal.classList.add('hidden');
  }

  toggle() {
    if (this.modal) {
      if (this.modal.classList.contains('hidden')) {
        this.open();
      } else {
        this.close();
      }
    }
  }

  updatePacket(packet) {
    if (!packet) return;

    if (this.payloadEl) {
      this.payloadEl.textContent = `"${packet.appData.payload}"`;
    }

    if (this.segmentEl) {
      this.segmentEl.textContent = `מנה ${packet.transportHeader.seq}/${packet.transportHeader.totalSegments} [Seq: ${packet.transportHeader.seq}]`;
    }

    if (this.ackStatusEl) {
      this.ackStatusEl.textContent = packet.transportHeader.ackReceived ? 'אישור ACK התקבל ✓' : 'ממתין לאישור (טיימר פעיל)';
    }

    if (this.srcIpEl && packet.networkHeader) {
      this.srcIpEl.textContent = packet.networkHeader.srcIP;
    }

    if (this.srcMacEl) {
      this.srcMacEl.textContent = packet.dataLinkHeader.srcMAC;
    }

    if (this.dstMacEl) {
      this.dstMacEl.textContent = packet.dataLinkHeader.dstMAC;
    }

    if (this.crcStatusEl) {
      if (packet.dataLinkHeader.crcValid) {
        this.crcStatusEl.textContent = 'תקין ✓';
        this.crcStatusEl.className = 'field-val status-ok';
      } else {
        this.crcStatusEl.textContent = 'פגום! ✕ (רוטב נשפך)';
        this.crcStatusEl.className = 'field-val status-err';
      }
    }
  }
}

export const packetXray = new PacketXrayController();
