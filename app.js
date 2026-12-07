/**
 * רשת-שף: TCP/IP במסעדה | Packet Bistro
 * Bundled standalone application - runs everywhere including file:///
 */
(function() {
'use strict';

// --- MODULE: src/types/index.js ---
/**
 * Type definitions, Enums and Constants for Network Chef
 */

const Layers = {
  APPLICATION: 5,
  TRANSPORT: 4,
  NETWORK: 3,
  DATALINK: 2,
  PHYSICAL: 1
};

const LayerColors = {
  [Layers.APPLICATION]: '#29b6f6',
  [Layers.TRANSPORT]: '#2ecc71',
  [Layers.NETWORK]: '#f39c12',
  [Layers.DATALINK]: '#9b59b6',
  [Layers.PHYSICAL]: '#e74c3c'
};

const TransportProtocol = {
  TCP: 'TCP',
  UDP: 'UDP'
};

const PacketState = {
  ORDERING: 'ORDERING',
  SEGMENTING: 'SEGMENTING',
  ROUTING: 'ROUTING',
  IN_TRANSIT: 'IN_TRANSIT',
  COOKING: 'COOKING',
  ACK_RETURNING: 'ACK_RETURNING',
  COMPLETED: 'COMPLETED',
  DROPPED: 'DROPPED',
  CORRUPTED: 'CORRUPTED'
};

const FaultType = {
  PACKET_LOSS: 'loss',
  BIT_CORRUPTION: 'corrupt',
  DUPLICATE: 'duplicate',
  REORDER: 'reorder',
  CONGESTION: 'congest'
};

const Difficulty = {
  EASY: 'EASY', // 3 stages
  HARD: 'HARD'  // 5 stages
};

const ActiveCharacter = {
  DANNY: 'DANNY',
  NOA: 'NOA',
  OMER: 'OMER'
};

const NodeIDs = {
  TABLE_4: 'TABLE_4',
  EXPEDITER: 'EXPEDITER',
  HOSTESS: 'HOSTESS',
  ROUTER_1: 'ROUTER_1',
  ROUTER_2: 'ROUTER_2',
  CHEF: 'CHEF',
  CONVEYOR: 'CONVEYOR'
};


// --- MODULE: src/simulation/displayMode.js ---
/**
 * Display Mode Manager: Restaurant World vs Networking (TCP/IP) World
 * Toggled via CTRL key or HUD button.
 */

const DisplayMode = {
  RESTAURANT: 'RESTAURANT',
  NETWORKING: 'NETWORKING'
};

const ROOM_NAMES = {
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

class DisplayModeManager {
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

const displayMode = new DisplayModeManager();
if (typeof window !== 'undefined') {
  window.__chefDisplayMode = displayMode;
}


// --- MODULE: src/locales/he.js ---
/**
 * Hebrew Localization Dictionary for Network Chef (רשת-שף)
 * Includes all in-game text, pedagogical explanations, pure restaurant character lines,
 * onboarding guide (3 tabs), entity inspection catalog, 5 distinct customers/tables, and stage scenarios.
 */

const he = {
  appName: 'רשת-שף: TCP/IP במסעדה',

  onboarding: {
    title: 'מדריך היכרות: איך משחקים ברשת-שף',
    tabs: [
      { id: 1, title: 'הרעיון' },
      { id: 2, title: 'מקלדת' },
      { id: 3, title: 'בחירת רמה' }
    ],
    slides: [
      {
        id: 1,
        title: '🍽️ מהי רשת-שף ומה היא מדמה?',
        text: 'ברוכים הבאים לרשת-שף! המשחק מדמה תקשורת מחשבים בעולם האמיתי (מודל 5 השכבות של TCP/IP) למסעדה חיה ושוקקת.\n\nבדיוק כמו שחבילת מידע באינטרנט עוברת מהמחשב שלכם דרך נתבים עד לשרת מרוחק, כך הזמנת אוכל מתחילה מהסועדים, נארזת במגש, עוברת בין מלצרים ושערי מעבר, ומגיעה לשף במטבח הראשי.'
      },
      {
        id: 2,
        title: '⌨️ איך משחקים? שליטה מלאה במקלדת!',
        text: 'במשחק זה אתם מזיזים פיזית את המלצרים בעזרת המקלדת:\n\n• תנועה: מקשי החצים (◀ ▲ ▼ ▶) או מקשי W, A, S, D.\n• הכוונה ויזואלית: על הרצפה תופיע הילת יעד מוזהבת מהבהבת המראה לאן להוביל את המגש.\n• העברת מגש (Hop-by-Hop): בשער כל נתב, תעבירו את המגש למלצר המקומי של החדר הבא והשליטה במקלדת תעבור אליו!\n• החלפת עולם התצוגה: לחצו על מקש CTRL כדי להחליף בין עולם המסעדה לבין עולם הרשתות (TCP/IP). לחיצה נוספת על CTRL תחזיר לעולם המסעדה.\n\n💡 טיפ: במהלך המשחק תוכלו ללחוץ על כל דמות או חדר במסעדה כדי לקבל הסבר מפורט!'
      },
      {
        id: 3,
        title: '🎯 בחירת דרגת קושי למשחק',
        text: 'בחרו את רמת המשחק הרצויה עבורכם להתחלה:\n\n• 🟢 משחק קל: מיועד ללמידה ותרגול ראשוני של עקרונות ה-TCP/IP במסעדה.\n• 🔴 משחק קשה: מיועד לאתגר מוגבר עם מגוון רחב של תרחישים ותקלות תקשורת.'
      }
    ]
  },

  // 5 Distinct Customers & Tables for Stages (3 in EASY, 5 in HARD)
  customers: [
    {
      id: 'maya',
      key: 'maya',
      tableId: 4,
      tableName: 'שולחן 4',
      name: 'מיה',
      shirtColor: '#3498db',
      hairColor: '#5c3116',
      order: 'סלט קיסר פריך + לימונדה קרה',
      ip: '192.168.1.40',
      charType: 'maya',
      greeting: 'היי דני! אני גוועת ברעב. הזמנתי סלט קיסר פריך ולימונדה קרה. תוכל להעביר את ההזמנה למטבח?'
    },
    {
      id: 'yoav',
      key: 'yoav',
      tableId: 2,
      tableName: 'שולחן 2',
      name: 'יואב',
      shirtColor: '#e67e22',
      hairColor: '#2c3e50',
      order: 'פסטה ברוטב עגבניות + לחם שום',
      ip: '192.168.1.20',
      charType: 'default',
      greeting: 'היי דני! רשמתי הזמנה לפסטה ברוטב עגבניות ולחם שום חם. שפתק ההזמנה יגיע נקי וברור לשף!'
    },
    {
      id: 'dana',
      key: 'dana',
      tableId: 3,
      tableName: 'שולחן 3',
      name: 'דנה',
      shirtColor: '#9b59b6',
      hairColor: '#f39c12',
      order: 'המבורגר כפול + צ׳יפס פריך',
      ip: '192.168.1.30',
      charType: 'default',
      greeting: 'שלום דני! אני ממהרת לפגישה, הזמנתי המבורגר כפול וצ׳יפס. תדאגו שההזמנה תעבור מהר!'
    },
    {
      id: 'lior',
      key: 'lior',
      tableId: 1,
      tableName: 'שולחן 1',
      name: 'ליאור',
      shirtColor: '#1abc9c',
      hairColor: '#7f8c8d',
      order: 'פנקייק תותים + שוקו חם',
      ip: '192.168.1.10',
      charType: 'default',
      greeting: 'בוקר טוב דני! הזמנתי פנקייק תותים ושוקו חם. מחכה שההזמנה תיכנס למטבח!'
    },
    {
      id: 'itamar',
      key: 'itamar',
      tableId: 5,
      tableName: 'שולחן 5',
      name: 'איתמר',
      shirtColor: '#e74c3c',
      hairColor: '#34495e',
      order: 'מרק ראמן יפני + גיוזה מאודה',
      ip: '192.168.1.50',
      charType: 'default',
      greeting: 'היי דני! הזמנתי מרק ראמן מהביל ומנת גיוזה. שים לב ששני חלקי ההזמנה יגיעו לשף!'
    }
  ],

  // Felix Guided Tour Stations (13 stations mapped centrally to the 15 voiceover cues)
  tourVoiceoverCues: [
    { time: 0, stationId: 1, cue: 'מיאו, שלום וברוכים הבאים לרשת-שף' },
    { time: 13, stationId: 1, cue: 'בסיור שלנו נעבור בין התחנות' },
    { time: 22, stationId: 2, cue: 'קודם כול נעבור בחדר הסועדים' },
    { time: 36, stationId: 3, cue: 'זאת מיה הלקוחה' },
    { time: 51, stationId: 4, cue: 'וכאן נכנס לתמונה אחראי המשמרת' },
    { time: 71, stationId: 5, cue: 'זאת שירה המארחת' },
    { time: 87, stationId: 6, cue: 'זה דני, המלצר של חדר הסועדים' },
    { time: 106, stationId: 7, cue: 'נתב 1, הגעתם לנתב הראשון' },
    { time: 131, stationId: 8, cue: 'זה האולם המרכזי' },
    { time: 145, stationId: 9, cue: 'זאת נועה' },
    { time: 160, stationId: 10, cue: 'זה נתב 2' },
    { time: 172, stationId: 11, cue: 'זה עומר, המלצר של המטבח' },
    { time: 186, stationId: 12, cue: 'הגענו למטבח הראשי' },
    { time: 196, stationId: 13, cue: 'אז מה למדנו?' },
    { time: 209, stationId: 13, cue: 'הרשת בנויה מכמה שכבות' }
  ],

  tourSteps: [
    {
      id: 1,
      entityId: 'whole_restaurant',
      targetName: 'ברוכים הבאים למסעדה',
      audioStart: 0,
      audioEnd: 22,
      audioCueTimes: [0, 13],
      text: 'מיאו, שלום וברוכים הבאים ל״רשת־שף״! אני פליקס, אחראי המשמרת שלכם. המסעדה הזאת היא בעצם רשת מחשבים בתחפושת: ההזמנה של מיה היא מידע, והמגשים והמסדרונות שלה מדמים את הדרך שבה מידע עובר ברשת.\n\nבסיור שלנו נעבור בין התחנות ונכיר את הדמויות. בכל תחנה אסביר מה קורה במסעדה ואיזה חלק בתקשורת מחשבים היא מייצגת. מוכנים? בואו נתחיל!'
    },
    {
      id: 2,
      entityId: 'dining_room',
      targetName: 'חדר הסועדים',
      audioStart: 22,
      audioEnd: 36,
      audioCueTimes: [22],
      text: 'נתחיל בחדר הסועדים. כל מי שנמצא כאן מחובר לאותה רשת מקומית, כמו מחשבים שמחוברים לאותה רשת בבית הספר או בבית. הם יכולים לתקשר בתוך הרשת, וכדי להגיע לרשת אחרת הם צריכים לעבור דרך נתב.'
    },
    {
      id: 3,
      entityId: 'maya',
      targetName: 'מיה, שכבת היישום',
      audioStart: 36,
      audioEnd: 51,
      audioCueTimes: [36],
      text: 'זאת מיה הלקוחה, היושבת בשולחן ארבע היא מדמה את שכבת היישום. היא בוחרת מה להזמין, כמו שתוכנה יוצרת את המידע שרוצים לשלוח — למשל הודעה או בקשה לאתר. ההזמנה שלה היא המידע המקורי, עוד לפני שמכינים אותו למשלוח ברשת.'
    },
    {
      id: 4,
      entityId: 'felix',
      targetName: 'פליקס, שכבת התעבורה ו־TCP',
      audioStart: 51,
      audioEnd: 71,
      audioCueTimes: [51],
      text: 'וכאן נכנס לתמונה אחראי המשמרת: אני! אם ההזמנה גדולה מדי למגש אחד, אני מחלק אותה לחלקים ומסמן את הסדר שלהם. כך פועלת שכבת התעבורה: TCP מחלק מידע למקטעים, עוזר לו להגיע בצורה אמינה, ועוקב אחרי אישורי קבלה. אם חלק אובד, אפשר לשלוח אותו שוב.'
    },
    {
      id: 5,
      entityId: 'shira',
      targetName: 'שירה, שכבת הרשת ו־IP',
      audioStart: 71,
      audioEnd: 87,
      audioCueTimes: [71],
      text: 'זאת שירה המארחת, היא מדמה את שכבת הרשת ו־IP היא כותבת על פתק מאיפה ההזמנה יצאה ולאן היא צריכה להגיע: ממיה אל המטבח. זה מזכיר את כתובות ה־IP. כתובת המקור וכתובת היעד מלוות את המידע לאורך המסע, והנתבים משתמשים בהן כדי לבחור לאן להעביר אותו.'
    },
    {
      id: 6,
      entityId: 'danny',
      targetName: 'דני, שכבת קישור הנתונים',
      audioStart: 87,
      audioEnd: 106,
      audioCueTimes: [87],
      text: 'זה דני, המלצר של חדר הסועדים. הוא אחראי על קישור הנתונים באזור הראשון. הוא מוביל את המגש בתוך החדר שלו עד לנתב הראשון. כל מלצר עובד במקטע המקומי שלו, כמו שכבת קישור הנתונים שמעבירה מידע בין מכשירים שנמצאים באותו חלק של הרשת. כאן גם משתמשים בכתובות MAC, שמזהות מכשירים במקטע המקומי.'
    },
    {
      id: 7,
      entityId: 'router1',
      targetName: 'נתב 1',
      audioStart: 106,
      audioEnd: 131,
      audioCueTimes: [106],
      text: 'נתב 1, הגעתם לנתב הראשון — השער שמחבר בין חדר הסועדים לאולם המרכזי. הנתב בודק את כתובת ה־IP כדי לבחור לאן המידע צריך להמשיך, ואז מעביר אותו למכשיר הבא ברשת המקומית. המכשיר הבא מזוהה באמצעות כתובת MAC — מעין כתובת של כרטיס הרשת שלו. בכל מעבר בין מקטעי רשת, כתובת ה־MAC של הצעד הבא מתעדכנת; כתובות ה־IP של המקור והיעד נשארות זהות לאורך הדרך.'
    },
    {
      id: 8,
      entityId: 'central_hall',
      targetName: 'האולם המרכזי',
      audioStart: 131,
      audioEnd: 145,
      audioCueTimes: [131],
      text: 'זה האולם המרכזי, אולם זה הוא רשת מעבר שמחברת בין אזורים שונים במסעדה — ממש כמו רשת שמחברת בין כמה רשתות מקומיות. אם מסדרון אחד חסום או עמוס, הנתבים יכולים לחפש מסלול אחר. זה נקרא ניתוב.'
    },
    {
      id: 9,
      entityId: 'noa',
      targetName: 'נועה',
      audioStart: 145,
      audioEnd: 160,
      audioCueTimes: [145],
      text: 'זאת נועה. היא מקבלת את המגש בנתב הראשון ומעבירה אותו דרך האולם המרכזי לנתב הבא. כמו דני, גם נועה אחראית רק למקטע המקומי שלה. לכן, אחרי כל מעבר בין רשתות, יכולה להתחלף כתובת ה־MAC של המידע.'
    },
    {
      id: 10,
      entityId: 'router2',
      targetName: 'נתב 2',
      audioStart: 160,
      audioEnd: 172,
      audioCueTimes: [160],
      text: 'זה נתב 2, השער האחרון לפני המטבח. הוא בודק שוב את כתובת ה־IP ומעביר את המידע למקטע המקומי של המטבח. בכל נתב נבחר הצעד הבא, עד שהמידע מתקרב ליעד שלו.'
    },
    {
      id: 11,
      entityId: 'omer',
      targetName: 'עומר',
      audioStart: 172,
      audioEnd: 186,
      audioCueTimes: [172],
      text: 'זה עומר, המלצר של המטבח. הוא מקבל את המגש מנתב 2 ומעביר אותו עד לשף. זהו המקטע המקומי האחרון בדרך לשרת היעד. גם כאן כתובת ה־MAC מתאימה למכשיר הבא במקטע — במקרה הזה, המטבח.'
    },
    {
      id: 12,
      entityId: 'kitchen',
      targetName: 'המטבח הראשי והשף ברונו',
      audioStart: 186,
      audioEnd: 196,
      audioCueTimes: [186],
      text: 'הגענו למטבח הראשי! השף ברונו הוא השרת שמקבל את הבקשה, מעבד אותה ומכין תגובה. הוא גם יכול לאשר שהמידע הגיע. אחר כך התגובה חוזרת דרך הרשת אל מיה.'
    },
    {
      id: 13,
      entityId: 'tour_summary',
      targetName: 'סיכום הסיור',
      audioStart: 196,
      audioEnd: null,
      audioCueTimes: [196, 209],
      text: 'אז מה למדנו? מיה יוצרת את המידע; אני, פליקס, מחלק אותו ועוזר להעביר אותו בצורה אמינה; שירה מוסיפה את כתובות ה־IP; המלצרים מעבירים אותו בכל מקטע מקומי; והנתבים מחברים בין הרשתות ומכוונים אותו ליעד.\n\nהרשת בנויה מכמה שכבות שעובדות יחד, ממש כמו הצוות במסעדה. עכשיו, אחרי שהכרתם את התחנות, אפשר להתחיל לשחק ולראות מה קורה כשהמידע יוצא לדרך. מוכנים למשמרת הראשונה?'
    }
  ],

  // Clickable Inspection Catalog for all rooms, routers, and characters
  entities: {
    dining_room: {
      title: 'חדר הסועדים',
      category: 'רשת מקומית (Subnet LAN)',
      address: '192.168.1.x',
      icon: '🍷',
      restaurant: 'חדר האוכל החמים והמזמין של המסעדה. כאן הלקוחות יושבים בשולחנות ומזמינים ארוחות טריות.',
      networking: 'מדמה תת-רשת מקומית (Subnet 192.168.1.0/24). כל המחשבים והמלצרים באזור זה מתקשרים ישירות בשכבת קישור הנתונים (Data Link Layer) ללא צורך בניתוב חיצוני.'
    },
    router1: {
      title: 'נתב 1 (Router R1)',
      category: 'שער ברירת מחדל (Default Gateway)',
      address: '192.168.1.1',
      icon: '🔀',
      restaurant: 'קשת אבן מעוצבת המשמשת כשער המעבר בין חדר הסועדים לאולם המרכזי. דני לא רשאי להיכנס לאולם, ולכן מעביר כאן את המגש לנועה.',
      networking: 'נתב רשת שכבה 3 (Layer 3 Router). מפרק את מסגרת ה-Ethernet המקומית של דני, בודק את כתובת ה-IP, ובונה מסגרת חדשה עם ה-MAC של נועה (BB:22) לקראת הדילוג (Hop) הבא.'
    },
    central_hall: {
      title: 'האולם המרכזי',
      category: 'רשת מעבר (Transit Subnet)',
      address: '10.0.1.x',
      icon: '🏛️',
      restaurant: 'אולם מעבר רחב עם מדרגות עץ המובילות למרפסת העליונה ומסוע מגשים. כאן מגשי הזמנות עוברים בין אגפי המסעדה השונים.',
      networking: 'תת-רשת מעבר (Subnet 10.0.1.0/24) המחברת בין נתבים ברשת הליבה (Core / Distribution Network). מאפשרת ניתוב גמיש ונתיבים חלופיים בעת עומס.'
    },
    router2: {
      title: 'נתב 2 (Router R2)',
      category: 'שער כניסה למטבח (Kitchen Gateway)',
      address: '10.0.0.254',
      icon: '🔀',
      restaurant: 'קשת המעבר השנייה בכניסה למטבח הראשי. נועה מעבירה כאן את המגש לעומר, האחראי הבלעדי למטבח.',
      networking: 'נתב שכבה 3 נוסף המקשר בין רשת המעבר לרשת חוות השרתים (Kitchen Subnet). כאן כתובת ה-MAC מתעדכנת לכתובתו של עומר (CC:33).'
    },
    kitchen: {
      title: 'המטבח הראשי',
      category: 'שרת יעד (Destination Server Host)',
      address: 'IP: 10.0.0.1',
      icon: '👨‍🍳',
      restaurant: 'המטבח השוקק עם טאבון האש הלוהט ודלפק הנירוסטה. כאן השף הדב ברונו מקבל את ההזמנות, מכין את המנות ומצלצל בפעמון להודיע שהארוחה מוכנה להגשה לשולחן.',
      networking: 'שרת הקצה (Destination Server) בעל כתובת ה-IP הלוגית הקבועה 10.0.0.1. מעבד את בקשות הלקוחות, מכין את המידע ומחזיר אישורי הגעה (ACK).'
    },
    maya: {
      title: 'מיה (הלקוחה בשולחן 4)',
      category: 'שכבת היישום (Layer 5 - Application)',
      address: '192.168.1.40',
      icon: '👧',
      restaurant: 'סועדת רעבה בשולחן 4 שהזמינה סלט קיסר פריך ולימונדה קרה.',
      networking: 'תוכנת הלקוח (Client Application / Web Browser) המייצרת את המידע הגולמי (Application Payload) בשפה טבעית.'
    },
    yoav: {
      title: 'יואב (הלקוח בשולחן 2)',
      category: 'שכבת היישום (Layer 5 - Application)',
      address: '192.168.1.20',
      icon: '👦',
      restaurant: 'סועד בשולחן 2 שהזמין פסטה ברוטב עגבניות ולחם שום חם.',
      networking: 'תחנת קצה ברשת המקומית המייצרת מידע יישום מבוסס פסטה ורוטב.'
    },
    dana: {
      title: 'דנה (הלקוחה בשולחן 3)',
      category: 'שכבת היישום (Layer 5 - Application)',
      address: '192.168.1.30',
      icon: '👩',
      restaurant: 'סועדת עסקית בשולחן 3 שהזמינה המבורגר כפול וצ׳יפס פריך.',
      networking: 'תחנת קצה המייצרת תעבורת נתונים כבדה וגדולה הדורשת ניתוב יעיל.'
    },
    lior: {
      title: 'ליאור (הלקוח בשולחן 1)',
      category: 'שכבת היישום (Layer 5 - Application)',
      address: '192.168.1.10',
      icon: '👱',
      restaurant: 'סועד בשולחן 1 שהזמין פנקייק תותים ושוקו חם.',
      networking: 'מייצר בקשת שירות המועדת לעיכובים ושכפולים בשכבת התעבורה.'
    },
    itamar: {
      title: 'איתמר (הלקוח בשולחן 5)',
      category: 'שכבת היישום (Layer 5 - Application)',
      address: '192.168.1.50',
      icon: '🧔',
      restaurant: 'סועד בשולחן 5 שהזמין מרק ראמן יפני וגיוזה מאודה.',
      networking: 'מייצר הזמנה המורכבת ממספר חלקים המגיעים למטבח שלא לפי הסדר.'
    },
    felix: {
      title: 'פליקס (אחראי משמרת)',
      category: 'שכבת התעבורה (Layer 4 - Transport / TCP)',
      address: 'בקרת תעבורה ואישורים',
      icon: '🐱',
      restaurant: 'אחראי המשמרת הקפדן. הוא מחלק הזמנה לשני פתקים ממוספרים כשצריך, ומוודא שהמטבח מאשר שכל הפתקים הגיעו בשלום.',
      networking: 'פרוטוקול TCP. אחראי על חלוקה לסגמנטים (Segmentation) לפי גודל MTU/MSS, הקצאת מספרי רצף (Seq Numbers), אישורי הגעה (ACK) ושידור חוזר (Retransmission) בעת אובדן.'
    },
    shira: {
      title: 'שירה (המארחת)',
      category: 'שכבת הרשת (Layer 3 - Network / IP)',
      address: 'ניתוב IP לוגי',
      icon: '👩',
      restaurant: 'המארחת שרושמת על פתק ההזמנה את שולחן הסועד ואת יעד ההזמנה: השף ברונו במטבח הראשי. הפתק מלווה את מגש ההזמנה לאורך הדרך!',
      networking: 'פרוטוקול ה-IP ושכבת הרשת. מצמידה כתובת IP מקור ויעד קבועות מקצה לקצה שאינן משתנות לעולם, וקובעת את נתיב הניתוב הלוגי (Routing).'
    },
    danny: {
      title: 'דני (מלצר חדר הסועדים)',
      category: 'שכבת קישור הנתונים (Layer 2 - Data Link)',
      address: 'MAC: AA:11',
      icon: '🤵',
      restaurant: 'המלצר הנאמן של חדר הסועדים. לוקח את המגש משולחן הלקוח ומוביל אותו בבטחה עד לשער נתב 1.',
      networking: 'מייצג את כתובת ה-MAC של תחנת המוצא במקטע המקומי הראשון (Hop 1). מעביר מסגרת Ethernet עד לשער נתב ברירת המחדל.'
    },
    noa: {
      title: 'נועה (מלצרית האולם המרכזי)',
      category: 'שכבת קישור הנתונים (Layer 2 - Data Link)',
      address: 'MAC: BB:22',
      icon: '🏃‍♀️',
      restaurant: 'מלצרית זריזה האחראית הבלעדית על האולם המרכזי. מקבלת את המגש מדני ורצה איתו אל עבר נתב 2.',
      networking: 'מייצגת כתובת MAC חדשה (Hop 2) ברשת המעבר (Transit Link). ממחישה כיצד כתובות MAC מתחלפות בכל תחנת ניתוב מקומית.'
    },
    omer: {
      title: 'עומר (מלצר המטבח)',
      category: 'שכבת קישור הנתונים (Layer 2 - Data Link)',
      address: 'MAC: CC:33',
      icon: '🧑‍🍳',
      restaurant: 'מלצר המטבח הראשי. מקבל את המגש בשער נתב 2 ומגיש אותו ישירות לידיו של השף ברונו.',
      networking: 'מייצג את כתובת ה-MAC של המקטע המקומי האחרון (Hop 3) המגיש את המסגרת למחשב השרת.'
    },
    bruno: {
      title: 'השף ברונו (מטבח ראשי)',
      category: 'שרת ויישום היעד (Server Application)',
      address: 'IP: 10.0.0.1',
      icon: '🐻',
      restaurant: 'השף הראשי שמכין את המנות בטאבון ומצלצל בפעמון להודיע שהארוחה מוכנה להגשה לשולחן.',
      networking: 'תוכנת השרת (Server Application Daemon). קולטת את החבילות, מאשרת קבלה (ACK), מרכיבה את המידע ומחזירה תגובה ללקוח.'
    },
    saboteur: {
      title: 'איש המגבעת האפל',
      category: 'תקלות ואיומי רשת (Network Faults & Adversary)',
      address: 'Shadow Space',
      icon: '🎩',
      restaurant: 'נבל מסתורי שמגיח מהצללים כדי לחטוף מגשים, לשפוך רוטב עגבניות על פתקי ההזמנות ולחסום מסדרונות!',
      networking: 'מדמה תקלות תקשורת אקראיות או איומי סייבר: אובדן חבילות (Packet Loss), השחתת ביטים (Bit Corruption), עומס תעבורה ושכפול חבילות.'
    }
  },

  // Pure Restaurant Dialogue Strings (100% Persona - Spoken by Restaurant Staff Only)
  dialogues: {
    danny_to_expediter: 'ההזמנה רשומה אצלי! אגש לפליקס שיפצל אותה לפתקים מסודרים.',
    felix_split: 'מיאוו! ההזמנה הזו גדולה מדי לפתק אחד! פיצלתי אותה לשני פתקים ממוספרים (1/2 ו-2/2). קח קודם את פתק 1!',
    shira_address: 'הצמדתי לפתק ההזמנה מדבקת מסלול: משולחן הסועד אל המטבח של השף ברונו. המסלול מוכן, צא לדרך!',
    danny_to_noa: 'נועה, קחי את מגש ההזמנה! האזור שלי נגמר בשער הזה, העבירי את ההזמנה הלאה לעבר המטבח.',
    noa_accept: 'קיבלתי דני! רצה עם פתק ההזמנה דרך האולם אל שער המטבח.',
    saboteur_loss: 'מוחעחעחע! פתק ההזמנה הזה נעלם איתי אל הצללים! השף לעולם לא יקבל אותו!',
    felix_timeout: 'מיאוו! עבר יותר מדי זמן והמטבח לא צלצל לאשר שפתק ההזמנה התקבל! דני, הוצאתי העתק חדש — רוץ שוב!',
    danny_retransmit: 'קיבלתי עותק חדש של פתק ההזמנה! הפעם אעביר אותו מהר אל המטבח.',
    danny_sauce: 'אוי לא! איש המגבעת האפל השפריץ רוטב עגבניות על פתק ההזמנה! הדיו נמרח והשער לא נותן לי לעבור!',
    danny_gate_rejected: 'השער נעול בפניי! השומר בשער פסל את פתק ההזמנה כי הכתמים מטשטשים מה כתוב בו.',
    shira_call_clean: 'דני, אל תנסה להעביר פתק מוכתם! חזור אליי לעמדה כדי שארשום פתק הזמנה חדש ונקי עם כתובת ברורה.',
    shira_seal_soiled: 'דני, אל תנסה להעביר פתק מוכתם! חזור אליי לעמדה כדי שארשום פתק הזמנה חדש ונקי עם כתובת ברורה.',
    shira_clean_seal: 'הנה, העתקתי מחדש את הפרטים לפתק הזמנה נקי ומסודר. עכשיו שער המעבר יאשר לך לעבור!',
    noa_to_omer: 'עומר, קח את מגש ההזמנה! לי אסור להיכנס למטבח, מסור את הפתק ישירות לשף ברונו.',
    noa_blocked: 'המעבר הראשי חסום בארגזים! אעקוף דרך המרפסת העליונה כדי להביא את ההזמנה למטבח.',
    shira_bypass_ok: 'מעולה נועה! המעקף דרך המרפסת פנוי, ההזמנה בדרך הנכונה למטבח.',
    noa_duplicate: 'רגע, איך יש לי פתאום שני פתקי הזמנה זהים לאותו שולחן? אעביר לשף ברונו שיבדוק.',
    bruno_duplicate_drop: 'גררר! פתק הזמנה מספר 1 כבר אצלי על הפס! את העותק הכפול אני זורק לפח כדי לא לבשל פעמיים.',
    noa_reorder: 'מוזר, פתק הזמנה 2/2 הגיע אליי לפני פתק 1/2! אעביר אותו למטבח.',
    bruno_reorder_buffer: 'גררר! קיבלתי קודם את פתק 2/2 של ההזמנה. אני שומר אותו בצד על הדלפק ומחכה לפתק 1/2 כדי להתחיל לבשל יחד!',
    bruno_success: 'גררר! פתק ההזמנה הגיע ברור ותקין! מצלצל בפעמון לאישור קבלה ומתחיל להכין את המנה!',
    bruno_success_by_customer: {
      maya: 'גררר! סלט הקיסר של מיה הגיע בשלום! אני מסדר אותו בצלחת ומוזג לה לימונדה קרה. עוד רגע הכול מוכן!',
      yoav: 'גררר! הפסטה ברוטב העגבניות של יואב הגיעה, ולצדה לחם שום! אני דואג שהפסטה תהיה מוכנה ושהלחם ייצא חם ופריך!',
      dana: 'גררר! ההמבורגר הכפול והצ׳יפס של דנה הגיעו! ההמבורגר על הגריל והצ׳יפס לטיגון. מיד יוצאת מנה משובחת!',
      lior: 'גררר! פנקייק התותים והשוקו החם של ליאור! הפנקייקים על המחבת, והשוקו מתחמם בסיר. בלי טאבון הפעם!',
      itamar: 'גררר! מרק הראמן והגיוזה המאודה של איתמר הגיעו! המרק מתבשל בסיר והגיוזה בסלסילת האידוי. בתיאבון!'
    }
  },

  stages: [
    {
      id: 1,
      title: 'אובדן חבילה (Packet Loss) והתאוששות TCP',
      goal: 'הובילו את ההזמנה משולחן 4 (מיה) אל שף המטבח',
      concept: 'אובדן חבילה (Packet Loss) והתאוששות בעזרת פרוטוקול TCP',
      action: 'השתמשו בחצים או מקשי WASD להזזת דני אל שולחן 4 לקחת את ההזמנה ממיה',
      faultType: 'loss',
      takeaways: [
        {
          title: 'אישור קבלה (ACK) וטיימר:',
          text: 'פליקס (שכבת התעבורה - TCP) עוקב אחר כל פתק שנשלח. אם המטבח לא מאשר קבלה בזמן, המערכת מבינה שהחבילה אבדה.'
        },
        {
          title: 'שידור חוזר (Retransmission):',
          text: 'בזכות האמינות של TCP, פליקס הוציא עותק חדש של פתק ההזמנה כך ששום הזמנה של סועד לא הולכת לאיבוד.'
        }
      ]
    },
    {
      id: 2,
      title: 'שפיכת רוטב ושגיאת בדיקת תקינות (CRC Error)',
      goal: 'הובילו את פתק ההזמנה משולחן 2 (יואב) נקי וקריא אל המטבח',
      concept: 'בדיקת תקינות מסגרת (CRC Checksum) בשכבת קישור הנתונים',
      action: 'הזיזו את דני לשולחן 2 לקבלת ההזמנה מיואב',
      faultType: 'corrupt',
      takeaways: [
        {
          title: 'בדיקת תקינות בשער (CRC Checksum):',
          text: 'שכבת קישור הנתונים בודקת בכל מעבר שההזמנה נקייה ולא השתבשה בדרך (כמו בדיקה שלא נשפך עליה רוטב).'
        },
        {
          title: 'פסילה מיידית של פתק פגום:',
          text: 'שער נתב 1 לא מעביר הלאה פתק מוכתם ולא קריא — פוסלים את המסגרת במקום וחוזרים להנפיק פתק נקי ותקין.'
        }
      ]
    },
    {
      id: 3,
      title: 'חסימת מסדרון וניתוב דינמי (Dynamic Routing)',
      goal: 'הובילו את פתק ההזמנה משולחן 3 (דנה) ועקפו את המחסום',
      concept: 'ניתוב דינמי (Dynamic Routing) ומציאת נתיב עוקף בעת עומס',
      action: 'הובילו את מגש ההזמנה משולחן 3 לעבר נתב 1',
      faultType: 'congest',
      takeaways: [
        {
          title: 'ניתוב דינמי בעת חסימה:',
          text: 'כשהמסדרון הראשי נחסם בארגזים, שכבת הרשת מוצאת מסלול חלופי דרך המרפסת העליונה כדי להגיע ליעד.'
        },
        {
          title: 'כתובת IP קבועה מקצה לקצה:',
          text: 'למרות שנועה שינתה מסלול בתוך האולם, כתובת המקור (שולחן 3) וכתובת היעד (המטבח) שעל הפתק נשארו זהות.'
        }
      ]
    },
    {
      id: 4,
      title: 'שכפול חבילה (Duplicate Packet) וסינון Seq',
      goal: 'העבירו את פתק ההזמנה משולחן 1 (ליאור) למטבח לבדיקת כפילות',
      concept: 'מספרי רצף ב-TCP (Sequence Numbers) וסינון כפילויות',
      action: 'קחו את ההזמנה משולחן 1 והעבירו אותה לשף ברונו',
      faultType: 'duplicate',
      takeaways: [
        {
          title: 'זיהוי כפילויות באמצעות מספר סידורי (Seq):',
          text: 'לכל פתק הזמנה מוצמד מספר סידורי ייחודי. כך השף ברונו זיהה שהגיע אליו עותק כפול של אותו פתק בדיוק.'
        },
        {
          title: 'מניעת ביצוע כפול (De-duplication):',
          text: 'שכבת התעבורה (TCP) זורקת את החבילה הכפולה לפח, כדי שהמטבח לא יבשל בטעות שתי מנות במקום אחת.'
        }
      ]
    },
    {
      id: 5,
      title: 'הגעה שלא לפי הסדר (Out-of-Order Delivery)',
      goal: 'הובילו את פתקי ההזמנה משולחן 5 (איתמר) וסייעו לשף לסדר אותם',
      concept: 'הרכבה מחדש (Reassembly) של מנות שהגיעו בסדר הפוך',
      action: 'קחו את פתקי ההזמנה משולחן 5 והובילו לשף ברונו',
      faultType: 'reorder',
      takeaways: [
        {
          title: 'שמירה בחוצץ זיכרון (Buffer):',
          text: 'כשפתק 2/2 הגיע למטבח לפני פתק 1/2, השף ברונו שמר אותו בצד על הדלפק ולא התחיל לבשל בחצי סדר.'
        },
        {
          title: 'הרכבה מחדש לפי הסדר (Reassembly):',
          text: 'פרוטוקול TCP מסדר את החבילות מחדש לפי מספרי הרצף (1/2 ואז 2/2) לפני העברת ההזמנה המלאה להכנה.'
        }
      ]
    }
  ],

  finalTakeaways: [
    {
      title: 'שיתוף פעולה בין 5 השכבות:',
      text: 'מהסועד (יישום), דרך פליקס (תעבורה), שירה והנתבים (רשת), המלצרים (קישור נתונים) ועד הרצפה והמסוע (פיזית) — כל שכבה אחראית על חלק מוגדר במסע.'
    },
    {
      title: 'תקשורת אמינה גם ברשת משובשת:',
      text: 'גם כשיש אובדן חבילות, שיבושים, חסימות או כפילויות — פרוטוקולי TCP/IP יודעים לזהות, לתקן ולנתב מחדש עד שהמידע מגיע בשלמותו.'
    }
  ],

  layers: {
    5: {
      name: 'שכבת היישום (Application)',
      short: 'יישום',
      role: 'יצירת המידע הגולמי (Payload)',
      analogy: 'הסועדים בשולחנות בוחרים מנה מהתפריט בשפה אנושית ברורה.',
      color: '#29b6f6'
    },
    4: {
      name: 'שכבת התעבורה (Transport)',
      short: 'תעבורה',
      role: 'פיקוח על העברת המידע, חלוקה (Segmentation) ובחירת TCP או UDP',
      analogy: 'אחראי המשמרת (פליקס) מחלק הזמנה גדולה למנות ממוספרות ומפקח על תעבורה.',
      color: '#2ecc71'
    },
    3: {
      name: 'שכבת הרשת (Network)',
      short: 'רשת',
      role: 'הצמדת כתובת IP לוגית מקור ויעד וקביעת מסלול (Routing) בין נתבים',
      analogy: 'שירה המארחת מצמידה מעטפה עם כתובת שולחן המקור וכתובת המטבח. כתובת זו אינה משתנה כלל לאורך המסע!',
      color: '#f39c12'
    },
    2: {
      name: 'שכבת קישור הנתונים (Data Link)',
      short: 'קישור נתונים',
      role: 'העברה מקומית (Hop-by-Hop) עם כתובת MAC ובדיקת תקינות (CRC)',
      analogy: 'המלצרים המקומיים (דני, נועה, עומר) מעבירים את המגש אך ורק בחדר שלהם. בשער כל נתב המלצר מתחלף וכתובת ה-MAC מתעדכנת!',
      color: '#9b59b6'
    },
    1: {
      name: 'השכבה הפיזית (Physical)',
      short: 'פיזית',
      role: 'תשתית החומרה, כבלים וביטים (0 ו-1)',
      analogy: 'רצפת האבן, המסוע המונפש וכבלי התקשורת עליהם המגשים נעים פיזית.',
      color: '#e74c3c'
    }
  },

  feedback: {
    loss: {
      title: 'מה קרה כאן: פתק הזמנה שאבד והועתק מחדש',
      restaurant: 'איש המגבעת האפל חטף את מגש ההזמנה באולם המרכזי! פתק ההזמנה לא הגיע לשף ונעלם בצללים.',
      networking: 'אירע Packet Loss בערוץ התקשורת. פליקס לא קיבל אישור הגעה (ACK) מהמטבח, ולכן שידר את מקטע המידע מחדש (Retransmission) כדי להבטיח אמינות מלאה!',
      keywords: ['Packet Loss', 'Retransmission', 'ACK', 'TCP Reliability']
    },
    corrupt: {
      title: 'מה קרה כאן: פתק הזמנה מוכתם ופסול',
      restaurant: 'איש המגבעת האפל השפריץ רוטב עגבניות על פתק ההזמנה! שומר השער ראה שהדיו נמרח וסירב לקבל אותו. דני חוזר לשירה כדי שתעתיק את פרטי ההזמנה לפתק נקי.',
      networking: 'נפגמו ביטים בתווך הפיזי. שכבת קישור הנתונים (Data Link) מבצעת בדיקת תקינות באמצעות CRC Checksum (בדומה לבדיקה שההזמנה נקייה ולא הוכתמה ברוטב). ברגע שהבדיקה נכשלת, המסגרת (Frame) נפסלת במקום!',
      keywords: ['Bit Error', 'CRC Checksum', 'Data Link Integrity', 'Frame Dropped']
    },
    duplicate: {
      title: 'מה קרה כאן: פתק הזמנה כפול',
      restaurant: 'איש המגבעת האפל שכפל את פתק ההזמנה. השף זיהה שכבר קיבל את פתק מספר 1 והשליך את העותק הכפול כדי לא להכין את אותה הזמנה פעמיים!',
      networking: 'עקב עיכובים ברשת, חבילה עשויה להגיע פעמיים. שכבת התעבורה ב-TCP עוקבת אחר מספרי רצף (Sequence Numbers) ומסננת כפילויות ללא הפרעה ליישום.',
      keywords: ['Duplicate Packet', 'Sequence Number', 'De-duplication', 'TCP']
    },
    reorder: {
      title: 'מה קרה כאן: פתקי הזמנה שהגיעו שלא לפי הסדר',
      restaurant: 'איש המגבעת האפל הפך את כיווני המדרגות. פתק 2/2 הגיע למטבח לפני פתק 1/2! השף הניח אותו על הדלפק עד שהפתק הראשון יגיע.',
      networking: 'חבילות יכולות לנסוע בנתיבים שונים ברשת ולהגיע בסדר הפוך. פרוטוקול TCP שומר חבילות בחוצץ (Buffer) ומרכיב אותן מחדש בדיוק לפי מספרי הרצף.',
      keywords: ['Out-of-Order', 'Reassembly', 'Packet Buffer', 'TCP Sequencing']
    },
    congest: {
      title: 'מה קרה כאן: מסדרון חסום ומעבר בדרך עוקפת',
      restaurant: 'איש המגבעת האפל הציב מחסום עץ במסדרון הראשי. המארחת זיהתה את החסימה והפנתה את המלצר למסלול עוקף דרך המרפסת!',
      networking: 'כאשר נתיב ברשת נחסם עקב עומס או תקלת כבל, נתבים מעדכנים את טבלאות הניתוב שלהם ומפנים תעבורה לנתיב חלופי תקין (Dynamic Routing).',
      keywords: ['Routing Loop', 'Congestion', 'Dynamic Routing', 'Alternate Path']
    }
  }
};


// --- MODULE: src/audio/lofi.js ---
/**
 * Procedural Web Audio Engine: Lofi Chords, 16-Bit SFX & Animal Crossing Style Character Chatter
 */

class LofiAudioEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
    this.isPlayingMusic = false;
    this.isPausedForTour = false;
    this.currentChordIndex = 0;
    this.musicTimer = null;
    this.activeMusicGain = null;
    this.muteListeners = [];

    // Dm9 -> G13 -> Cmaj9 -> Am9
    this.chords = [
      [146.83, 220.00, 261.63, 329.63, 392.00],
      [98.00, 196.00, 246.94, 329.63, 349.23],
      [130.81, 196.00, 246.94, 293.66, 392.00],
      [110.00, 164.81, 220.00, 261.63, 329.63]
    ];
  }

  init() {
    if (!this.ctx) {
      const host = typeof window !== 'undefined' ? window : globalThis;
      const AudioContextClass = host && (host.AudioContext || host.webkitAudioContext);
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  startMusic() {
    this.init();
    if (!this.ctx || this.isPlayingMusic || this.isMuted || this.isPausedForTour) return;
    this.isPlayingMusic = true;
    this.playNextChord();
  }

  stopMusic() {
    this.isPlayingMusic = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.activeMusicGain && this.ctx) {
      try {
        const now = this.ctx.currentTime;
        this.activeMusicGain.gain.cancelScheduledValues(now);
        this.activeMusicGain.gain.setValueAtTime(0.0001, now);
      } catch (e) {
        // Ignore WebAudio state errors
      }
      this.activeMusicGain = null;
    }
  }

  pauseForTour() {
    this.isPausedForTour = true;
    this.stopMusic();
  }

  resumeAfterTour() {
    this.isPausedForTour = false;
    if (!this.isMuted) {
      this.startMusic();
    }
  }

  onMuteChange(listener) {
    if (typeof listener !== 'function') return () => {};
    this.muteListeners.push(listener);
    return () => {
      this.muteListeners = this.muteListeners.filter(l => l !== listener);
    };
  }

  notifyMuteChange() {
    for (const listener of this.muteListeners) {
      try {
        listener(this.isMuted);
      } catch (e) {
        console.error('Error in audio mute listener:', e);
      }
    }
  }

  setMuted(muted) {
    const nextMuted = Boolean(muted);
    if (this.isMuted === nextMuted) return !this.isMuted;
    this.isMuted = nextMuted;
    if (this.isMuted) {
      this.stopMusic();
    } else if (!this.isPausedForTour) {
      this.startMusic();
    }
    this.notifyMuteChange();
    return !this.isMuted;
  }

  toggleMute() {
    return this.setMuted(!this.isMuted);
  }

  playNextChord() {
    if (!this.isPlayingMusic || !this.ctx || this.isMuted) return;

    const chord = this.chords[this.currentChordIndex];
    this.currentChordIndex = (this.currentChordIndex + 1) % this.chords.length;

    const now = this.ctx.currentTime;
    const duration = 2.8;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(650, now);
    filter.Q.setValueAtTime(1.5, now);

    const masterGain = this.ctx.createGain();
    this.activeMusicGain = masterGain;
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.linearRampToValueAtTime(0.07, now + 0.3);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    filter.connect(masterGain);
    masterGain.connect(this.ctx.destination);

    chord.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + (idx * 0.04));

      const noteGain = this.ctx.createGain();
      noteGain.gain.setValueAtTime(0.16, now + (idx * 0.04));
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + duration - 0.2);

      osc.connect(noteGain);
      noteGain.connect(filter);

      osc.start(now + (idx * 0.04));
      osc.stop(now + duration);
    });

    const delayMs = (duration * 0.95) * 1000;
    this.musicTimer = setTimeout(() => {
      this.playNextChord();
    }, delayMs);
  }

  /**
   * Animal Crossing style character voice chatter
   * Plays a series of tiny cute melodic beeps
   */
  playAnimalChatter(characterType = 'default') {
    if (!this.ctx || this.isMuted) return;
    this.init();

    let baseFreq = 420;
    let waveType = 'triangle';

    if (characterType === 'felix') {
      baseFreq = 620; // High cat meow-blips
      waveType = 'sine';
    } else if (characterType === 'bruno') {
      baseFreq = 180; // Deep bear grunt-blips
      waveType = 'triangle';
    } else if (characterType === 'saboteur') {
      baseFreq = 220; // Low rasp
      waveType = 'sawtooth';
    } else if (characterType === 'maya') {
      baseFreq = 540; // Cute girl voice
      waveType = 'sine';
    }

    const now = this.ctx.currentTime;
    const beeps = 3;

    for (let i = 0; i < beeps; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      const randOffset = (Math.random() - 0.5) * 120;
      const freq = Math.max(100, baseFreq + randOffset);

      osc.type = waveType;
      osc.frequency.setValueAtTime(freq, now + i * 0.08);

      gain.gain.setValueAtTime(0.08, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.06);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.06);
    }
  }

  playAckBell() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    [1318.5, 2637.0].forEach((freq) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.8);
    });
  }

  playTicketSnap() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.08);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  playRouterHop() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now + idx * 0.05);
      gain.gain.setValueAtTime(0.07, now + idx * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.12);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + idx * 0.05);
      osc.stop(now + idx * 0.05 + 0.12);
    });
  }

  playSmokePoof() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.35);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.35);
  }

  playSplat() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.linearRampToValueAtTime(140, now + 0.15);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playBuzzer() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(130, now);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  playFanfare() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const notes = [
      { f: 523.25, t: 0.00 },
      { f: 659.25, t: 0.12 },
      { f: 783.99, t: 0.24 },
      { f: 1046.50, t: 0.38 }
    ];
    notes.forEach((n) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      const dur = n.t >= 0.38 ? 0.6 : 0.18;
      gain.gain.setValueAtTime(0.16, now + n.t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + dur);
    });
  }
}

const audio = new LofiAudioEngine();


// --- MODULE: src/audio/tourVoiceover.js ---
/**
 * Felix Guided Tour Voiceover Controller
 * Manages the single continuous WAV recording via HTMLAudioElement using precise station timestamps.
 * Supports forward/backward station seeking, segment end-boundary clamping, local muting without
 * resetting playback position, and autoplay-blocked recovery notices.
 */

const TOUR_VOICEOVER_SRC = './assets/audio/felix-tour-voiceover.wav';

class TourVoiceoverController {
  constructor(audioElement = null) {
    this.src = TOUR_VOICEOVER_SRC;
    this.audio = audioElement || (typeof Audio !== 'undefined' ? new Audio() : null);

    this.isActive = false;
    this.isMuted = false;
    this.globalMuted = false;

    this.currentStationIndex = 0;
    this.currentStartTime = 0;
    this.currentEndTime = null;
    this.isSegmentFinished = false;
    this.isAutoplayBlocked = false;
    this.hasLoadError = false;

    this.playRequestId = 0;
    this._boundaryTimer = null;
    this._pendingMetaHandler = null;
    this._statusListener = null;

    if (this.audio) {
      this.audio.preload = 'auto';
      this.audio.addEventListener('ended', () => this._handleAudioEnded());
      this.audio.addEventListener('error', () => {
        this.hasLoadError = true;
        this._emitStatus();
      });
    }
  }

  setStatusListener(fn) {
    this._statusListener = typeof fn === 'function' ? fn : null;
  }

  preload() {
    if (!this.audio) return;
    if (!this.audio.src) {
      this.audio.src = this.src;
    }
    if (this.audio.readyState === 0 && typeof this.audio.load === 'function') {
      try {
        this.audio.load();
      } catch (e) {
        // Ignore in non-DOM test environments
      }
    }
  }

  setGlobalMuted(_muted) {
    // Kept as a no-op for backward API compatibility; tour voiceover mute is strictly independent of game SFX/music mute.
    this._applyMuteState();
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    this._applyMuteState();
    this._emitStatus();
    return this.isMuted;
  }

  setMuted(muted) {
    this.isMuted = Boolean(muted);
    this._applyMuteState();
    this._emitStatus();
  }

  getEffectiveMuted() {
    return Boolean(this.isMuted);
  }

  _applyMuteState() {
    if (this.audio) {
      this.audio.muted = this.getEffectiveMuted();
    }
  }

  startTour(stepConfig, stationIndex = 0) {
    this.isActive = true;
    this.isAutoplayBlocked = false;
    this.preload();
    this.playStation(stationIndex, stepConfig);
  }

  playStation(stationIndex, stepConfig) {
    if (!stepConfig) return;

    const reqId = ++this.playRequestId;
    this._clearTimersAndPendingMeta();

    this.currentStationIndex = stationIndex;
    this.currentStartTime = typeof stepConfig.audioStart === 'number' ? stepConfig.audioStart : 0;
    this.currentEndTime = typeof stepConfig.audioEnd === 'number' ? stepConfig.audioEnd : null;
    this.isSegmentFinished = false;
    this.isAutoplayBlocked = false;

    if (!this.audio) {
      this._emitStatus();
      return;
    }

    if (!this.audio.src) {
      this.audio.src = this.src;
    }

    try {
      this.audio.pause();
    } catch (e) {
      // Ignore pause errors before load
    }

    this._applyMuteState();

    const seekAndPlay = () => {
      if (reqId !== this.playRequestId || !this.isActive) return;

      try {
        this.audio.currentTime = this.currentStartTime;
      } catch (e) {
        // Ignore if seek not yet available; metadata handler covers unready states
      }

      this._startBoundaryMonitor(reqId);

      let playResult;
      try {
        playResult = this.audio.play();
      } catch (err) {
        this._handlePlayError(reqId, err);
        return;
      }

      if (playResult && typeof playResult.then === 'function') {
        playResult.then(
          () => {
            if (reqId !== this.playRequestId || !this.isActive) return;
            this.isAutoplayBlocked = false;
            this._emitStatus();
          },
          (err) => {
            this._handlePlayError(reqId, err);
          }
        );
      } else {
        this._emitStatus();
      }
    };

    if (this.audio.readyState >= 1) {
      seekAndPlay();
    } else {
      this._pendingMetaHandler = () => {
        this._pendingMetaHandler = null;
        seekAndPlay();
      };
      this.audio.addEventListener('loadedmetadata', this._pendingMetaHandler, { once: true });
      if (typeof this.audio.load === 'function') {
        try {
          this.audio.load();
        } catch (e) {
          // Ignore
        }
      }
    }

    this._emitStatus();
  }

  retryCurrentPlayback() {
    if (!this.isActive || !this.audio) return;
    const reqId = ++this.playRequestId;
    this.isAutoplayBlocked = false;
    this._applyMuteState();
    this._startBoundaryMonitor(reqId);
    try {
      const p = this.audio.play();
      if (p && typeof p.then === 'function') {
        p.then(
          () => {
            if (reqId !== this.playRequestId) return;
            this.isAutoplayBlocked = false;
            this._emitStatus();
          },
          (err) => this._handlePlayError(reqId, err)
        );
      }
    } catch (err) {
      this._handlePlayError(reqId, err);
    }
    this._emitStatus();
  }

  checkBoundary() {
    if (!this.isActive || !this.audio || this.isSegmentFinished) return false;
    if (this.currentEndTime !== null && this.audio.currentTime >= this.currentEndTime) {
      this.isSegmentFinished = true;
      this._clearBoundaryTimer();
      try {
        this.audio.pause();
      } catch (e) {
        // Ignore
      }
      this._emitStatus();
      return true;
    }
    return false;
  }

  stop() {
    this.playRequestId++;
    this.isActive = false;
    this.isSegmentFinished = false;
    this.isAutoplayBlocked = false;
    this._clearTimersAndPendingMeta();

    if (this.audio) {
      try {
        this.audio.pause();
        if (this.audio.readyState >= 1) {
          this.audio.currentTime = 0;
        }
      } catch (e) {
        // Ignore
      }
    }
    this._emitStatus();
  }

  _startBoundaryMonitor(reqId) {
    this._clearBoundaryTimer();
    this._boundaryTimer = setInterval(() => {
      if (reqId !== this.playRequestId || !this.isActive) {
        this._clearBoundaryTimer();
        return;
      }
      this.checkBoundary();
    }, 40);
  }

  _clearBoundaryTimer() {
    if (this._boundaryTimer !== null) {
      clearInterval(this._boundaryTimer);
      this._boundaryTimer = null;
    }
  }

  _clearTimersAndPendingMeta() {
    this._clearBoundaryTimer();
    if (this.audio && this._pendingMetaHandler) {
      this.audio.removeEventListener('loadedmetadata', this._pendingMetaHandler);
      this._pendingMetaHandler = null;
    }
  }

  _handleAudioEnded() {
    if (!this.isActive) return;
    this.isSegmentFinished = true;
    this._clearBoundaryTimer();
    this._emitStatus();
  }

  _handlePlayError(reqId, err) {
    if (reqId !== this.playRequestId || !this.isActive) return;
    // Ignore AbortError caused by rapid station switching pausing a pending play()
    if (err && err.name === 'AbortError') return;
    this.isAutoplayBlocked = true;
    this._clearBoundaryTimer();
    this._emitStatus();
  }

  _emitStatus() {
    if (this._statusListener) {
      this._statusListener({
        isActive: this.isActive,
        isMuted: this.isMuted,
        effectiveMuted: this.getEffectiveMuted(),
        isAutoplayBlocked: this.isAutoplayBlocked,
        hasLoadError: this.hasLoadError,
        isSegmentFinished: this.isSegmentFinished,
        stationIndex: this.currentStationIndex
      });
    }
  }
}

const tourVoiceover = new TourVoiceoverController();
if (typeof window !== 'undefined') {
  window.__chefTourVoiceover = tourVoiceover;
}


// --- MODULE: src/simulation/packet.js ---
/**
 * Packet & Encapsulation Model
 * Implements the 5-layer nested encapsulation stack:
 * Layer 5 (App Payload) -> Layer 4 (Transport Segment) -> Layer 3 (Network IP Packet) -> Layer 2 (Data Link Frame) -> Layer 1 (Physical Bits)
 */


class PacketOrder {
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


// --- MODULE: src/simulation/router.js ---
/**
 * Router & Network Hop Management
 * Models Router 1 and Router 2 connecting the 3 subnets:
 * Subnet 1 (Dining: 192.168.1.x) <-> Router 1 <-> Subnet 2 (Central: 10.0.1.x) <-> Router 2 <-> Subnet 3 (Kitchen: 10.0.0.1)
 */

class NetworkRouter {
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

const Router1 = new NetworkRouter('ROUTER_1', 'נתב 1 (R1)', '192.168.1.1', '10.0.1.1');
const Router2 = new NetworkRouter('ROUTER_2', 'נתב 2 (R2)', '10.0.1.254', '10.0.0.254');


// --- MODULE: src/simulation/transport.js ---
/**
 * Transport Layer Logic: TCP & UDP
 * Event-Driven (No annoying background time-based popups while moving!)
 */



class TransportManager {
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

const transport = new TransportManager();


// --- MODULE: src/renderer/dialogs.js ---
/**
 * Animal Crossing Style Dialogue & Speech Bubble System
 * Features:
 * - FIFO Dialogue Queue (Sequential speaking, no trampled dialogues)
 * - Space-only progression (No auto-dismiss timer)
 * - Safe string guards (Prevents game loop crashes on undefined/null strings)
 * - Screen boundary clamping & RTL text wrapping
 */


class DialogManager {
  constructor() {
    this.activeBubble = null;
    this.queue = [];
  }

  show(speaker, text, x, y, durationOrCharType = 'default', charTypeOrCb = null, onDismiss = null) {
    // Flexible argument parsing
    let charType = 'default';
    let cb = null;

    if (typeof durationOrCharType === 'string' && isNaN(Number(durationOrCharType))) {
      charType = durationOrCharType;
      cb = typeof charTypeOrCb === 'function' ? charTypeOrCb : onDismiss;
    } else {
      if (typeof charTypeOrCb === 'string') {
        charType = charTypeOrCb;
      }
      cb = typeof onDismiss === 'function' ? onDismiss : (typeof charTypeOrCb === 'function' ? charTypeOrCb : null);
    }

    // Safety guard: prevent undefined or null strings from crashing game loop
    let safeText = '...';
    if (typeof text === 'string' && text.trim().length > 0) {
      safeText = text;
    } else if (text !== undefined && text !== null) {
      safeText = String(text);
    } else {
      console.warn(`[DialogManager] Received undefined or empty text for speaker "${speaker}". Used fallback.`);
    }

    const item = {
      speaker: speaker || 'מסעדה',
      fullText: safeText,
      currentText: '',
      charIndex: 0,
      x: typeof x === 'number' && !isNaN(x) ? x : 480,
      y: typeof y === 'number' && !isNaN(y) ? y : 260,
      charType: charType || 'default',
      charTimer: 0.02,
      onDismiss: cb
    };

    if (this.activeBubble !== null) {
      this.queue.push(item);
    } else {
      this.startBubble(item);
    }
  }

  startBubble(item) {
    audio.playAnimalChatter(item.charType);
    this.activeBubble = item;
  }

  hasActiveBubble() {
    return this.activeBubble !== null;
  }

  clear() {
    this.activeBubble = null;
    this.queue = [];
  }

  dismiss() {
    if (!this.activeBubble) return false;

    // If typewriter is still typing, finish typing immediately on first Space
    if (this.activeBubble.charIndex < this.activeBubble.fullText.length) {
      this.activeBubble.charIndex = this.activeBubble.fullText.length;
      this.activeBubble.currentText = this.activeBubble.fullText;
      audio.playTicketSnap();
      return true;
    }

    // Space pressed on fully displayed text -> advance to next bubble or dismiss
    const finished = this.activeBubble;
    this.activeBubble = null;
    audio.playTicketSnap();

    if (finished.onDismiss && typeof finished.onDismiss === 'function') {
      try {
        finished.onDismiss();
      } catch (err) {
        console.error('[DialogManager] Error in dialogue onDismiss callback:', err);
      }
    }

    if (this.queue.length > 0) {
      const next = this.queue.shift();
      this.startBubble(next);
    }

    return true;
  }

  update(dt) {
    if (!this.activeBubble) return;

    const b = this.activeBubble;

    // Typewriter effect only (NO auto-dismiss countdown timer!)
    if (b.charIndex < b.fullText.length) {
      b.charTimer -= dt;
      if (b.charTimer <= 0) {
        b.charTimer = 0.02;
        b.charIndex++;
        b.currentText = b.fullText.substring(0, b.charIndex);
      }
    }
  }

  // Helper to split text into readable RTL lines
  getWrappedLines(text, maxChars = 28) {
    if (!text) return [];
    const words = text.split(' ');
    const lines = [];
    let currentLine = '';

    for (const word of words) {
      if ((currentLine + (currentLine ? ' ' : '') + word).length <= maxChars) {
        currentLine += (currentLine ? ' ' : '') + word;
      } else {
        if (currentLine) lines.push(currentLine);
        currentLine = word;
      }
    }
    if (currentLine) lines.push(currentLine);
    return lines;
  }

  draw(ctx, canvasWidth = 960, canvasHeight = 520) {
    if (!this.activeBubble) return;

    const b = this.activeBubble;
    const bubbleTargetX = b.x;
    const bubbleTargetY = b.y - 45;

    ctx.save();
    ctx.font = 'bold 10.5px Rubik, sans-serif';

    const lines = this.getWrappedLines(b.currentText, 32);

    // Calculate dynamic width based on actual lines
    let maxLineWidth = 140;
    for (const line of lines) {
      const w = ctx.measureText(line).width;
      if (w > maxLineWidth) maxLineWidth = w;
    }
    const boxW = Math.min(320, Math.max(160, maxLineWidth + 34));
    const boxH = Math.max(54, lines.length * 16 + 26);

    // Screen boundary clamping
    let boxX = Math.round(bubbleTargetX - boxW / 2);
    boxX = Math.max(16, Math.min(canvasWidth - boxW - 16, boxX));

    let isPointingDown = true;
    let boxY = Math.round(bubbleTargetY - boxH - 10);
    if (boxY < 14) {
      // If clipped above top of canvas, flip bubble below character
      boxY = Math.round(b.y + 25);
      isPointingDown = false;
    }

    // Pointer clamped between bubble boundaries
    const pointerX = Math.max(boxX + 16, Math.min(boxX + boxW - 16, bubbleTargetX));

    // Outer speech bubble shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(boxX + 2, boxY + 2, boxW, boxH);

    // Speech bubble background (warm retro cream card)
    ctx.fillStyle = '#fffdf7';
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    // Golden inner border
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 1;
    ctx.strokeRect(boxX + 2, boxY + 2, boxW - 4, boxH - 4);

    // Bubble pointer triangle
    ctx.fillStyle = '#fffdf7';
    ctx.beginPath();
    if (isPointingDown) {
      ctx.moveTo(pointerX - 7, boxY + boxH);
      ctx.lineTo(pointerX + 7, boxY + boxH);
      ctx.lineTo(pointerX, boxY + boxH + 8);
    } else {
      ctx.moveTo(pointerX - 7, boxY);
      ctx.lineTo(pointerX + 7, boxY);
      ctx.lineTo(pointerX, boxY - 8);
    }
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (isPointingDown) {
      ctx.moveTo(pointerX - 7, boxY + boxH);
      ctx.lineTo(pointerX, boxY + boxH + 8);
      ctx.lineTo(pointerX + 7, boxY + boxH);
    } else {
      ctx.moveTo(pointerX - 7, boxY);
      ctx.lineTo(pointerX, boxY - 8);
      ctx.lineTo(pointerX + 7, boxY);
    }
    ctx.stroke();

    // Speaker Name Tag Header Badge
    let displaySpeaker = b.speaker;
    if (typeof window !== 'undefined' && window.__chefDisplayMode && window.__chefDisplayMode.getSpeakerName) {
      displaySpeaker = window.__chefDisplayMode.getSpeakerName(b.speaker);
    }

    ctx.font = 'bold 8.5px Rubik, sans-serif';
    const speakerWidth = Math.max(70, ctx.measureText(displaySpeaker).width + 16);
    const badgeX = boxX + 6;
    const badgeY = boxY - 10;

    ctx.fillStyle = '#0f232d';
    ctx.fillRect(badgeX, badgeY, speakerWidth, 14);
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 1;
    ctx.strokeRect(badgeX, badgeY, speakerWidth, 14);

    ctx.fillStyle = '#ffd700';
    ctx.textAlign = 'center';
    ctx.fillText(displaySpeaker, badgeX + speakerWidth / 2, badgeY + 10);

    // Dialogue Lines (RTL alignment)
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 10px Rubik, sans-serif';
    ctx.textAlign = 'right';
    ctx.direction = 'rtl';

    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], boxX + boxW - 10, boxY + 18 + i * 16);
    }

    // Dismiss hint in bottom corner
    const isTyping = b.charIndex < b.fullText.length;
    ctx.fillStyle = isTyping ? '#94a3b8' : '#b45309';
    ctx.font = 'bold 7.5px Rubik, sans-serif';
    ctx.textAlign = 'left';
    ctx.direction = 'ltr';
    ctx.fillText(isTyping ? '⏎ רווח לסיום הקלדה' : '⏎ לחצו רווח להמשך', boxX + 8, boxY + boxH - 5);

    ctx.restore();
  }
}

const dialogs = new DialogManager();


// --- MODULE: src/simulation/faults.js ---
/**
 * Chaos Fault Engine - "איש המגבעת האפל"
 * The Dark Top-Hat Saboteur physically steps out of the shadows, walks to the character,
 * performs the sabotage on-screen with dialogue & effects, and retreats into the shadows.
 */



class FaultEngine {
  constructor() {
    this.name = 'איש המגבעת האפל';
    this.active = false;
    this.state = 'IDLE'; // 'IDLE', 'APPROACHING', 'WAITING_DISMISS', 'RETREATING'

    this.x = 450;
    this.y = 50;
    this.targetX = 450;
    this.targetY = 280;
    this.alpha = 0;

    this.currentFault = null;
    this.isCorridorBlocked = false;
    this.onRetreatDone = null;
  }

  reset() {
    this.active = false;
    this.state = 'IDLE';
    this.alpha = 0;
    this.isCorridorBlocked = false;
    this.currentFault = null;
    this.onRetreatDone = null;
  }

  triggerFault(type, packet, callbacks = {}, targetX = 450, targetY = 280) {
    this.currentFault = type;
    this.active = true;
    this.state = 'APPROACHING';
    this.alpha = 1.0;

    // Start outside the room in the shadows above
    this.x = targetX + 40;
    this.y = targetY - 110;
    this.targetX = targetX;
    this.targetY = targetY;

    this.onRetreatDone = callbacks.onRetreatDone || null;

    this.performFaultAction = () => {
      // 1. Perform the logical fault action immediately once
      if (type === FaultType.PACKET_LOSS) {
        if (callbacks.onLoss) callbacks.onLoss(packet);
      } else if (type === FaultType.BIT_CORRUPTION) {
        if (callbacks.onCorrupt) callbacks.onCorrupt(packet);
      } else if (type === FaultType.CONGESTION) {
        this.isCorridorBlocked = true;
        if (callbacks.onCongest) callbacks.onCongest(true);
      } else if (type === FaultType.DUPLICATE) {
        if (callbacks.onDuplicate) callbacks.onDuplicate(packet);
      } else if (type === FaultType.REORDER) {
        if (callbacks.onReorder) callbacks.onReorder(packet);
      }

      // 2. Determine saboteur line
      let text = 'מוחעחעחע!';
      if (type === FaultType.PACKET_LOSS) {
        text = 'מוחעחעחע! פתק ההזמנה הזה נעלם איתי אל הצללים! השף לעולם לא יקבל אותו!';
      } else if (type === FaultType.BIT_CORRUPTION) {
        text = 'קצת רוטב על פתק ההזמנה... מוחעחע!';
      } else if (type === FaultType.CONGESTION) {
        text = 'המסדרון הזה סגור לרגל שיבושים!';
      } else if (type === FaultType.DUPLICATE) {
        text = 'הנה פתק הזמנה כפול! נראה אם השף ישים לב!';
      } else if (type === FaultType.REORDER) {
        text = 'הפכתי את כל כיווני המדרגות! פתק 2/2 יגיע למטבח לפני פתק 1/2!';
      }

      // 3. Keep saboteur in place with alpha=1.0 until Space is pressed to dismiss dialogue
      this.state = 'WAITING_DISMISS';
      this.alpha = 1.0;

      dialogs.show('איש המגבעת האפל', text, this.x, this.y, null, 'saboteur', () => {
        // Dialogue dismissed by player pressing Space -> now retreat into the shadows!
        this.retreat(() => {
          if (callbacks.onAfterRetreat) {
            callbacks.onAfterRetreat();
          }
        });
      });
    };
  }

  retreat(callback) {
    this.state = 'RETREATING';
    if (callback) {
      this.onRetreatDone = callback;
    }
  }

  update(dt) {
    if (!this.active) return;

    if (this.state === 'APPROACHING') {
      // Walk down towards target
      const dx = this.targetX - this.x;
      const dy = this.targetY - this.y;
      const dist = Math.hypot(dx, dy);

      if (dist > 6) {
        this.x += (dx / dist) * 160 * dt;
        this.y += (dy / dist) * 160 * dt;
      } else {
        // Reached target -> Perform sabotage action!
        this.x = this.targetX;
        this.y = this.targetY;
        if (this.performFaultAction) {
          const action = this.performFaultAction;
          this.performFaultAction = null;
          action();
        }
      }
    } else if (this.state === 'WAITING_DISMISS') {
      // Remain fully visible and stationary at target position
      this.alpha = 1.0;
    } else if (this.state === 'RETREATING') {
      // Walk back into darkness and fade
      this.y -= 130 * dt;
      this.alpha = Math.max(0, this.alpha - dt * 1.2);

      if (this.alpha <= 0.05) {
        this.active = false;
        this.state = 'IDLE';
        this.alpha = 0;
        const cb = this.onRetreatDone;
        this.onRetreatDone = null;
        if (cb) cb();
      }
    }
  }
}

const faults = new FaultEngine();


// --- MODULE: src/simulation/scenarios.js ---
/**
 * Stage & Scenario Manager
 * Supports Difficulty Selection: EASY (3 Stages) or HARD (5 Stages)
 * Each stage features a distinct fault scenario with sequential physical waypoints.
 */



class ScenarioManager {
  constructor() {
    this.difficulty = Difficulty.EASY; // EASY: 3 stages, HARD: 5 stages
    this.currentStage = 1;
    this.stageStep = 1;
    this.isStageCompleted = false;
    this.gameCompleted = false;
  }

  setDifficulty(diff) {
    this.difficulty = diff;
    this.currentStage = 1;
    this.stageStep = 1;
    this.isStageCompleted = false;
    this.gameCompleted = false;
  }

  getTotalStages() {
    return this.difficulty === Difficulty.EASY ? 3 : 5;
  }

  getCurrentStageInfo() {
    return he.stages.find(s => s.id === this.currentStage) || he.stages[0];
  }

  getStageBadgeText() {
    const total = this.getTotalStages();
    return `שלב ${this.currentStage} מתוך ${total}`;
  }

  nextStage() {
    if (this.currentStage < this.getTotalStages()) {
      this.currentStage++;
      this.stageStep = 1;
      this.isStageCompleted = false;
      return true;
    } else {
      this.gameCompleted = true;
      return false;
    }
  }
}

const scenarios = new ScenarioManager();


// --- MODULE: src/simulation/playerController.js ---
/**
 * Player Keyboard Controller & Movement System
 * Handles Arrow keys and WASD for physical movement of characters in the restaurant.
 * Guides the player through waypoints and handles Hop-by-Hop router hand-offs.
 */




const STAGE3_ROADBLOCK = {
  minX: 430,
  maxX: 525,
  minY: 215,
  maxY: 385
};

const HOSTESS_STATION = {
  shira: { x: 278, y: 202 },
  desk: { x: 206, y: 148, w: 50, h: 32 }
};

const CENTRAL_HALL_BALCONY = {
  leftStairs: { minX: 362, maxX: 428, minY: 152, maxY: 234 },
  deck: { minX: 428, maxX: 530, minY: 148, maxY: 204 },
  rightStairs: { minX: 530, maxX: 598, minY: 152, maxY: 234 },
  railingCollider: { id: 'balcony_railing', room: 'central_hall', kind: 'railing', minX: 432, maxX: 523, minY: 202, maxY: 214 },
  leftRailCollider: { id: 'stairs_left_rail', room: 'central_hall', kind: 'railing', minX: 355, maxX: 362, minY: 140, maxY: 232 },
  rightRailCollider: { id: 'stairs_right_rail', room: 'central_hall', kind: 'railing', minX: 598, maxX: 604, minY: 140, maxY: 232 },
  waypoints: {
    leftEntry: { x: 394, y: 242 },
    leftTop: { x: 394, y: 176 },
    rightTop: { x: 564, y: 176 },
    rightExit: { x: 564, y: 242 }
  }
};

class PlayerController {
  constructor() {
    this.keys = {
      up: false,
      down: false,
      left: false,
      right: false
    };

    // Active controlled character
    this.activeCharacter = ActiveCharacter.DANNY;

    // Positions for each character
    this.positions = {
      [ActiveCharacter.DANNY]: { x: 148, y: 208, vx: 0, vy: 0, facing: 'down', carryingTray: false },
      [ActiveCharacter.NOA]: { x: 370, y: 290, vx: 0, vy: 0, facing: 'right', carryingTray: false },
      [ActiveCharacter.OMER]: { x: 658, y: 296, vx: 0, vy: 0, facing: 'right', carryingTray: false }
    };

    // Walkable boundaries per room
    this.bounds = {
      [ActiveCharacter.DANNY]: { minX: 60, maxX: 310, minY: 140, maxY: 385 },
      [ActiveCharacter.NOA]: { minX: 320, maxX: 605, minY: 140, maxY: 382 },
      [ActiveCharacter.OMER]: { minX: 615, maxX: 850, minY: 140, maxY: 382 }
    };

    // Character floor-contact Hitbox (relative to character's foot anchor x, y)
    this.hitbox = {
      halfW: 7,
      topOffset: 10,
      bottomOffset: 2
    };

    this.staticColliders = [];
    this.speed = 175; // Pixels per second
    this.activeWaypoint = null;
    this.isInputLocked = false;
  }

  setStaticColliders(colliders) {
    this.staticColliders = Array.isArray(colliders) ? colliders : [];
  }

  init() {
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
    window.addEventListener('keyup', (e) => this.handleKeyUp(e));
  }

  handleKeyDown(e) {
    if (e.key === 'Control' || e.code === 'ControlLeft' || e.code === 'ControlRight') {
      if (!e.repeat) {
        displayMode.toggle();
      }
      return;
    }

    if (this.isInputLocked || dialogs.hasActiveBubble() || (typeof window !== 'undefined' && window.__chefModals && window.__chefModals.hasOpenModal())) {
      this.resetKeys();
      return;
    }

    if (e.key === 'ArrowUp' || e.code === 'KeyW') {
      this.keys.up = true;
      e.preventDefault();
    } else if (e.key === 'ArrowDown' || e.code === 'KeyS') {
      this.keys.down = true;
      e.preventDefault();
    } else if (e.key === 'ArrowLeft' || e.code === 'KeyA') {
      this.keys.left = true;
      e.preventDefault();
    } else if (e.key === 'ArrowRight' || e.code === 'KeyD') {
      this.keys.right = true;
      e.preventDefault();
    }
  }

  handleKeyUp(e) {
    if (e.key === 'ArrowUp' || e.code === 'KeyW') {
      this.keys.up = false;
    } else if (e.key === 'ArrowDown' || e.code === 'KeyS') {
      this.keys.down = false;
    } else if (e.key === 'ArrowLeft' || e.code === 'KeyA') {
      this.keys.left = false;
    } else if (e.key === 'ArrowRight' || e.code === 'KeyD') {
      this.keys.right = false;
    }
  }

  resetKeys() {
    this.keys.up = false;
    this.keys.down = false;
    this.keys.left = false;
    this.keys.right = false;
  }

  setActiveCharacter(charKey) {
    this.activeCharacter = charKey;
    this.resetKeys();
  }

  getActivePos() {
    return this.positions[this.activeCharacter];
  }

  setWaypoint(wp) {
    this.activeWaypoint = wp; // { x, y, radius, label, onReached }
  }

  clearWaypoint() {
    this.activeWaypoint = null;
  }

  update(dt, isCorridorBlocked = false, staticColliders = null) {
    if (this.isInputLocked || dialogs.hasActiveBubble() || (typeof window !== 'undefined' && window.__chefModals && window.__chefModals.hasOpenModal())) {
      this.resetKeys();
      return;
    }

    const char = this.positions[this.activeCharacter];
    const bound = this.bounds[this.activeCharacter];

    let moveX = 0;
    let moveY = 0;

    if (this.keys.left) moveX -= 1;
    if (this.keys.right) moveX += 1;
    if (this.keys.up) moveY -= 1;
    if (this.keys.down) moveY += 1;

    // Normalize diagonal movement
    if (moveX !== 0 && moveY !== 0) {
      moveX *= 0.7071;
      moveY *= 0.7071;
    }

    // Determine facing direction
    if (moveX > 0) char.facing = 'right';
    else if (moveX < 0) char.facing = 'left';
    else if (moveY > 0) char.facing = 'down';
    else if (moveY < 0) char.facing = 'up';

    const totalDX = moveX * this.speed * dt;
    const totalDY = moveY * this.speed * dt;

    // Build active solid colliders list (static furniture + optional Stage 3 corridor roadblock)
    const baseStatic = Array.isArray(staticColliders) ? staticColliders : this.staticColliders;
    const activeColliders = baseStatic.slice();
    if (isCorridorBlocked && this.activeCharacter === ActiveCharacter.NOA) {
      activeColliders.push(STAGE3_ROADBLOCK);
    }

    // Sub-step axis-separated movement so high dt or diagonal movement cannot tunnel through or get stuck
    const maxStep = 6;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(totalDX), Math.abs(totalDY)) / maxStep));
    const stepX = totalDX / steps;
    const stepY = totalDY / steps;

    for (let s = 0; s < steps; s++) {
      // Safety unstuck if character somehow overlaps any solid object at start of step
      const initialHit = this._findOverlappingCollider(char.x, char.y, activeColliders);
      if (initialHit) {
        this._ejectFromCollider(char, initialHit, bound);
      }

      // 1. Resolve X axis
      if (stepX !== 0) {
        const prevX = char.x;
        char.x = Math.max(bound.minX, Math.min(bound.maxX, char.x + stepX));
        const hitX = this._findOverlappingCollider(char.x, char.y, activeColliders);
        if (hitX) {
          if (stepX > 0 && prevX + this.hitbox.halfW <= hitX.minX + 0.5) {
            char.x = hitX.minX - this.hitbox.halfW;
          } else if (stepX < 0 && prevX - this.hitbox.halfW >= hitX.maxX - 0.5) {
            char.x = hitX.maxX + this.hitbox.halfW;
          } else {
            char.x = prevX;
          }
        }
      }

      // 2. Resolve Y axis
      if (stepY !== 0) {
        const prevY = char.y;
        char.y = Math.max(bound.minY, Math.min(bound.maxY, char.y + stepY));
        const hitY = this._findOverlappingCollider(char.x, char.y, activeColliders);
        if (hitY) {
          if (stepY > 0 && prevY + this.hitbox.bottomOffset <= hitY.minY + 0.5) {
            char.y = hitY.minY - this.hitbox.bottomOffset;
          } else if (stepY < 0 && prevY - this.hitbox.topOffset >= hitY.maxY - 0.5) {
            char.y = hitY.maxY + this.hitbox.topOffset;
          } else {
            char.y = prevY;
          }
        }
      }
    }

    // Check Waypoint arrival
    if (this.activeWaypoint) {
      const dist = Math.hypot(char.x - this.activeWaypoint.x, char.y - this.activeWaypoint.y);
      const reqDist = this.activeWaypoint.radius || 35;
      if (dist <= reqDist) {
        const wp = this.activeWaypoint;
        this.activeWaypoint = null;
        if (wp.onReached) {
          wp.onReached();
        }
      }
    }
  }

  _overlapsRect(x, y, r) {
    return (
      x + this.hitbox.halfW > r.minX &&
      x - this.hitbox.halfW < r.maxX &&
      y + this.hitbox.bottomOffset > r.minY &&
      y - this.hitbox.topOffset < r.maxY
    );
  }

  _findOverlappingCollider(x, y, colliders) {
    for (let i = 0; i < colliders.length; i++) {
      if (this._overlapsRect(x, y, colliders[i])) {
        return colliders[i];
      }
    }
    return null;
  }

  _ejectFromCollider(char, r, bound) {
    const candidates = [
      { x: r.minX - this.hitbox.halfW, y: char.y },
      { x: r.maxX + this.hitbox.halfW, y: char.y },
      { x: char.x, y: r.minY - this.hitbox.bottomOffset },
      { x: char.x, y: r.maxY + this.hitbox.topOffset }
    ].filter(c => c.x >= bound.minX && c.x <= bound.maxX && c.y >= bound.minY && c.y <= bound.maxY);

    if (candidates.length === 0) return;

    let best = candidates[0];
    let bestDist = Math.hypot(best.x - char.x, best.y - char.y);
    for (let i = 1; i < candidates.length; i++) {
      const d = Math.hypot(candidates[i].x - char.x, candidates[i].y - char.y);
      if (d < bestDist) {
        bestDist = d;
        best = candidates[i];
      }
    }
    char.x = best.x;
    char.y = best.y;
  }
}

const playerCtrl = new PlayerController();


// --- MODULE: src/renderer/palette.js ---
/**
 * Color Palette Tokens from the Visual Art Bible
 */

const Palette = {
  // Pitch-Black Void
  VOID: '#0a0b10',

  // Interior Warm Base
  WOOD_LIGHT: '#c89b58',
  WOOD_MID: '#a67b38',
  WOOD_DARK: '#6e411f',
  STONE_LIGHT: '#9e978b',
  STONE_MID: '#787267',
  STONE_DARK: '#4e4a42',
  MAHOGANY: '#3f1e10',
  BRICK_RED: '#8a3c26',
  BRICK_DARK: '#5c2214',

  // High-Saturation Pop Palette
  POP_APP: '#29b6f6',        // Cyan / Layer 5
  POP_TRANSPORT: '#2ecc71',  // Emerald Green / Layer 4
  POP_NETWORK: '#f39c12',    // Amber Orange / Layer 3
  POP_DATALINK: '#9b59b6',   // Purple / Layer 2
  POP_PHYSICAL: '#e74c3c',   // Red / Layer 1

  // Gold & UI Accents
  GOLD_BRIGHT: '#ffd700',
  GOLD_TRIM: '#d4af37',
  GOLD_DARK: '#8c7322',

  // Shadow
  SHADOW_DROP: 'rgba(0, 0, 0, 0.45)'
};


// --- MODULE: src/renderer/tilemap.js ---
/**
 * 2D Pixel-Art Dollhouse Diorama Tilemap Renderer
 * Renders the floating restaurant inside a pitch-black void:
 * - Left Wing: Dining Room (Subnet 192.168.1.x)
 * - Center: Mezzanine & Conveyor (Subnet 10.0.1.x)
 * - Right Wing: Kitchen Server (Subnet 10.0.0.1)
 * - Bottom: Physical Conduit (Bits & Conveyor)
 * - Arches: Router 1 & Router 2
 */




const TILEMAP_ORIGIN = { x: 20, y: 20 };

class TilemapRenderer {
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


// --- MODULE: src/renderer/sprites.js ---
/**
 * Procedural Pixel-Art Sprite Renderer
 * Supports keyboard directional movement, walking animations, carried trays, and "איש המגבעת האפל".
 */



class SpriteRenderer {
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


// --- MODULE: src/renderer/effects.js ---
/**
 * Visual Juice, Particles, Guidance Waypoints & Roadblocks
 */



class VisualEffects {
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


// --- MODULE: src/ui/hud.js ---
/**
 * Top HUD Controller
 * Manages Stage Title, Goal & Concept Card, Audio Toggle, and Dictionary.
 */


class HudController {
  constructor() {
    this.shiftBadge = document.getElementById('shift-title-badge');
    this.hudGoalText = document.getElementById('hud-goal-text');
    this.hudConceptText = document.getElementById('hud-concept-text');
    this.hudActionText = document.getElementById('hud-action-text');

    this.btnAudio = document.getElementById('btn-audio');
    this.audioIcon = document.getElementById('audio-icon');
    this.audioText = document.getElementById('audio-text');
    this.btnDictionary = document.getElementById('btn-dictionary');
  }

  init(callbacks = {}) {
    if (this.btnAudio) {
      this.btnAudio.addEventListener('click', () => {
        audio.toggleMute();
      });
    }

    audio.onMuteChange((isMuted) => {
      this.syncAudioUI(isMuted);
    });
    this.syncAudioUI(audio.isMuted);

    if (this.btnDictionary) {
      this.btnDictionary.addEventListener('click', () => {
        if (callbacks.onOpenDictionary) {
          callbacks.onOpenDictionary();
        }
      });
    }
  }

  syncAudioUI(isMuted) {
    const isAudible = !isMuted;
    if (this.audioIcon) this.audioIcon.textContent = isAudible ? '🔊' : '🔇';
    if (this.audioText) this.audioText.textContent = isAudible ? 'צליל' : 'מושתק';
    if (this.btnAudio) this.btnAudio.style.opacity = isAudible ? '1.0' : '0.6';
  }

  setShiftTitle(title) {
    if (this.shiftBadge) {
      this.shiftBadge.textContent = title;
    }
  }

  setStageDetails(stageInfo, actionText) {
    if (this.hudGoalText) this.hudGoalText.textContent = stageInfo.goal;
    if (this.hudConceptText) this.hudConceptText.textContent = stageInfo.concept;
    if (this.hudActionText) this.hudActionText.textContent = actionText || stageInfo.action;
  }

  setActionText(actionText) {
    if (this.hudActionText) this.hudActionText.textContent = actionText;
  }
}

const hud = new HudController();


// --- MODULE: src/ui/packetXray.js ---
/**
 * Packet X-Ray Modal Controller
 * Displays the 5-layer encapsulation headers in a lightweight, non-intrusive floating modal.
 */

class PacketXrayController {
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

const packetXray = new PacketXrayController();


// --- MODULE: src/ui/modals.js ---
/**
 * Modals Controller: Onboarding Guide, Skip Button, Difficulty Selector, Double Feedback, Dictionary, and Debrief
 */






class ModalsController {
  constructor() {
    this.titleScreen = document.getElementById('title-screen');
    this.btnStartGame = document.getElementById('btn-start-game');

    this.onboardingModal = document.getElementById('onboarding-modal');
    this.slideContent = document.getElementById('onboard-slide-content');
    this.tabIndicators = document.querySelectorAll('.tab-indicator');
    this.btnPrev = document.getElementById('btn-onboard-prev');
    this.btnNext = document.getElementById('btn-onboard-next');
    this.btnSkip = document.getElementById('btn-onboard-skip');
    this.pageCounter = document.getElementById('onboard-page-counter');
    this.diffBox = document.getElementById('difficulty-selection-box');
    this.btnEasy = document.getElementById('btn-diff-easy');
    this.btnHard = document.getElementById('btn-diff-hard');

    this.currentSlide = 1;
    this.totalSlides = 3; // 3 Tabs: 1. הרעיון, 2. מקלדת, 3. בחירת רמה

    // Double Feedback Modal
    this.feedbackModal = document.getElementById('feedback-modal');
    this.feedbackTitle = document.getElementById('feedback-title');
    this.feedbackRestaurantText = document.getElementById('feedback-restaurant-text');
    this.feedbackNetworkingText = document.getElementById('feedback-networking-text');
    this.btnCloseFeedback = document.getElementById('btn-close-feedback');

    // Dictionary Modal
    this.dictionaryModal = document.getElementById('dictionary-modal');
    this.btnCloseDict = document.getElementById('btn-close-dict');
    this.btnDictOk = document.getElementById('btn-dict-ok');

    // Debrief Modal
    this.debriefModal = document.getElementById('debrief-modal');
    this.btnNextStage = document.getElementById('btn-next-stage');
    this.debriefTitle = document.getElementById('debrief-title');
    this.debriefSummary = document.getElementById('debrief-summary-text');
    this.debriefTakeawaysTitle = document.getElementById('debrief-takeaways-title');
    this.debriefBullets = document.getElementById('debrief-bullets');

    // Entity Inspection Modal
    this.entityInfoModal = document.getElementById('entity-info-modal');
    this.entityIcon = document.getElementById('entity-icon');
    this.entityTitle = document.getElementById('entity-title');
    this.entityCategory = document.getElementById('entity-category');
    this.entityAddress = document.getElementById('entity-address');
    this.entityRestaurantDesc = document.getElementById('entity-restaurant-desc');
    this.entityNetworkingDesc = document.getElementById('entity-networking-desc');
    this.btnEntityClose = document.getElementById('btn-entity-close');
    this.btnCloseEntity = document.getElementById('btn-close-entity');
    this.btnEntityTourNext = document.getElementById('btn-entity-tour-next');
    this.onTourNextCallback = null;
  }

  init(callbacks = {}) {
    this.renderSlide(1);

    if (this.btnStartGame) {
      this.btnStartGame.addEventListener('click', () => {
        audio.startMusic();
        audio.playTicketSnap();
        tourVoiceover.preload();
        this.openOnboarding(1);
      });
    }

    if (this.btnNext) {
      this.btnNext.addEventListener('click', () => {
        if (this.currentSlide < this.totalSlides) {
          audio.playTicketSnap();
          this.renderSlide(this.currentSlide + 1);
        }
      });
    }

    if (this.btnPrev) {
      this.btnPrev.addEventListener('click', () => {
        if (this.currentSlide > 1) {
          audio.playTicketSnap();
          this.renderSlide(this.currentSlide - 1);
        }
      });
    }

    // Skip Button: Immediately jump to Slide 3 with difficulty selection
    if (this.btnSkip) {
      this.btnSkip.addEventListener('click', () => {
        audio.playTicketSnap();
        this.renderSlide(this.totalSlides);
      });
    }

    // Direct tab click
    this.tabIndicators.forEach(tab => {
      tab.addEventListener('click', () => {
        const target = parseInt(tab.getAttribute('data-tab'), 10);
        audio.playTicketSnap();
        this.renderSlide(target);
      });
    });

    // Difficulty Selection
    if (this.btnEasy) {
      this.btnEasy.addEventListener('click', () => {
        this.onboardingModal.classList.add('hidden');
        audio.startMusic();
        if (callbacks.onStartGame) {
          callbacks.onStartGame(Difficulty.EASY);
        }
      });
    }

    if (this.btnHard) {
      this.btnHard.addEventListener('click', () => {
        this.onboardingModal.classList.add('hidden');
        audio.startMusic();
        if (callbacks.onStartGame) {
          callbacks.onStartGame(Difficulty.HARD);
        }
      });
    }

    // Feedback Close
    if (this.btnCloseFeedback) {
      this.btnCloseFeedback.addEventListener('click', () => {
        this.feedbackModal.classList.add('hidden');
        audio.playTicketSnap();
        if (callbacks.onFeedbackClosed) {
          callbacks.onFeedbackClosed();
        }
      });
    }

    // Dictionary Close
    const closeDict = () => {
      this.dictionaryModal.classList.add('hidden');
      audio.playTicketSnap();
    };
    if (this.btnCloseDict) this.btnCloseDict.addEventListener('click', closeDict);
    if (this.btnDictOk) this.btnDictOk.addEventListener('click', closeDict);

    // Entity Inspection Close
    const closeEntity = () => {
      if (this.entityInfoModal) {
        this.entityInfoModal.classList.add('hidden');
        audio.playTicketSnap();
      }
    };

    if (this.btnEntityClose) {
      this.btnEntityClose.addEventListener('click', () => {
        closeEntity();
        if (this.isTourModeActive) {
          if (this.onTourSkipCallback) {
            const skipCb = this.onTourSkipCallback;
            this.onTourSkipCallback = null;
            this.onTourNextCallback = null;
            this.isTourModeActive = false;
            skipCb();
          } else if (this.onTourNextCallback) {
            const cb = this.onTourNextCallback;
            this.onTourNextCallback = null;
            this.isTourModeActive = false;
            cb();
          }
        }
      });
    }

    if (this.btnCloseEntity) {
      this.btnCloseEntity.addEventListener('click', () => {
        closeEntity();
        if (this.isTourModeActive && this.onTourNextCallback) {
          const cb = this.onTourNextCallback;
          this.onTourNextCallback = null;
          this.isTourModeActive = false;
          cb();
        }
      });
    }

    if (this.entityInfoModal) {
      this.entityInfoModal.addEventListener('click', (e) => {
        if (e.target === this.entityInfoModal) {
          closeEntity();
          if (this.isTourModeActive && this.onTourNextCallback) {
            const cb = this.onTourNextCallback;
            this.onTourNextCallback = null;
            this.isTourModeActive = false;
            cb();
          }
        }
      });
    }

    // Tour Next Step in Entity Modal
    if (this.btnEntityTourNext) {
      this.btnEntityTourNext.addEventListener('click', () => {
        closeEntity();
        if (this.onTourNextCallback) {
          const cb = this.onTourNextCallback;
          this.onTourNextCallback = null;
          this.isTourModeActive = false;
          cb();
        }
      });
    }

    // Debrief Next Stage
    if (this.btnNextStage) {
      this.btnNextStage.addEventListener('click', () => {
        this.debriefModal.classList.add('hidden');
        audio.playTicketSnap();
        if (callbacks.onNextStage) {
          callbacks.onNextStage();
        }
      });
    }
  }

  showEntityInfo(entityId, isTourMode = false, onTourNext = null, isLastStep = false, onTourSkip = null) {
    const data = he.entities[entityId];
    if (!data || !this.entityInfoModal) return;

    audio.playTicketSnap();
    this.isTourModeActive = isTourMode;
    this.onTourNextCallback = onTourNext;
    this.onTourSkipCallback = onTourSkip;

    if (this.entityIcon) this.entityIcon.textContent = data.icon || '🔍';
    const dynamicRoomTitle = displayMode.getRoomTitle(entityId);
    if (this.entityTitle) this.entityTitle.textContent = dynamicRoomTitle || data.title;
    if (this.entityCategory) this.entityCategory.textContent = data.category;
    if (this.entityAddress) this.entityAddress.textContent = data.address;
    if (this.entityRestaurantDesc) this.entityRestaurantDesc.textContent = data.restaurant;
    if (this.entityNetworkingDesc) this.entityNetworkingDesc.textContent = data.networking;

    if (this.btnEntityTourNext) {
      if (isTourMode && onTourNext) {
        this.btnEntityTourNext.classList.remove('hidden');
        this.btnEntityTourNext.textContent = isLastStep ? 'סיום הסיור והתחלת המשחק 🎮' : 'המשך לשלב הבא בסיור ◀';
      } else {
        this.btnEntityTourNext.classList.add('hidden');
      }
    }

    if (this.btnEntityClose) {
      if (isTourMode && onTourSkip) {
        this.btnEntityClose.textContent = 'דלג על הסיור והתחל לשחק ⏭️';
      } else {
        this.btnEntityClose.textContent = 'סגור וחזור למסעדה ✓';
      }
    }

    this.entityInfoModal.classList.remove('hidden');
  }

  openOnboarding(slideIndex = 1) {
    if (this.titleScreen) {
      this.titleScreen.classList.add('hidden');
    }
    if (this.onboardingModal) {
      this.onboardingModal.classList.remove('hidden');
    }
    this.renderSlide(slideIndex);
  }

  renderSlide(index) {
    this.currentSlide = index;
    const slide = he.onboarding.slides.find(s => s.id === index);
    if (!slide) return;

    this.slideContent.innerHTML = `
      <h3>${slide.title}</h3>
      <p>${slide.text.replace(/\n/g, '<br>')}</p>
    `;

    if (this.pageCounter) {
      this.pageCounter.textContent = `עמוד ${index} מתוך ${this.totalSlides}`;
    }

    this.tabIndicators.forEach(t => {
      const tabNum = parseInt(t.getAttribute('data-tab'), 10);
      if (tabNum === index) {
        t.classList.add('active');
      } else {
        t.classList.remove('active');
      }
    });

    if (this.btnPrev) {
      this.btnPrev.style.visibility = index === 1 ? 'hidden' : 'visible';
      this.btnPrev.style.pointerEvents = index === 1 ? 'none' : 'auto';
    }

    // Only on slide 3 show difficulty buttons and hide Next & Skip (preserving grid column geometry)
    if (index === this.totalSlides) {
      if (this.btnNext) {
        this.btnNext.style.visibility = 'hidden';
        this.btnNext.style.pointerEvents = 'none';
      }
      if (this.btnSkip) {
        this.btnSkip.style.visibility = 'hidden';
        this.btnSkip.style.pointerEvents = 'none';
      }
      if (this.diffBox) {
        this.diffBox.classList.remove('hidden');
        this.diffBox.style.display = 'block';
      }
    } else {
      if (this.btnNext) {
        this.btnNext.style.display = 'inline-flex';
        this.btnNext.style.visibility = 'visible';
        this.btnNext.style.pointerEvents = 'auto';
      }
      if (this.btnSkip) {
        this.btnSkip.style.display = 'inline-flex';
        this.btnSkip.style.visibility = 'visible';
        this.btnSkip.style.pointerEvents = 'auto';
      }
      if (this.diffBox) {
        this.diffBox.classList.add('hidden');
        this.diffBox.style.display = 'none';
      }
    }
  }

  showFeedback(faultKey) {
    const data = he.feedback[faultKey];
    if (!data) return;

    this.feedbackTitle.textContent = data.title;
    this.feedbackRestaurantText.textContent = data.restaurant;
    this.feedbackNetworkingText.innerHTML = data.networking;

    this.feedbackModal.classList.remove('hidden');
  }

  openDictionary() {
    this.dictionaryModal.classList.remove('hidden');
  }

  hasOpenModal() {
    const xrayModal = document.getElementById('xray-modal');
    const modalsList = [
      this.titleScreen,
      this.onboardingModal,
      this.feedbackModal,
      this.dictionaryModal,
      this.debriefModal,
      this.entityInfoModal,
      xrayModal
    ];
    return modalsList.some(m => m && !m.classList.contains('hidden'));
  }

  handleConfirmKey() {
    if (this.titleScreen && !this.titleScreen.classList.contains('hidden')) {
      if (this.btnStartGame) this.btnStartGame.click();
      return true;
    }
    if (this.feedbackModal && !this.feedbackModal.classList.contains('hidden')) {
      if (this.btnCloseFeedback) this.btnCloseFeedback.click();
      return true;
    }
    if (this.debriefModal && !this.debriefModal.classList.contains('hidden')) {
      if (this.btnNextStage) this.btnNextStage.click();
      return true;
    }
    if (this.entityInfoModal && !this.entityInfoModal.classList.contains('hidden')) {
      if (this.btnEntityTourNext && !this.btnEntityTourNext.classList.contains('hidden')) {
        this.btnEntityTourNext.click();
      } else if (this.btnEntityClose) {
        this.btnEntityClose.click();
      }
      return true;
    }
    if (this.dictionaryModal && !this.dictionaryModal.classList.contains('hidden')) {
      if (this.btnDictOk) this.btnDictOk.click();
      return true;
    }
    const xrayModal = document.getElementById('xray-modal');
    if (xrayModal && !xrayModal.classList.contains('hidden')) {
      const btnXrayDone = document.getElementById('btn-xray-done');
      if (btnXrayDone) btnXrayDone.click();
      return true;
    }
    if (this.onboardingModal && !this.onboardingModal.classList.contains('hidden')) {
      if (this.currentSlide < this.totalSlides) {
        if (this.btnNext) this.btnNext.click();
      } else if (document.activeElement === this.btnEasy || document.activeElement === this.btnHard) {
        document.activeElement.click();
      }
      return true;
    }
    return false;
  }

  showStageCompleted(stageNum, totalStages, isFinal = false) {
    audio.playFanfare();

    const stageInfo = he.stages.find(stage => stage.id === stageNum);
    const showFinalTakeaways = isFinal && stageNum === 5;
    const takeaways = showFinalTakeaways
      ? he.finalTakeaways
      : (stageInfo?.takeaways || []);

    this.debriefTakeawaysTitle.textContent = showFinalTakeaways
      ? '💡 מה למדנו לאורך המשחק?'
      : '💡 מה למדנו בשלב זה?';
    this.debriefBullets.replaceChildren(...takeaways.map(item => {
      const bullet = document.createElement('li');
      const title = document.createElement('strong');
      title.textContent = item.title;
      bullet.append(title, document.createTextNode(` ${item.text}`));
      return bullet;
    }));

    if (isFinal) {
      this.debriefTitle.textContent = '🏆 ניצחון מזהיר! סיימתם את כל השלבים!';
      this.debriefSummary.textContent = `כל הכבוד! הפגנתם שליטה מעולה בהעברת חבילות במקלדת, ניתוב בין נתבים והתאוששות מכל תקלות ה-TCP/IP!`;
      this.btnNextStage.textContent = 'התחל משחק חדש 🔄';
    } else {
      this.debriefTitle.textContent = `⭐ שלב ${stageNum} הושלם בהצלחה!`;
      this.debriefSummary.textContent = `הצלחתם להעביר את המנה בהצלחה דרך המלצרים ושערי הנתבים, ולהתגבר על התקלה בדרך למטבח!`;
      this.btnNextStage.textContent = `עבור לשלב ${stageNum + 1} ◀`;
    }

    this.debriefModal.classList.remove('hidden');
  }
}

const modals = new ModalsController();
if (typeof window !== 'undefined') {
  window.__chefModals = modals;
}


// --- MODULE: src/main.js ---
/**
 * Main Application Orchestrator for Network Chef (רשת-שף)
 * Connects Keyboard Movement, Pure Restaurant Dialogues, Interactive In-Game Tour,
 * Clickable Entity Inspection, and Stage Scenarios.
 */


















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


})();
