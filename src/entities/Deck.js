import { Card } from './Card.js';
import { createStarterDeck } from '../data/cards.js';
import gsap from 'gsap';

export class Deck {
  constructor(sceneManager) {
    this.sceneManager = sceneManager;
    
    this.drawPile = [];
    this.hand = [];
    this.discardPile = [];
    this.comboCards = []; // Track combo cards separately (they don't reshuffle)
    
    this.maxHandSize = 7;
    
    // UI elements
    this.drawCountEl = document.getElementById('draw-count');
    this.discardCountEl = document.getElementById('discard-count');
  }
  
  initialize(cardDataArray = null) {
    // Clear existing cards
    this.clearAll();
    
    // Use provided cards or create starter deck
    const cards = cardDataArray || createStarterDeck();
    
    // Create Card instances
    cards.forEach(cardData => {
      const card = new Card(cardData, this.sceneManager);
      this.sceneManager.addCard(card.mesh);
      this.drawPile.push(card);
    });
    
    // Shuffle the deck
    this.shuffle();
    this.updateUI();
  }
  
  shuffle() {
    // Fisher-Yates shuffle
    for (let i = this.drawPile.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.drawPile[i], this.drawPile[j]] = [this.drawPile[j], this.drawPile[i]];
    }
  }
  
  draw(count = 1) {
    const drawn = [];
    
    for (let i = 0; i < count; i++) {
      if (this.hand.length >= this.maxHandSize) {
        break; // Hand is full
      }
      
      // Reshuffle if draw pile is empty
      if (this.drawPile.length === 0) {
        if (this.discardPile.length === 0) {
          break; // No cards left
        }
        this.reshuffle();
      }
      
      const card = this.drawPile.pop();
      if (card) {
        this.hand.push(card);
        drawn.push(card);
      }
    }
    
    // Update hand positions and animate
    this.updateHandPositions();
    
    // Animate drawn cards to hand
    drawn.forEach((card, index) => {
      // Stagger the draw animation
      gsap.delayedCall(index * 0.1, () => {
        card.animateToHand();
      });
    });
    
    this.updateUI();
    return drawn;
  }
  
  // Add a card directly to hand (for combo cards)
  addCardToHand(card) {
    if (this.hand.length >= this.maxHandSize) {
      // Hand is full, show a warning
      const toast = document.createElement('div');
      toast.className = 'toast info';
      toast.textContent = 'Hand is full!';
      document.getElementById('toast-container').appendChild(toast);
      setTimeout(() => toast.remove(), 2000);
      
      // Discard the combo card
      if (card.isComboCard) {
        this.comboCards.push(card);
      }
      this.discardPile.push(card);
      card.mesh.visible = false;
      this.updateUI();
      return;
    }
    
    // Track combo cards
    if (card.isComboCard) {
      this.comboCards.push(card);
    }
    
    this.hand.push(card);
    
    // Update hand positions
    this.updateHandPositions();
    
    // Animate the card to its hand position
    card.animateToHand();
    
    this.updateUI();
  }
  
  discard(card) {
    const index = this.hand.indexOf(card);
    if (index > -1) {
      this.hand.splice(index, 1);
      card.inHand = false;
      this.discardPile.push(card);
      
      // Update remaining hand positions
      this.updateHandPositions();
      this.updateUI();
    }
  }
  
  discardWithAnimation(card, callback) {
    const index = this.hand.indexOf(card);
    if (index > -1) {
      this.hand.splice(index, 1);
      card.inHand = false;
      
      card.animateToDiscard(() => {
        this.discardPile.push(card);
        this.updateUI();
        if (callback) callback();
      });
      
      // Update remaining hand positions
      this.updateHandPositions();
    }
  }
  
  reshuffle() {
    // Move all non-combo cards from discard to draw pile
    const regularCards = [];
    const comboCardsToKeep = [];
    
    while (this.discardPile.length > 0) {
      const card = this.discardPile.pop();
      if (card.isComboCard) {
        // Combo cards don't go back to draw pile
        comboCardsToKeep.push(card);
      } else {
        card.reset();
        regularCards.push(card);
      }
    }
    
    // Add regular cards to draw pile
    this.drawPile.push(...regularCards);
    
    // Keep combo cards in discard (they're one-time use)
    this.discardPile.push(...comboCardsToKeep);
    
    this.shuffle();
    this.updateUI();
    
    // Visual feedback for reshuffle
    this.showReshuffleAnimation();
  }
  
  showReshuffleAnimation() {
    // Could add a particle effect or notification here
    const toast = document.createElement('div');
    toast.className = 'toast info';
    toast.textContent = 'Deck reshuffled!';
    document.getElementById('toast-container').appendChild(toast);
    
    setTimeout(() => toast.remove(), 2000);
  }
  
  updateHandPositions() {
    this.hand.forEach((card, index) => {
      card.setHandPosition(index, this.hand.length);
    });
    
    // Animate existing cards to new positions
    this.hand.forEach(card => {
      if (card.mesh.position.x > -10 && !card.isFocused) { // Only animate if already in view and not focused
        card.returnToHand();
      }
    });
  }
  
  updateUI() {
    if (this.drawCountEl) {
      this.drawCountEl.textContent = this.drawPile.length;
    }
    if (this.discardCountEl) {
      this.discardCountEl.textContent = this.discardPile.length;
    }
  }
  
  getHandCards() {
    return [...this.hand];
  }
  
  getHandSize() {
    return this.hand.length;
  }
  
  getDeckSize() {
    return this.drawPile.length;
  }
  
  getDiscardSize() {
    return this.discardPile.length;
  }
  
  clearAll() {
    // Destroy all card objects
    [...this.drawPile, ...this.hand, ...this.discardPile].forEach(card => {
      this.sceneManager.removeCard(card.mesh);
      card.destroy();
    });
    
    // Destroy combo cards
    this.comboCards.forEach(card => {
      this.sceneManager.removeCard(card.mesh);
      card.destroy();
    });
    
    this.drawPile = [];
    this.hand = [];
    this.discardPile = [];
    this.comboCards = [];
    this.updateUI();
  }
  
  discardHand() {
    // Discard all cards in hand at end of turn
    const handCopy = [...this.hand];
    handCopy.forEach((card, index) => {
      gsap.delayedCall(index * 0.05, () => {
        this.discardWithAnimation(card);
      });
    });
  }
  
  setCombineHighlightAll(highlight) {
    this.hand.forEach(card => {
      card.setCombineHighlight(highlight);
    });
  }
  
  findCardInHand(cardId) {
    return this.hand.find(card => card.data.id === cardId);
  }
  
  countCardsInHand(cardId) {
    return this.hand.filter(card => card.data.id === cardId).length;
  }
}
