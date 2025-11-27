import { SceneManager } from './SceneManager.js';
import { InputManager } from './InputManager.js';
import { Deck } from '../entities/Deck.js';
import { Player } from '../entities/Player.js';
import { Enemy, ENEMIES } from '../entities/Enemy.js';
import { MomentumSystem } from '../systems/MomentumSystem.js';
import { CombatSystem, PHASES } from '../systems/CombatSystem.js';
import { CombinationSystem } from '../systems/CombinationSystem.js';
import { AnimationSystem } from '../systems/AnimationSystem.js';
import { audioSystem } from '../systems/AudioSystem.js';
import gsap from 'gsap';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    
    // Core systems
    this.sceneManager = new SceneManager(canvas);
    this.inputManager = new InputManager(this.sceneManager, this);
    this.animationSystem = new AnimationSystem(this.sceneManager);
    
    // Game state
    this.combineMode = false;
    this.firstCombineCard = null;
    this.selectedCard = null;  // Currently selected card in action panel
    
    // Initialize game components
    this.player = new Player();
    this.deck = new Deck(this.sceneManager);
    this.momentumSystem = new MomentumSystem();
    this.combatSystem = new CombatSystem(this);
    this.combinationSystem = new CombinationSystem(this);
    this.enemy = null;
    
    // UI elements
    this.cardActionPanel = document.getElementById('card-action-panel');
    this.playCardBtn = document.getElementById('play-card-btn');
    this.combineCardBtn = document.getElementById('combine-card-btn');
    this.cancelSelectBtn = document.getElementById('cancel-select-btn');
    
    // Setup UI events
    this.setupUIEvents();
    
    console.log('Mo Better initialized!');
  }
  
  setupUIEvents() {
    // End Turn button
    const endTurnBtn = document.getElementById('end-turn-btn');
    if (endTurnBtn) {
      endTurnBtn.addEventListener('click', () => {
        this.endTurn();
      });
    }
    
    // Cancel Combine button
    const cancelCombineBtn = document.getElementById('cancel-combine');
    if (cancelCombineBtn) {
      cancelCombineBtn.addEventListener('click', () => {
        this.exitCombineMode();
      });
    }
    
    // Play Again button
    const playAgainBtn = document.getElementById('play-again-btn');
    if (playAgainBtn) {
      playAgainBtn.addEventListener('click', () => {
        this.restart();
      });
    }
    
    // Card Action Panel buttons
    if (this.playCardBtn) {
      this.playCardBtn.addEventListener('click', () => {
        this.onPlayCardClicked();
      });
    }
    
    if (this.combineCardBtn) {
      this.combineCardBtn.addEventListener('click', () => {
        this.onCombineClicked();
      });
    }
    
    if (this.cancelSelectBtn) {
      this.cancelSelectBtn.addEventListener('click', () => {
        this.onCancelSelectClicked();
      });
    }
  }
  
  start() {
    // Initialize deck
    this.deck.initialize();
    
    // Create enemy
    this.enemy = new Enemy(ENEMIES.office_drone, this.sceneManager);
    
    // Start combat
    this.combatSystem.startCombat();
    
    console.log('Game started!');
  }
  
  restart() {
    // Hide end screen
    document.getElementById('game-end-screen').classList.add('hidden');
    
    // Hide action panel
    this.hideCardActionPanel();
    
    // Clean up old enemy
    if (this.enemy) {
      this.enemy.destroy();
    }
    
    // Reset player
    this.player.reset();
    
    // Reset momentum
    this.momentumSystem.reset();
    
    // Reset combine mode
    this.exitCombineMode();
    
    // Reset combination system's run discoveries
    this.combinationSystem.resetRunDiscoveries();
    
    // Clear focus
    this.inputManager.clearFocus();
    
    // Start fresh
    this.start();
  }
  
  // Show the card action panel for a selected card
  showCardActionPanel(card) {
    this.selectedCard = card;
    
    // Update combine button state based on momentum
    const canCombine = this.momentumSystem.canCombine();
    this.combineCardBtn.disabled = !canCombine;
    
    // Show the panel
    this.cardActionPanel.classList.remove('hidden');
  }
  
  // Hide the card action panel
  hideCardActionPanel() {
    this.cardActionPanel.classList.add('hidden');
    this.selectedCard = null;
  }
  
  // Handle "Play Card" button click
  onPlayCardClicked() {
    if (!this.selectedCard || !this.combatSystem.isPlayerTurn()) {
      return;
    }
    
    const card = this.selectedCard;
    
    // Clear focus (this also hides the action panel)
    this.inputManager.clearFocus();
    
    // Play the card
    this.combatSystem.playCard(card);
  }
  
  // Handle "Combine" button click
  onCombineClicked() {
    if (!this.selectedCard || !this.momentumSystem.canCombine()) {
      return;
    }
    
    const card = this.selectedCard;
    
    // Hide the action panel (but keep the card focused/visible)
    this.hideCardActionPanel();
    
    // Stop the idle animation since we're moving it
    card.stopFocusIdleAnimation();
    
    // Enter combine mode with this card as the first card
    this.enterCombineMode(card);
  }
  
  // Handle "Cancel" button click
  onCancelSelectClicked() {
    // Just unfocus the card
    this.inputManager.unfocusCard();
  }
  
  playCard(card) {
    if (!this.combatSystem.isPlayerTurn()) {
      return;
    }
    
    // If in combine mode, treat as second card selection
    if (this.combineMode) {
      this.handleCombineSelection(card);
      return;
    }
    
    // Play the card normally
    this.combatSystem.playCard(card);
  }
  
  handleCombineSelection(card) {
    if (!this.combineMode) {
      return;
    }
    
    // Clicked the first card - exit combine mode
    if (card === this.firstCombineCard) {
      this.exitCombineMode();
      return;
    }
    
    // Check if this is a valid combine target
    if (!this.combinationSystem.isValidCombineTarget(card)) {
      // Not a valid target, ignore
      return;
    }
    
    // Valid second card selected - attempt combination
    this.combinationSystem.attemptCombine(this.firstCombineCard, card);
    this.combineMode = false;
    this.firstCombineCard = null;
  }
  
  enterCombineMode(firstCard) {
    this.combineMode = true;
    this.firstCombineCard = firstCard;
    
    // Clear focus tracking since we're handling it in combine mode
    this.inputManager.focusedCard = null;
    
    // Select the first card and show combine targets
    this.combinationSystem.selectFirstCard(firstCard);
    
    console.log('Entered combine mode');
  }
  
  exitCombineMode() {
    this.combineMode = false;
    this.firstCombineCard = null;
    this.combinationSystem.cancelSelection();
    
    console.log('Exited combine mode');
  }
  
  endTurn() {
    this.combatSystem.endPlayerTurn();
  }
  
  onPhaseChange(phase) {
    // Update UI based on phase
    const endTurnBtn = document.getElementById('end-turn-btn');
    
    switch (phase) {
      case PHASES.PLAYER_ACTION:
        if (endTurnBtn) endTurnBtn.disabled = false;
        break;
        
      case PHASES.ENEMY_TURN:
      case PHASES.PLAYER_DRAW:
        if (endTurnBtn) endTurnBtn.disabled = true;
        this.exitCombineMode();
        this.hideCardActionPanel();
        this.inputManager.clearFocus();
        break;
        
      case PHASES.VICTORY:
      case PHASES.DEFEAT:
        if (endTurnBtn) endTurnBtn.disabled = true;
        this.hideCardActionPanel();
        this.inputManager.clearFocus();
        break;
    }
  }
  
  showVictoryScreen() {
    const screen = document.getElementById('game-end-screen');
    const title = document.getElementById('game-end-title');
    const stats = document.getElementById('game-end-stats');
    
    title.textContent = 'VICTORY!';
    title.className = 'victory';
    
    const combatStats = this.combatSystem.getStats();
    const newDiscoveries = this.combinationSystem.getNewDiscoveriesThisRun();
    
    stats.innerHTML = `
      <p>Turns played: ${combatStats.turnsPlayed}</p>
      <p>Cards played: ${combatStats.totalCardsPlayed}</p>
      <p>Combos used: ${combatStats.totalCombos}</p>
      <p>Total damage: ${combatStats.totalDamageDealt}</p>
      ${newDiscoveries.length > 0 ? `<p style="color: var(--combo-gold);">New discoveries: ${newDiscoveries.length}!</p>` : ''}
      <p>Collection: ${this.combinationSystem.getDiscoveryCount()}/${this.combinationSystem.getTotalCombinations()} (${this.combinationSystem.getDiscoveryPercentage()}%)</p>
    `;
    
    screen.classList.remove('hidden');
    
    // Play victory animation and sound
    this.animationSystem.createVictoryEffect();
    audioSystem.playVictory();
  }
  
  showDefeatScreen() {
    const screen = document.getElementById('game-end-screen');
    const title = document.getElementById('game-end-title');
    const stats = document.getElementById('game-end-stats');
    
    title.textContent = 'DEFEATED';
    title.className = 'defeat';
    
    const combatStats = this.combatSystem.getStats();
    const newDiscoveries = this.combinationSystem.getNewDiscoveriesThisRun();
    
    stats.innerHTML = `
      <p>Turns survived: ${combatStats.turnsPlayed}</p>
      <p>Cards played: ${combatStats.totalCardsPlayed}</p>
      <p>Combos used: ${combatStats.totalCombos}</p>
      <p>Total damage: ${combatStats.totalDamageDealt}</p>
      ${newDiscoveries.length > 0 ? `<p style="color: var(--combo-gold);">New discoveries kept: ${newDiscoveries.length}!</p>` : ''}
      <p>Collection: ${this.combinationSystem.getDiscoveryCount()}/${this.combinationSystem.getTotalCombinations()} (${this.combinationSystem.getDiscoveryPercentage()}%)</p>
    `;
    
    screen.classList.remove('hidden');
    
    // Screen shake and sound
    this.animationSystem.screenShake(2, 0.5);
    audioSystem.playDefeat();
  }
  
  // Called when hovering a card with enough momentum
  canCombineWithCard(card) {
    return this.combineMode && 
           this.firstCombineCard && 
           this.firstCombineCard !== card &&
           this.momentumSystem.canCombine();
  }
  
  // Save game state (for future use)
  saveGame() {
    const state = {
      discoveries: [...this.combinationSystem.discoveredCombos],
      stats: this.combatSystem.getStats()
    };
    
    localStorage.setItem('mo_better_save', JSON.stringify(state));
  }
  
  // Load game state (for future use)
  loadGame() {
    try {
      const saved = localStorage.getItem('mo_better_save');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to load game:', e);
    }
    return null;
  }
}
