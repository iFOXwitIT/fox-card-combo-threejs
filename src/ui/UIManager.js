// UI Manager for Mo Better
// Handles all HTML overlay interactions and updates

export class UIManager {
  constructor(game) {
    this.game = game;
    
    // Cache DOM elements
    this.elements = {
      // Enemy
      enemyName: document.getElementById('enemy-name'),
      enemyHpBar: document.getElementById('enemy-hp-bar'),
      enemyHpFill: document.getElementById('enemy-hp-fill'),
      enemyHpText: document.getElementById('enemy-hp-text'),
      enemyIntent: document.getElementById('enemy-intent'),
      intentIcon: document.getElementById('intent-icon'),
      intentValue: document.getElementById('intent-value'),
      enemyShield: document.getElementById('enemy-shield'),
      enemyShieldValue: document.getElementById('enemy-shield-value'),
      
      // Player
      playerHpBar: document.getElementById('player-hp-bar'),
      playerHpFill: document.getElementById('player-hp-fill'),
      playerHpText: document.getElementById('player-hp-text'),
      playerShield: document.getElementById('player-shield'),
      playerShieldValue: document.getElementById('player-shield-value'),
      
      // Momentum
      momentumMeter: document.getElementById('momentum-meter'),
      momentumFill: document.getElementById('momentum-fill'),
      momentumText: document.getElementById('momentum-text'),
      momentumPreview: document.getElementById('momentum-preview'),
      combineReady: document.getElementById('combine-ready'),
      
      // Deck info
      drawCount: document.getElementById('draw-count'),
      discardCount: document.getElementById('discard-count'),
      
      // Buttons
      endTurnBtn: document.getElementById('end-turn-btn'),
      
      // Combine mode
      combineMode: document.getElementById('combine-mode'),
      cancelCombine: document.getElementById('cancel-combine'),
      
      // Popups
      discoveryPopup: document.getElementById('discovery-popup'),
      eurekaText: document.getElementById('eureka-text'),
      comboName: document.getElementById('combo-name'),
      comboDescription: document.getElementById('combo-description'),
      momentumBonus: document.getElementById('momentum-bonus'),
      
      // Toast
      toastContainer: document.getElementById('toast-container'),
      
      // Game end
      gameEndScreen: document.getElementById('game-end-screen'),
      gameEndTitle: document.getElementById('game-end-title'),
      gameEndStats: document.getElementById('game-end-stats'),
      playAgainBtn: document.getElementById('play-again-btn')
    };
  }
  
  showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    this.elements.toastContainer.appendChild(toast);
    
    setTimeout(() => {
      toast.remove();
    }, 2000);
  }
  
  showFloatingNumber(value, type, position) {
    const el = document.createElement('div');
    el.className = `floating-number ${type}`;
    
    if (type === 'damage') {
      el.textContent = `-${value}`;
    } else if (type === 'heal' || type === 'momentum') {
      el.textContent = `+${value}`;
    } else {
      el.textContent = value;
    }
    
    if (position.x !== undefined && position.y !== undefined) {
      el.style.left = `${position.x}px`;
      el.style.top = `${position.y}px`;
    }
    
    document.getElementById('game-ui').appendChild(el);
    
    setTimeout(() => el.remove(), 1000);
  }
  
  updateEnemyHP(current, max) {
    const percent = (current / max) * 100;
    this.elements.enemyHpFill.style.width = `${percent}%`;
    this.elements.enemyHpText.textContent = `${current} / ${max}`;
  }
  
  updatePlayerHP(current, max) {
    const percent = (current / max) * 100;
    this.elements.playerHpFill.style.width = `${percent}%`;
    this.elements.playerHpText.textContent = `${current} / ${max}`;
  }
  
  updateMomentum(current, max = 20) {
    const percent = Math.min((current / max) * 100, 100);
    this.elements.momentumFill.style.height = `${percent}%`;
    this.elements.momentumText.textContent = current;
    
    if (current >= 5) {
      this.elements.combineReady.classList.remove('hidden');
    } else {
      this.elements.combineReady.classList.add('hidden');
    }
  }
  
  updateDeckInfo(drawCount, discardCount) {
    this.elements.drawCount.textContent = drawCount;
    this.elements.discardCount.textContent = discardCount;
  }
  
  setEndTurnEnabled(enabled) {
    this.elements.endTurnBtn.disabled = !enabled;
  }
  
  showCombineMode(show) {
    if (show) {
      this.elements.combineMode.classList.remove('hidden');
    } else {
      this.elements.combineMode.classList.add('hidden');
    }
  }
  
  hideAllPopups() {
    this.elements.discoveryPopup.classList.add('hidden');
    this.elements.gameEndScreen.classList.add('hidden');
    this.elements.combineMode.classList.add('hidden');
  }
}

