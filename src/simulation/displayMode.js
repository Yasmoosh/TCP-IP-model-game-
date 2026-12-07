/**
 * Display Mode Manager: Restaurant World vs Networking (TCP/IP) World
 * Toggled via CTRL key or HUD button.
 */

export const DisplayMode = {
  RESTAURANT: 'RESTAURANT',
  NETWORKING: 'NETWORKING'
};

export const ROOM_NAMES = {
  dining_room: {
    restaurant: 'חדר הסועדים',
    networking: 'הרשת המקומית'
  },
  central_hall: {
    restaurant: 'האולם המרכזי',
    networking: 'רשת המעבר'
  },
  kitchen: {
    restaurant: 'המטבח הראשי',
    networking: 'שרת היעד'
  }
};

export class DisplayModeManager {
  constructor() {
    this.mode = DisplayMode.RESTAURANT;
    this.listeners = [];
  }

  isNetworking() {
    return this.mode === DisplayMode.NETWORKING;
  }

  toggle() {
    this.mode = this.mode === DisplayMode.RESTAURANT ? DisplayMode.NETWORKING : DisplayMode.RESTAURANT;
    this.notify();
    return this.mode;
  }

  setMode(newMode) {
    if (this.mode !== newMode) {
      this.mode = newMode;
      this.notify();
    }
  }

  onChange(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    for (const listener of this.listeners) {
      try {
        listener(this.mode);
      } catch (e) {
        console.error('Error in DisplayMode listener:', e);
      }
    }
  }

  getModeLabel() {
    return this.isNetworking() ? 'עולם הרשתות (TCP/IP)' : 'עולם המסעדה';
  }

  getRoomTitle(roomId) {
    const modeKey = this.isNetworking() ? 'networking' : 'restaurant';
    switch (roomId) {
      case 'dining':
      case 'dining_room':
      case 1:
        return ROOM_NAMES.dining_room[modeKey];
      case 'hall':
      case 'central_hall':
      case 2:
        return ROOM_NAMES.central_hall[modeKey];
      case 'kitchen':
      case 3:
        return ROOM_NAMES.kitchen[modeKey];
      default:
        return '';
    }
  }

  getRouterLabel(routerId) {
    const net = this.isNetworking();
    if (routerId === 1 || routerId === 'R1') {
      return net ? 'נתב שער כניסה R1 (192.168.1.1)' : 'שער כניסה למסעדה (נתב 1)';
    }
    if (routerId === 2 || routerId === 'R2') {
      return net ? 'נתב שער יציאה R2 (10.0.0.254)' : 'מעבר שירות למטבח (נתב 2)';
    }
    return '';
  }

  getCharacterName(charKey, macText = '') {
    const net = this.isNetworking();
    const key = String(charKey || '');

    if (key.includes('דני')) {
      return net ? `דני (Host A Agent / MAC: ${macText || 'AA:11'})` : 'דני - מלצר';
    }
    if (key.includes('נועה')) {
      return net ? `נועה (Host B Agent / MAC: ${macText || 'BB:22'})` : 'נועה - מלצרית';
    }
    if (key.includes('עומר')) {
      return net ? `עומר (Host C Agent / MAC: ${macText || 'CC:33'})` : 'עומר - מלצר';
    }
    if (key.includes('פליקס')) {
      return net ? 'פליקס (נתב שער R1 / שכבת תעבורה)' : 'פליקס - אחראי משמרת';
    }
    if (key.includes('שירה')) {
      return net ? 'שירה (נתב ביניים R2 / שכבת רשת IP)' : 'שירה - מארחת';
    }
    if (key.includes('ברונו')) {
      return net ? 'השף ברונו (שרת יעד / 10.0.0.1:80)' : 'השף הדב ברונו';
    }
    if (key.includes('השף')) {
      return net ? 'השף מריו (שכבת היישום HTTP)' : 'השף מריו';
    }
    if (key.includes('איש המגבעת') || key.includes('saboteur')) {
      return net ? 'איש המגבעת (ערוץ משבש / רעש ואובדן)' : 'איש המגבעת האפל';
    }
    return key;
  }

  getCustomerName(name, tableLabel, ip) {
    const net = this.isNetworking();
    if (net) {
      return `${name} [Host: ${ip || '192.168.1.10'}]`;
    }
    return `${name} (${tableLabel})`;
  }

  getSpeakerName(speaker) {
    return this.getCharacterName(speaker);
  }

  getWaypointLabel(wpLabel) {
    if (!wpLabel) return '';
    const net = this.isNetworking();
    if (!net) return wpLabel;

    // Convert common restaurant waypoints to network concepts if in network mode
    if (wpLabel.includes('פליקס')) return 'R1: שער מקומי (Transport Layer)';
    if (wpLabel.includes('שירה')) return 'R2: ניתוב חבילות (Network IP)';
    if (wpLabel.includes('ברונו')) return 'Application Server (10.0.0.1:80)';
    if (wpLabel.includes('נתב 1')) return 'Gateway Router 1';
    if (wpLabel.includes('נתב 2')) return 'Core Router 2';
    if (wpLabel.includes('שולחן')) return 'Client Station (Origin Host)';
    return wpLabel;
  }
}

export const displayMode = new DisplayModeManager();
if (typeof window !== 'undefined') {
  window.__chefDisplayMode = displayMode;
}
