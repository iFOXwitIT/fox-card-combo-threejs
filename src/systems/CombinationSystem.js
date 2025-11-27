import { combinations, getCombination, getCombinationKey, getValidCombinePartners } from '../data/combinations.js';
import { Card } from '../entities/Card.js';
import gsap from 'gsap';
import { audioSystem } from './AudioSystem.js';

const STORAGE_KEY = 'mo_better_discoveries';

export class CombinationSystem {
  constructor(game) {
    this.game = game;
    
    this.discoveredCombos = this.loadDiscoveries();
    this.selectedCard = null;
    
    // Track discoveries this session
    this.newDiscoveriesThisRun = [];
    
    // Combine target cards currently displayed
    this.combineTargets = [];
  }
  
  loadDiscoveries() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch (e) {
      console.warn('Failed to load discoveries:', e);
      return new Set();
    }
  }
  
  saveDiscoveries() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...this.discoveredCombos]));
    } catch (e) {
      console.warn('Failed to save discoveries:', e);
    }
  }
  
  isDiscovered(comboKey) {
    return this.discoveredCombos.has(comboKey);
  }
  
  discoverCombo(comboKey) {
    if (!this.discoveredCombos.has(comboKey)) {
      this.discoveredCombos.add(comboKey);
      this.newDiscoveriesThisRun.push(comboKey);
      this.saveDiscoveries();
      return true;
    }
    return false;
  }
  
  selectFirstCard(card) {
    this.selectedCard = card;
    card.setSelected(true);
    
    // Move the selected card to the left
    card.animateToLeftForCombine();
    
    // Find valid combine targets from cards in hand
    const validPartners = getValidCombinePartners(card.data.id);
    const handCards = this.game.deck.getHandCards();
    
    // Filter to cards that can combine and are in hand
    this.combineTargets = handCards.filter(c => 
      c !== card && validPartners.has(c.data.id)
    );
    
    if (this.combineTargets.length === 0) {
      // No valid targets
      this.showNoCombineTargets();
      this.cancelSelection();
      return;
    }
    
    // Show the combine targets popping up to the right
    this.combineTargets.forEach((targetCard, index) => {
      targetCard.animateToCombineTarget(index, this.combineTargets.length);
    });
    
    // Show combine mode UI
    document.getElementById('combine-mode').classList.remove('hidden');
  }
  
  showNoCombineTargets() {
    const toast = document.createElement('div');
    toast.className = 'toast info';
    toast.textContent = 'No valid combine targets in hand!';
    document.getElementById('toast-container').appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
  }
  
  cancelSelection() {
    // Return selected card to hand
    if (this.selectedCard) {
      this.selectedCard.setSelected(false);
      this.selectedCard.animateBackToHand();
      this.selectedCard = null;
    }
    
    // Return all combine targets to hand
    this.combineTargets.forEach(card => {
      card.animateFromCombineTarget();
    });
    this.combineTargets = [];
    
    // Hide combine mode UI
    document.getElementById('combine-mode').classList.add('hidden');
    
    // Re-apply combine highlights if still have enough momentum
    if (this.game.momentumSystem.canCombine()) {
      this.game.deck.setCombineHighlightAll(true);
    }
  }
  
  // Check if a card is a valid combine target
  isValidCombineTarget(card) {
    return this.combineTargets.includes(card);
  }
  
  attemptCombine(card1, card2) {
    // Generate combination key
    const comboKey = getCombinationKey(card1.data.id, card2.data.id);
    const combo = getCombination(card1.data.id, card2.data.id);
    
    if (!combo) {
      // Invalid combination
      this.showInvalidCombination();
      this.cancelSelection();
      return false;
    }
    
    // Check if this is a new discovery
    const isNewDiscovery = !this.isDiscovered(comboKey);
    const cost = isNewDiscovery ? 3 : 5;
    
    // Check momentum
    if (this.game.momentumSystem.current < cost) {
      this.showNotEnoughMomentum(cost);
      this.cancelSelection();
      return false;
    }
    
    // Spend momentum
    this.game.momentumSystem.spend(cost);
    
    // Return other combine targets to hand (not the selected one)
    this.combineTargets.forEach(card => {
      if (card !== card2) {
        card.animateFromCombineTarget();
      }
    });
    this.combineTargets = [];
    
    // Clear selection state
    this.selectedCard = null;
    document.getElementById('combine-mode').classList.add('hidden');
    
    // Disable input during animation
    this.game.inputManager.setEnabled(false);
    
    // Animate cards combining
    this.animateCombination(card1, card2, combo, isNewDiscovery, comboKey);
    
    return true;
  }
  
  animateCombination(card1, card2, combo, isNewDiscovery, comboKey) {
    // Remove card highlights and selection
    card1.setCombineHighlight(false);
    card2.setCombineHighlight(false);
    card1.setSelected(false);
    card2.setSelected(false);
    card2.isCombineTarget = false;
    
    // Remove emissive from second card
    card2.mesh.material[4].emissive.setHex(0x000000);
    card2.mesh.material[4].emissiveIntensity = 0;
    
    // Cards are already positioned - animate them toward center to merge
    gsap.to(card1.mesh.position, {
      x: -0.8,
      y: 1.5,
      z: 2,
      duration: 0.3,
      ease: 'power2.out'
    });
    
    gsap.to(card2.mesh.position, {
      x: 0.8,
      y: 1.5,
      z: 2,
      duration: 0.3,
      ease: 'power2.out',
      onComplete: () => {
        // After both cards are in position, merge them
        gsap.delayedCall(0.15, () => {
          // Merge animation
          card1.animateCombineMerge();
          card2.animateCombineMerge(() => {
            // Discard both source cards (they're consumed)
            this.game.deck.discard(card1);
            this.game.deck.discard(card2);
            
            // Create the combo card
            this.createAndRevealComboCard(combo, isNewDiscovery, comboKey);
          });
        });
      }
    });
  }
  
  createAndRevealComboCard(combo, isNewDiscovery, comboKey) {
    // Create card data for the combo card
    const comboCardData = {
      id: combo.id,
      name: combo.name,
      description: combo.description,
      impact: combo.impact || 0,
      momentum: combo.momentum || 0,
      artColor: combo.artColor,
      icon: combo.icon,
      isComboCard: true,
      effect: combo.effect,
      instanceId: `combo_${combo.id}_${Date.now()}`
    };
    
    // Create the card instance
    const comboCard = new Card(comboCardData, this.game.sceneManager);
    this.game.sceneManager.addCard(comboCard.mesh);
    
    // Record combo in combat stats
    this.game.combatSystem.recordCombo();
    
    // Animate the reveal
    if (isNewDiscovery) {
      this.showDiscoveryWithCard(combo, comboCard, () => {
        // Apply Eureka bonus
        this.game.momentumSystem.applyEurekaBonus();
        this.discoverCombo(comboKey);
        
        // Add the combo card to hand
        this.addComboCardToHand(comboCard);
      });
    } else {
      // Show a brief toast then reveal card
      this.showComboNameWithCard(combo, comboCard, () => {
        this.addComboCardToHand(comboCard);
      });
    }
  }
  
  addComboCardToHand(comboCard) {
    // Add to deck's hand
    this.game.deck.addCardToHand(comboCard);
    
    // Re-enable input
    this.game.inputManager.setEnabled(true);
    
    // Update combine highlights
    this.game.deck.setCombineHighlightAll(false);
    if (this.game.momentumSystem.canCombine()) {
      this.game.deck.setCombineHighlightAll(true);
    }
    
    // Check for auto end turn
    this.game.combatSystem.checkAutoEndTurn();
  }
  
  showDiscoveryWithCard(combo, comboCard, callback) {
    const popup = document.getElementById('discovery-popup');
    const nameEl = document.getElementById('combo-name');
    const descEl = document.getElementById('combo-description');
    
    nameEl.textContent = combo.name;
    descEl.textContent = combo.description;
    
    popup.classList.remove('hidden');
    
    // Play discovery sound
    audioSystem.playDiscovery();
    
    // Create particle burst effect
    this.createParticleBurst();
    
    // Animate the combo card reveal in the scene
    comboCard.animateComboReveal(() => {
      // Auto-close after a delay
      gsap.delayedCall(1.0, () => {
        gsap.to(popup, {
          opacity: 0,
          duration: 0.3,
          onComplete: () => {
            popup.classList.add('hidden');
            popup.style.opacity = 1;
            if (callback) callback();
          }
        });
      });
    });
  }
  
  showComboNameWithCard(combo, comboCard, callback) {
    // Play combine sound
    audioSystem.playCombine();
    
    // Show a toast with the combo name
    const toast = document.createElement('div');
    toast.className = 'toast success';
    toast.innerHTML = `<strong>${combo.name}</strong>`;
    document.getElementById('toast-container').appendChild(toast);
    
    // Animate the combo card reveal
    comboCard.animateComboReveal(() => {
      setTimeout(() => {
        toast.remove();
        if (callback) callback();
      }, 500);
    });
  }
  
  showInvalidCombination() {
    audioSystem.playError();
    
    const toast = document.createElement('div');
    toast.className = 'toast error';
    toast.textContent = "These cards don't combine!";
    document.getElementById('toast-container').appendChild(toast);
    
    setTimeout(() => toast.remove(), 2000);
  }
  
  showNotEnoughMomentum(cost) {
    const toast = document.createElement('div');
    toast.className = 'toast error';
    toast.textContent = `Need ${cost} momentum to combine!`;
    document.getElementById('toast-container').appendChild(toast);
    
    setTimeout(() => toast.remove(), 2000);
  }
  
  createParticleBurst() {
    // Create simple CSS-based particle effect
    const container = document.getElementById('discovery-popup');
    
    for (let i = 0; i < 20; i++) {
      const particle = document.createElement('div');
      particle.style.cssText = `
        position: absolute;
        width: 12px;
        height: 12px;
        background: ${['#fbbf24', '#38bdf8', '#ff6b9d', '#4ade80'][Math.floor(Math.random() * 4)]};
        border-radius: 50%;
        pointer-events: none;
        left: 50%;
        top: 50%;
      `;
      
      container.appendChild(particle);
      
      const angle = (Math.PI * 2 * i) / 20;
      const distance = 100 + Math.random() * 100;
      const duration = 0.5 + Math.random() * 0.3;
      
      gsap.to(particle, {
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
        opacity: 0,
        scale: 0,
        duration: duration,
        ease: 'power2.out',
        onComplete: () => particle.remove()
      });
    }
  }
  
  // Execute effect is now called when combo card is played
  executeEffect(effect) {
    if (!effect) return;
    
    switch (effect.type) {
      case 'damage':
        this.game.enemy.takeDamage(effect.value);
        this.game.combatSystem.stats.totalDamageDealt += effect.value;
        break;
        
      case 'damage_all':
        // For now, just damage the single enemy
        this.game.enemy.takeDamage(effect.value);
        this.game.combatSystem.stats.totalDamageDealt += effect.value;
        break;
        
      case 'heal':
        this.game.player.heal(effect.value);
        break;
        
      case 'shield':
        this.game.player.addShield(effect.value);
        break;
        
      case 'draw':
        this.game.deck.draw(effect.value);
        break;
        
      case 'momentum':
        this.game.momentumSystem.add(effect.value);
        break;
        
      case 'multi':
        effect.effects.forEach(e => this.executeEffect(e));
        break;
        
      default:
        console.warn('Unknown effect type:', effect.type);
    }
  }
  
  getDiscoveryCount() {
    return this.discoveredCombos.size;
  }
  
  getTotalCombinations() {
    return Object.keys(combinations).length;
  }
  
  getDiscoveryPercentage() {
    return Math.round((this.getDiscoveryCount() / this.getTotalCombinations()) * 100);
  }
  
  getNewDiscoveriesThisRun() {
    return this.newDiscoveriesThisRun;
  }
  
  resetRunDiscoveries() {
    this.newDiscoveriesThisRun = [];
  }
}
