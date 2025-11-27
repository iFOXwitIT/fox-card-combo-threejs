import gsap from 'gsap';

export class HealthBars {
  constructor() {
    this.elements = {
      player: {
        bar: document.getElementById('player-hp-bar'),
        fill: document.getElementById('player-hp-fill'),
        text: document.getElementById('player-hp-text'),
        shield: document.getElementById('player-shield'),
        shieldValue: document.getElementById('player-shield-value')
      },
      enemy: {
        bar: document.getElementById('enemy-hp-bar'),
        fill: document.getElementById('enemy-hp-fill'),
        text: document.getElementById('enemy-hp-text'),
        shield: document.getElementById('enemy-shield'),
        shieldValue: document.getElementById('enemy-shield-value')
      }
    };
  }
  
  updatePlayerHP(current, max) {
    this.updateHP('player', current, max);
  }
  
  updateEnemyHP(current, max) {
    this.updateHP('enemy', current, max);
  }
  
  updateHP(type, current, max) {
    const el = this.elements[type];
    if (!el) return;
    
    const percent = Math.max(0, (current / max) * 100);
    
    gsap.to(el.fill, {
      width: `${percent}%`,
      duration: 0.3,
      ease: 'power2.out'
    });
    
    if (el.text) {
      el.text.textContent = `${current} / ${max}`;
    }
  }
  
  updatePlayerShield(value) {
    this.updateShield('player', value);
  }
  
  updateEnemyShield(value) {
    this.updateShield('enemy', value);
  }
  
  updateShield(type, value) {
    const el = this.elements[type];
    if (!el || !el.shield) return;
    
    if (value > 0) {
      el.shield.classList.remove('hidden');
      el.shieldValue.textContent = value;
    } else {
      el.shield.classList.add('hidden');
    }
  }
  
  flashDamage(type) {
    const el = this.elements[type];
    if (!el || !el.fill) return;
    
    // Flash red briefly
    gsap.fromTo(el.fill, 
      { filter: 'brightness(2)' },
      { filter: 'brightness(1)', duration: 0.2 }
    );
  }
  
  flashHeal(type) {
    const el = this.elements[type];
    if (!el || !el.fill) return;
    
    // Flash bright briefly
    gsap.fromTo(el.fill,
      { filter: 'brightness(1.5) saturate(1.5)' },
      { filter: 'brightness(1) saturate(1)', duration: 0.3 }
    );
  }
}

