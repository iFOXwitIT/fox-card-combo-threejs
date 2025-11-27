import gsap from 'gsap';

export class Player {
  constructor() {
    this.hp = 50;
    this.maxHp = 50;
    this.shield = 0;
    
    // UI elements
    this.hpFillEl = document.getElementById('player-hp-fill');
    this.hpTextEl = document.getElementById('player-hp-text');
    this.shieldEl = document.getElementById('player-shield');
    this.shieldValueEl = document.getElementById('player-shield-value');
    
    this.updateUI();
  }
  
  takeDamage(amount) {
    let remaining = amount;
    
    // Shield absorbs damage first
    if (this.shield > 0) {
      if (this.shield >= remaining) {
        this.shield -= remaining;
        remaining = 0;
      } else {
        remaining -= this.shield;
        this.shield = 0;
      }
    }
    
    // Apply remaining damage to HP
    if (remaining > 0) {
      this.hp = Math.max(0, this.hp - remaining);
      this.screenShake();
    }
    
    this.updateUI();
    this.showDamageNumber(amount);
    
    return this.hp <= 0;
  }
  
  heal(amount) {
    const oldHp = this.hp;
    this.hp = Math.min(this.maxHp, this.hp + amount);
    const actualHeal = this.hp - oldHp;
    
    if (actualHeal > 0) {
      this.showHealNumber(actualHeal);
    }
    
    this.updateUI();
    return actualHeal;
  }
  
  addShield(amount) {
    this.shield += amount;
    this.updateUI();
    this.showShieldNumber(amount);
  }
  
  resetShield() {
    this.shield = 0;
    this.updateUI();
  }
  
  updateUI() {
    // Update HP bar
    const hpPercent = (this.hp / this.maxHp) * 100;
    
    if (this.hpFillEl) {
      gsap.to(this.hpFillEl, {
        width: `${hpPercent}%`,
        duration: 0.3,
        ease: 'power2.out'
      });
    }
    
    if (this.hpTextEl) {
      this.hpTextEl.textContent = `${this.hp} / ${this.maxHp}`;
    }
    
    // Update shield display
    if (this.shieldEl) {
      if (this.shield > 0) {
        this.shieldEl.classList.remove('hidden');
        this.shieldValueEl.textContent = this.shield;
      } else {
        this.shieldEl.classList.add('hidden');
      }
    }
  }
  
  screenShake() {
    const gameContainer = document.getElementById('game-container');
    if (gameContainer) {
      gameContainer.classList.add('screen-shake');
      setTimeout(() => {
        gameContainer.classList.remove('screen-shake');
      }, 300);
    }
  }
  
  showDamageNumber(amount) {
    this.showFloatingNumber(`-${amount}`, 'damage', 'player');
  }
  
  showHealNumber(amount) {
    this.showFloatingNumber(`+${amount}`, 'heal', 'player');
  }
  
  showShieldNumber(amount) {
    this.showFloatingNumber(`+${amount} 🛡️`, 'shield', 'player');
  }
  
  showFloatingNumber(text, type, position) {
    const el = document.createElement('div');
    el.className = `floating-number ${type}`;
    el.textContent = text;
    
    // Position near player HP bar
    const hpBar = document.getElementById('player-hp-bar');
    if (hpBar) {
      const rect = hpBar.getBoundingClientRect();
      el.style.left = `${rect.left + rect.width / 2}px`;
      el.style.top = `${rect.top}px`;
    } else {
      el.style.left = '50%';
      el.style.bottom = '150px';
    }
    
    document.getElementById('game-ui').appendChild(el);
    
    setTimeout(() => el.remove(), 1000);
  }
  
  reset() {
    this.hp = this.maxHp;
    this.shield = 0;
    this.updateUI();
  }
  
  isAlive() {
    return this.hp > 0;
  }
}

