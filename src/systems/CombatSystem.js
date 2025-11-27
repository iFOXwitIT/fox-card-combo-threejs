import gsap from 'gsap';
import { audioSystem } from './AudioSystem.js';

export const PHASES = {
  INITIALIZING: 'initializing',
  PLAYER_DRAW: 'player_draw',
  PLAYER_ACTION: 'player_action',
  ENEMY_TURN: 'enemy_turn',
  VICTORY: 'victory',
  DEFEAT: 'defeat'
};

export class CombatSystem {
  constructor(game) {
    this.game = game;
    this.currentPhase = PHASES.INITIALIZING;
    
    this.turnNumber = 0;
    this.cardsPlayedThisTurn = 0;
    this.combosThisTurn = 0;
    
    // Stats tracking
    this.stats = {
      totalDamageDealt: 0,
      totalCardsPlayed: 0,
      totalCombos: 0,
      turnsPlayed: 0
    };
  }
  
  startCombat() {
    this.turnNumber = 0;
    this.stats = {
      totalDamageDealt: 0,
      totalCardsPlayed: 0,
      totalCombos: 0,
      turnsPlayed: 0
    };
    
    this.startPlayerTurn();
  }
  
  startPlayerTurn() {
    this.turnNumber++;
    this.cardsPlayedThisTurn = 0;
    this.combosThisTurn = 0;
    this.stats.turnsPlayed++;
    
    // Reset player shield at start of turn (optional rule)
    // this.game.player.resetShield();
    
    // Draw phase
    this.setPhase(PHASES.PLAYER_DRAW);
    
    const cardsToDraw = 5 - this.game.deck.getHandSize();
    if (cardsToDraw > 0) {
      this.game.deck.draw(cardsToDraw);
    }
    
    // After drawing, move to action phase
    gsap.delayedCall(0.5, () => {
      this.setPhase(PHASES.PLAYER_ACTION);
      this.enablePlayerActions();
    });
  }
  
  setPhase(phase) {
    this.currentPhase = phase;
    this.game.onPhaseChange(phase);
    
    console.log(`Phase: ${phase}`);
  }
  
  enablePlayerActions() {
    this.game.inputManager.setEnabled(true);
    
    // Enable end turn button
    const endTurnBtn = document.getElementById('end-turn-btn');
    if (endTurnBtn) {
      endTurnBtn.disabled = false;
    }
    
    // Check for combine ready
    if (this.game.momentumSystem.canCombine()) {
      this.game.deck.setCombineHighlightAll(true);
    }
  }
  
  disablePlayerActions() {
    this.game.inputManager.setEnabled(false);
    
    // Disable end turn button
    const endTurnBtn = document.getElementById('end-turn-btn');
    if (endTurnBtn) {
      endTurnBtn.disabled = true;
    }
    
    this.game.deck.setCombineHighlightAll(false);
  }
  
  playCard(card) {
    if (this.currentPhase !== PHASES.PLAYER_ACTION) {
      return false;
    }
    
    this.cardsPlayedThisTurn++;
    this.stats.totalCardsPlayed++;
    
    // Check if this is a combo card with an effect
    const isComboCard = card.isComboCard && card.comboEffect;
    
    // Apply card effects
    const damage = card.data.impact || 0;
    const momentum = card.data.momentum || 0;
    
    // Animate card to play area
    card.animateToPlay(() => {
      // Deal damage from card stats
      if (damage > 0) {
        const defeated = this.game.enemy.takeDamage(damage);
        this.stats.totalDamageDealt += damage;
        audioSystem.playDamage();
        
        if (defeated) {
          this.onEnemyDefeated();
          return;
        }
      }
      
      // Execute combo card special effects
      if (isComboCard) {
        this.game.combinationSystem.executeEffect(card.comboEffect);
        
        // Check for victory after combo effects
        if (!this.game.enemy.isAlive()) {
          this.onEnemyDefeated();
          return;
        }
      }
      
      // Gain momentum
      if (momentum > 0) {
        this.game.momentumSystem.add(momentum);
        audioSystem.playMomentumGain();
      }
      
      // Play card sound
      audioSystem.playCardPlay();
      
      // Discard card
      this.game.deck.discardWithAnimation(card, () => {
        // Update combine highlights
        if (this.game.momentumSystem.canCombine()) {
          this.game.deck.setCombineHighlightAll(true);
        }
        
        // Check for auto end turn
        this.checkAutoEndTurn();
      });
    });
    
    return true;
  }
  
  // Check if turn should automatically end (when hand is empty)
  checkAutoEndTurn() {
    if (this.currentPhase !== PHASES.PLAYER_ACTION) {
      return;
    }
    
    // If hand is empty, auto-end turn after a brief delay
    if (this.game.deck.getHandSize() === 0) {
      // Show a toast notification
      const toast = document.createElement('div');
      toast.className = 'toast info';
      toast.textContent = 'No cards left - ending turn...';
      document.getElementById('toast-container').appendChild(toast);
      setTimeout(() => toast.remove(), 1500);
      
      // End turn after a short delay
      gsap.delayedCall(0.8, () => {
        if (this.currentPhase === PHASES.PLAYER_ACTION) {
          this.endPlayerTurn();
        }
      });
    }
  }
  
  endPlayerTurn() {
    if (this.currentPhase !== PHASES.PLAYER_ACTION) {
      return;
    }
    
    audioSystem.playEndTurn();
    this.disablePlayerActions();
    
    // Reset momentum
    this.game.momentumSystem.reset();
    
    // Exit combine mode if active
    if (this.game.combineMode) {
      this.game.exitCombineMode();
    }
    
    // Transition to enemy turn after a short delay
    gsap.delayedCall(0.5, () => {
      this.startEnemyTurn();
    });
  }
  
  startEnemyTurn() {
    this.setPhase(PHASES.ENEMY_TURN);
    
    // Enemy performs action
    gsap.delayedCall(0.5, () => {
      const result = this.game.enemy.performAction(this.game.player);
      
      // Check if player was defeated
      if (result.playerDefeated) {
        gsap.delayedCall(0.5, () => {
          this.onPlayerDefeated();
        });
        return;
      }
      
      // Set enemy's next intent
      this.game.enemy.setNewIntent();
      
      // Start next player turn
      gsap.delayedCall(0.8, () => {
        this.startPlayerTurn();
      });
    });
  }
  
  onEnemyDefeated() {
    this.setPhase(PHASES.VICTORY);
    this.disablePlayerActions();
    
    // Play death animation
    this.game.enemy.deathAnimation(() => {
      this.game.showVictoryScreen();
    });
  }
  
  onPlayerDefeated() {
    this.setPhase(PHASES.DEFEAT);
    this.disablePlayerActions();
    
    this.game.showDefeatScreen();
  }
  
  recordCombo() {
    this.combosThisTurn++;
    this.stats.totalCombos++;
  }
  
  getStats() {
    return { ...this.stats };
  }
  
  isPlayerTurn() {
    return this.currentPhase === PHASES.PLAYER_ACTION;
  }
}
