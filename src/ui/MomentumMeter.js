import gsap from 'gsap';

export class MomentumMeter {
  constructor() {
    this.elements = {
      meter: document.getElementById('momentum-meter'),
      fill: document.getElementById('momentum-fill'),
      preview: document.getElementById('momentum-preview'),
      text: document.getElementById('momentum-text'),
      combineReady: document.getElementById('combine-ready')
    };
    
    this.max = 20;
  }
  
  update(current) {
    const percent = Math.min((current / this.max) * 100, 100);
    
    gsap.to(this.elements.fill, {
      height: `${percent}%`,
      duration: 0.3,
      ease: 'power2.out'
    });
    
    this.elements.text.textContent = current;
    
    // Show/hide combine ready indicator
    if (current >= 5) {
      this.elements.combineReady.classList.remove('hidden');
    } else {
      this.elements.combineReady.classList.add('hidden');
    }
  }
  
  showPreview(amount, current) {
    const previewPercent = Math.min(((current + amount) / this.max) * 100, 100);
    
    this.elements.preview.style.height = `${previewPercent}%`;
    this.elements.preview.style.opacity = '1';
  }
  
  hidePreview() {
    this.elements.preview.style.opacity = '0';
  }
  
  pulseGain() {
    gsap.fromTo(this.elements.meter,
      { boxShadow: '0 0 20px rgba(0, 212, 255, 0.3)' },
      {
        boxShadow: '0 0 40px rgba(0, 212, 255, 0.8)',
        duration: 0.2,
        yoyo: true,
        repeat: 1
      }
    );
  }
  
  animateReset() {
    gsap.to(this.elements.fill, {
      height: '0%',
      duration: 0.5,
      ease: 'power2.in'
    });
  }
}

