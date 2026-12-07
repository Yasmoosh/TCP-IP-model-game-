/**
 * Router & Network Hop Management
 * Models Router 1 and Router 2 connecting the 3 subnets:
 * Subnet 1 (Dining: 192.168.1.x) <-> Router 1 <-> Subnet 2 (Central: 10.0.1.x) <-> Router 2 <-> Subnet 3 (Kitchen: 10.0.0.1)
 */

export class NetworkRouter {
  constructor(id, name, ifaceLeft, ifaceRight) {
    this.id = id;
    this.name = name;
    this.ifaceLeft = ifaceLeft;   // e.g. connected to Subnet 192.168.1.x
    this.ifaceRight = ifaceRight; // e.g. connected to Subnet 10.0.1.x
    this.isFlashing = false;
    this.flashTimer = 0;
  }

  /**
   * Process packet crossing router:
   * Strips incoming Layer 2 Frame, inspects Layer 3 IP, wraps in new Layer 2 Frame for next hop!
   */
  routeHop(packet, direction = 'FORWARD') {
    this.triggerFlash();

    if (this.id === 'ROUTER_1') {
      if (direction === 'FORWARD') {
        // Leaving Dining (Danny AA:11) -> Entering Central Hall (Noa BB:22)
        packet.rewriteMAC('BB:22 (נועה)', 'נתב 2 (R2)');
        packet.currentHop = 'CENTRAL_HALL';
      } else {
        // ACK returning from Central Hall -> Entering Dining
        packet.rewriteMAC('AA:11 (דני)', 'שולחן 4 (מיה)');
        packet.currentHop = 'DINING';
      }
    } else if (this.id === 'ROUTER_2') {
      if (direction === 'FORWARD') {
        // Leaving Central Hall (Noa BB:22) -> Entering Kitchen (Omer CC:33)
        packet.rewriteMAC('CC:33 (עומר)', 'שף ברונו (Server)');
        packet.currentHop = 'KITCHEN';
      } else {
        // ACK returning from Kitchen -> Entering Central Hall
        packet.rewriteMAC('BB:22 (נועה)', 'נתב 1 (R1)');
        packet.currentHop = 'CENTRAL_HALL';
      }
    }

    // Decrement TTL (Time To Live)
    if (packet.networkHeader.ttl > 0) {
      packet.networkHeader.ttl--;
    }

    return true;
  }

  triggerFlash() {
    this.isFlashing = true;
    this.flashTimer = 0.8;
  }

  update(dt) {
    if (this.isFlashing) {
      this.flashTimer -= dt;
      if (this.flashTimer <= 0) {
        this.isFlashing = false;
      }
    }
  }
}

export const Router1 = new NetworkRouter('ROUTER_1', 'נתב 1 (R1)', '192.168.1.1', '10.0.1.1');
export const Router2 = new NetworkRouter('ROUTER_2', 'נתב 2 (R2)', '10.0.1.254', '10.0.0.254');
