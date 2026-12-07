/**
 * Modals Controller: Onboarding Guide, Skip Button, Difficulty Selector, Double Feedback, Dictionary, and Debrief
 */

import { he } from '../locales/he.js';
import { audio } from '../audio/lofi.js';
import { tourVoiceover } from '../audio/tourVoiceover.js';
import { displayMode } from '../simulation/displayMode.js';
import { Difficulty } from '../types/index.js';

export class ModalsController {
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

export const modals = new ModalsController();
if (typeof window !== 'undefined') {
  window.__chefModals = modals;
}
