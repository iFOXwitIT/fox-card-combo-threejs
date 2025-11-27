import * as THREE from 'three';
import gsap from 'gsap';

export class Enemy {
  constructor(enemyData, sceneManager) {
    this.data = enemyData;
    this.sceneManager = sceneManager;
    
    this.name = enemyData.name;
    this.hp = enemyData.hp;
    this.maxHp = enemyData.maxHp || enemyData.hp;
    this.shield = 0;
    
    this.intentType = null; // 'attack', 'shield', 'special'
    this.intentValue = 0;
    this.turnCounter = 0;
    
    this.mesh = null;
    
    this.createMesh();
    this.setNewIntent();
    this.updateUI();
  }
  
  createMesh() {
    // Create a procedural enemy visual
    const group = new THREE.Group();
    
    // Main body - circle/blob
    const bodyGeo = new THREE.CircleGeometry(1.2, 32);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: this.data.color || 0x7f8c8d,
      roughness: 0.6,
      metalness: 0.2
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.rotation.x = -Math.PI / 2;
    group.add(body);
    
    // Create face texture
    const faceCanvas = document.createElement('canvas');
    faceCanvas.width = 256;
    faceCanvas.height = 256;
    const ctx = faceCanvas.getContext('2d');
    
    // Background (transparent)
    ctx.clearRect(0, 0, 256, 256);
    
    // Eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(90, 100, 25, 0, Math.PI * 2);
    ctx.arc(166, 100, 25, 0, Math.PI * 2);
    ctx.fill();
    
    // Pupils
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(95, 105, 12, 0, Math.PI * 2);
    ctx.arc(171, 105, 12, 0, Math.PI * 2);
    ctx.fill();
    
    // Angry eyebrows
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(60, 70);
    ctx.lineTo(115, 85);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(196, 70);
    ctx.lineTo(141, 85);
    ctx.stroke();
    
    // Mouth - frown
    ctx.beginPath();
    ctx.arc(128, 180, 40, 0.2 * Math.PI, 0.8 * Math.PI, true);
    ctx.stroke();
    
    // Add tie for Office Drone
    if (this.data.hasTie) {
      ctx.fillStyle = '#e74c3c';
      ctx.beginPath();
      ctx.moveTo(128, 200);
      ctx.lineTo(110, 256);
      ctx.lineTo(128, 240);
      ctx.lineTo(146, 256);
      ctx.closePath();
      ctx.fill();
    }
    
    const faceTexture = new THREE.CanvasTexture(faceCanvas);
    faceTexture.minFilter = THREE.LinearFilter;
    
    const faceGeo = new THREE.PlaneGeometry(2.4, 2.4);
    const faceMat = new THREE.MeshBasicMaterial({
      map: faceTexture,
      transparent: true
    });
    const face = new THREE.Mesh(faceGeo, faceMat);
    face.rotation.x = -Math.PI / 2;
    face.position.y = 0.01;
    group.add(face);
    
    // Position enemy in enemy zone
    group.position.set(0, 0, -4);
    
    this.mesh = group;
    this.sceneManager.addToScene(this.mesh);
  }
  
  setNewIntent() {
    this.turnCounter++;
    
    // Pattern-based intent (alternating for Office Drone)
    if (this.data.pattern) {
      const patternIndex = (this.turnCounter - 1) % this.data.pattern.length;
      const intent = this.data.pattern[patternIndex];
      this.intentType = intent.type;
      this.intentValue = intent.value;
    } else {
      // Random intent
      if (Math.random() > 0.3) {
        this.intentType = 'attack';
        this.intentValue = this.data.attackDamage || 5;
      } else {
        this.intentType = 'shield';
        this.intentValue = this.data.shieldGain || 3;
      }
    }
    
    this.updateIntentUI();
  }
  
  performAction(player) {
    switch (this.intentType) {
      case 'attack':
        this.attackAnimation();
        const defeated = player.takeDamage(this.intentValue);
        return { type: 'attack', value: this.intentValue, playerDefeated: defeated };
        
      case 'shield':
        this.shield += this.intentValue;
        this.shieldAnimation();
        this.updateUI();
        return { type: 'shield', value: this.intentValue };
        
      default:
        return { type: 'none' };
    }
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
      this.hitAnimation();
    }
    
    this.showDamageNumber(amount);
    this.updateUI();
    
    return this.hp <= 0;
  }
  
  attackAnimation() {
    // Lunge forward
    gsap.to(this.mesh.position, {
      z: -2.5,
      duration: 0.15,
      ease: 'power2.out',
      onComplete: () => {
        gsap.to(this.mesh.position, {
          z: -4,
          duration: 0.3,
          ease: 'power2.inOut'
        });
      }
    });
  }
  
  hitAnimation() {
    // Flash red and shake
    const originalColor = this.mesh.children[0].material.color.getHex();
    
    gsap.to(this.mesh.children[0].material.color, {
      r: 1,
      g: 0.2,
      b: 0.2,
      duration: 0.1,
      onComplete: () => {
        gsap.to(this.mesh.children[0].material.color, {
          r: ((originalColor >> 16) & 255) / 255,
          g: ((originalColor >> 8) & 255) / 255,
          b: (originalColor & 255) / 255,
          duration: 0.2
        });
      }
    });
    
    // Shake
    const originalX = this.mesh.position.x;
    gsap.to(this.mesh.position, {
      x: originalX + 0.2,
      duration: 0.05,
      yoyo: true,
      repeat: 5,
      ease: 'power1.inOut',
      onComplete: () => {
        this.mesh.position.x = originalX;
      }
    });
  }
  
  shieldAnimation() {
    // Pulse scale
    gsap.to(this.mesh.scale, {
      x: 1.1,
      y: 1.1,
      z: 1.1,
      duration: 0.2,
      yoyo: true,
      repeat: 1,
      ease: 'power2.inOut'
    });
  }
  
  deathAnimation(callback) {
    gsap.to(this.mesh.scale, {
      x: 0,
      y: 0,
      z: 0,
      duration: 0.5,
      ease: 'power2.in'
    });
    
    gsap.to(this.mesh.position, {
      y: -2,
      duration: 0.5,
      ease: 'power2.in',
      onComplete: () => {
        this.mesh.visible = false;
        if (callback) callback();
      }
    });
  }
  
  showDamageNumber(amount) {
    const el = document.createElement('div');
    el.className = 'floating-number damage';
    el.textContent = `-${amount}`;
    
    // Position near enemy
    const enemyArea = document.getElementById('enemy-area');
    if (enemyArea) {
      const rect = enemyArea.getBoundingClientRect();
      el.style.left = `${rect.left + rect.width / 2}px`;
      el.style.top = `${rect.bottom}px`;
    } else {
      el.style.left = '50%';
      el.style.top = '150px';
    }
    
    document.getElementById('game-ui').appendChild(el);
    
    setTimeout(() => el.remove(), 1000);
  }
  
  updateUI() {
    // Update name
    const nameEl = document.getElementById('enemy-name');
    if (nameEl) {
      nameEl.textContent = this.name;
    }
    
    // Update HP bar
    const hpPercent = (this.hp / this.maxHp) * 100;
    const hpFillEl = document.getElementById('enemy-hp-fill');
    const hpTextEl = document.getElementById('enemy-hp-text');
    
    if (hpFillEl) {
      gsap.to(hpFillEl, {
        width: `${hpPercent}%`,
        duration: 0.3,
        ease: 'power2.out'
      });
    }
    
    if (hpTextEl) {
      hpTextEl.textContent = `${this.hp} / ${this.maxHp}`;
    }
    
    // Update shield display
    const shieldEl = document.getElementById('enemy-shield');
    const shieldValueEl = document.getElementById('enemy-shield-value');
    
    if (shieldEl) {
      if (this.shield > 0) {
        shieldEl.classList.remove('hidden');
        shieldValueEl.textContent = this.shield;
      } else {
        shieldEl.classList.add('hidden');
      }
    }
  }
  
  updateIntentUI() {
    const intentIconEl = document.getElementById('intent-icon');
    const intentValueEl = document.getElementById('intent-value');
    
    if (intentIconEl && intentValueEl) {
      switch (this.intentType) {
        case 'attack':
          intentIconEl.textContent = '⚔️';
          intentValueEl.textContent = this.intentValue;
          intentIconEl.style.color = '#ff4757';
          break;
        case 'shield':
          intentIconEl.textContent = '🛡️';
          intentValueEl.textContent = this.intentValue;
          intentIconEl.style.color = '#a0a0a0';
          break;
        default:
          intentIconEl.textContent = '❓';
          intentValueEl.textContent = '';
      }
    }
  }
  
  isAlive() {
    return this.hp > 0;
  }
  
  destroy() {
    gsap.killTweensOf(this.mesh.position);
    gsap.killTweensOf(this.mesh.scale);
    
    this.sceneManager.removeFromScene(this.mesh);
    
    // Dispose of geometries and materials
    this.mesh.traverse(child => {
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (child.material.map) child.material.map.dispose();
        child.material.dispose();
      }
    });
  }
}

// Enemy templates
export const ENEMIES = {
  office_drone: {
    name: 'Office Drone',
    hp: 30,
    color: 0x7f8c8d,
    hasTie: true,
    pattern: [
      { type: 'attack', value: 5 },
      { type: 'shield', value: 3 }
    ]
  },
  
  angry_manager: {
    name: 'Angry Manager',
    hp: 45,
    color: 0xc0392b,
    hasTie: true,
    pattern: [
      { type: 'attack', value: 7 },
      { type: 'attack', value: 4 },
      { type: 'shield', value: 5 }
    ]
  },
  
  coffee_machine: {
    name: 'Rogue Coffee Machine',
    hp: 25,
    color: 0x2c3e50,
    pattern: [
      { type: 'attack', value: 3 },
      { type: 'attack', value: 3 },
      { type: 'attack', value: 8 }
    ]
  }
};

