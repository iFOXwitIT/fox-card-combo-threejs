import gsap from 'gsap';

export class MomentumSystem {
  constructor() {
    this.current = 0;
    this.max = 20; // Display max (no hard cap)
    this.combineThreshold = 5;
    this.discoveryCost = 3;
    
    // UI elements
    this.meterEl = document.getElementById('momentum-meter');
    this.fillEl = document.getElementById('momentum-fill');
    this.previewEl = document.getElementById('momentum-preview');
    this.textEl = document.getElementById('momentum-text');
    this.combineReadyEl = document.getElementById('combine-ready');
    
    this.updateUI();
  }
  
  add(amount, showAnimation = true) {
    const oldValue = this.current;
    this.current += amount;
    
    if (showAnimation) {
      this.animateGain(amount);
    }
    
    this.updateUI();
    this.checkCombineReady();
    
    return this.current;
  }
  
  spend(amount) {
    if (this.current < amount) {
      return false;
    }
    
    this.current -= amount;
    this.animateSpend(amount);
    this.updateUI();
    this.checkCombineReady();
    
    return true;
  }
  
  reset() {
    if (this.current > 0) {
      this.animateReset();
    }
    this.current = 0;
    this.updateUI();
    this.checkCombineReady();
  }
  
  canCombine() {
    return this.current >= this.combineThreshold;
  }
  
  canDiscovery() {
    return this.current >= this.discoveryCost;
  }
  
  getCombineCost(isNewDiscovery) {
    return isNewDiscovery ? this.discoveryCost : this.combineThreshold;
  }
  
  showPreview(amount) {
    if (this.previewEl) {
      const currentPercent = (this.current / this.max) * 100;
      const previewPercent = Math.min(((this.current + amount) / this.max) * 100, 100);
      
      this.previewEl.style.height = `${previewPercent}%`;
      this.previewEl.style.opacity = '1';
    }
  }
  
  hidePreview() {
    if (this.previewEl) {
      this.previewEl.style.opacity = '0';
    }
  }
  
  animateGain(amount) {
    // Pulse the meter
    gsap.fromTo(this.meterEl, 
      { boxShadow: '0 0 20px rgba(0, 212, 255, 0.3)' },
      { 
        boxShadow: '0 0 40px rgba(0, 212, 255, 0.8)',
        duration: 0.2,
        yoyo: true,
        repeat: 1
      }
    );
    
    // Animate the number
    gsap.fromTo(this.textEl,
      { scale: 1 },
      {
        scale: 1.3,
        duration: 0.15,
        yoyo: true,
        repeat: 1,
        ease: 'power2.out'
      }
    );
    
    // Show floating momentum number
    this.showFloatingMomentum(`+${amount}`);
  }
  
  animateSpend(amount) {
    // Shrink animation
    gsap.fromTo(this.textEl,
      { scale: 1 },
      {
        scale: 0.8,
        duration: 0.15,
        yoyo: true,
        repeat: 1,
        ease: 'power2.out'
      }
    );
  }
  
  animateReset() {
    // Drain animation
    gsap.to(this.fillEl, {
      height: '0%',
      duration: 0.5,
      ease: 'power2.in'
    });
    
    // Fade pulse
    gsap.fromTo(this.meterEl,
      { borderColor: '#00d4ff' },
      {
        borderColor: '#333',
        duration: 0.3,
        yoyo: true,
        repeat: 1
      }
    );
  }
  
  showFloatingMomentum(text) {
    const el = document.createElement('div');
    el.className = 'floating-number momentum';
    el.textContent = text;
    
    // Position near momentum meter
    if (this.meterEl) {
      const rect = this.meterEl.getBoundingClientRect();
      el.style.left = `${rect.left - 50}px`;
      el.style.top = `${rect.top + rect.height / 2}px`;
    }
    
    document.getElementById('game-ui').appendChild(el);
    
    setTimeout(() => el.remove(), 1000);
  }
  
  updateUI() {
    // Update fill bar
    const percent = Math.min((this.current / this.max) * 100, 100);
    
    if (this.fillEl) {
      gsap.to(this.fillEl, {
        height: `${percent}%`,
        duration: 0.3,
        ease: 'power2.out'
      });
    }
    
    // Update text
    if (this.textEl) {
      this.textEl.textContent = this.current;
    }
    
    // Hide preview
    this.hidePreview();
  }
  
  checkCombineReady() {
    if (this.combineReadyEl) {
      if (this.canCombine()) {
        this.combineReadyEl.classList.remove('hidden');
      } else {
        this.combineReadyEl.classList.add('hidden');
      }
    }
  }
  
  // Eureka bonus when discovering new combination
  applyEurekaBonus() {
    this.add(4, true);
    
    // Extra celebration animation
    gsap.fromTo(this.meterEl,
      { boxShadow: '0 0 20px rgba(255, 215, 0, 0.3)' },
      {
        boxShadow: '0 0 60px rgba(255, 215, 0, 1)',
        duration: 0.3,
        yoyo: true,
        repeat: 2
      }
    );
  }
  
  getValue() {
    return this.current;
  }
}

