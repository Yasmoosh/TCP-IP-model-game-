/**
 * Stage & Scenario Manager
 * Supports Difficulty Selection: EASY (3 Stages) or HARD (5 Stages)
 * Each stage features a distinct fault scenario with sequential physical waypoints.
 */

import { Difficulty, FaultType, ActiveCharacter } from '../types/index.js';
import { he } from '../locales/he.js';

export class ScenarioManager {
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

export const scenarios = new ScenarioManager();
