import * as THREE from 'three';
import { audioSystem } from '../systems/AudioSystem.js';

export class InputManager {
  constructor(sceneManager, game) {
    this.sceneManager = sceneManager;
    this.game = game;
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    
    this.hoveredCard = null;
    this.focusedCard = null;  // The card currently in focus view
    
    this.enabled = true;
    
    this.initEvents();
  }
  
  initEvents() {
    const canvas = this.sceneManager.canvas;
    
    // Pointer events for mouse and touch support
    canvas.addEventListener('pointermove', (e) => this.onPointerMove(e));
    canvas.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    
    // Prevent context menu on right-click
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  
  updateMouse(event) {
    this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
  }
  
  raycastCards() {
    this.raycaster.setFromCamera(this.mouse, this.sceneManager.camera);
    
    // Only check cards in the scene
    const cardMeshes = this.sceneManager.cards.filter(card => card.visible);
    const intersects = this.raycaster.intersectObjects(cardMeshes, true);
    
    if (intersects.length > 0) {
      // Find the card object (might have hit a child mesh)
      let cardMesh = intersects[0].object;
      while (cardMesh.parent && !cardMesh.userData.card) {
        cardMesh = cardMesh.parent;
      }
      return cardMesh.userData.card ? cardMesh : null;
    }
    return null;
  }
  
  onPointerMove(event) {
    if (!this.enabled) return;
    
    this.updateMouse(event);
    
    // Hover detection
    const cardMesh = this.raycastCards();
    
    if (cardMesh !== this.hoveredCard?.mesh) {
      // Unhover previous card
      if (this.hoveredCard && !this.hoveredCard.isFocused && !this.hoveredCard.isCombineTarget) {
        this.hoveredCard.setHovered(false);
      }
      
      // Hover new card
      if (cardMesh && cardMesh.userData.card) {
        const card = cardMesh.userData.card;
        
        // In combine mode, only allow hovering combine targets
        if (this.game && this.game.combineMode) {
          if (card.isCombineTarget) {
            this.hoveredCard = card;
            // Combine targets already have highlight, just play sound
            audioSystem.playCardHover();
          } else {
            this.hoveredCard = null;
          }
        } else if (card.inHand && !card.isFocused) {
          // Normal mode - hover cards in hand
          this.hoveredCard = card;
          this.hoveredCard.setHovered(true);
          audioSystem.playCardHover();
          
          // Show momentum preview on hover
          if (this.game && this.game.momentumSystem) {
            this.game.momentumSystem.showPreview(this.hoveredCard.data.momentum);
          }
        } else {
          this.hoveredCard = null;
          if (this.game && this.game.momentumSystem) {
            this.game.momentumSystem.hidePreview();
          }
        }
      } else {
        if (this.game && this.game.momentumSystem) {
          this.game.momentumSystem.hidePreview();
        }
        this.hoveredCard = null;
      }
    }
  }
  
  onPointerDown(event) {
    if (!this.enabled) return;
    
    this.updateMouse(event);
    const cardMesh = this.raycastCards();
    
    if (cardMesh && cardMesh.userData.card) {
      const card = cardMesh.userData.card;
      
      // If in combine mode, handle combine target selection
      if (this.game && this.game.combineMode) {
        this.game.handleCombineSelection(card);
        return;
      }
      
      // If clicking on the already focused card, do nothing (use buttons)
      if (card.isFocused) {
        return;
      }
      
      // If a card is already focused, unfocus it first
      if (this.focusedCard && this.focusedCard !== card) {
        this.unfocusCard();
      }
      
      // If card is in hand (not a combine target), focus it
      if (card.inHand && !card.isCombineTarget) {
        this.focusCard(card);
      }
    } else {
      // Clicked on empty space
      if (this.game && this.game.combineMode) {
        // In combine mode, clicking empty space cancels
        this.game.exitCombineMode();
      } else if (this.focusedCard) {
        // Normal mode, unfocus current card
        this.unfocusCard();
      }
    }
  }
  
  // Focus a card (show it prominently and display action buttons)
  focusCard(card) {
    this.focusedCard = card;
    
    // Animate to focus view
    card.animateToFocusView(() => {
      // Show action panel
      if (this.game) {
        this.game.showCardActionPanel(card);
      }
    });
    
    audioSystem.playCardPlay();
    
    // Hide momentum preview
    if (this.game && this.game.momentumSystem) {
      this.game.momentumSystem.hidePreview();
    }
  }
  
  // Unfocus the current card
  unfocusCard(callback) {
    if (!this.focusedCard) {
      if (callback) callback();
      return;
    }
    
    const card = this.focusedCard;
    this.focusedCard = null;
    
    // Hide action panel
    if (this.game) {
      this.game.hideCardActionPanel();
    }
    
    // Animate back to hand
    card.animateBackToHand(callback);
  }
  
  // Get the currently focused card
  getFocusedCard() {
    return this.focusedCard;
  }
  
  // Clear focus without animation (for when card is played/discarded)
  clearFocus() {
    if (this.focusedCard) {
      this.focusedCard.stopFocusIdleAnimation();
    }
    this.focusedCard = null;
    if (this.game) {
      this.game.hideCardActionPanel();
    }
  }
  
  setEnabled(enabled) {
    this.enabled = enabled;
    
    if (!enabled) {
      // Clear any active states
      if (this.hoveredCard && !this.hoveredCard.isFocused) {
        this.hoveredCard.setHovered(false);
        this.hoveredCard = null;
      }
    }
  }
}
