// Audio System for Mo Better
// Placeholder implementation - uses Howler.js when sounds are added

// For now, we'll use simple Web Audio API for basic feedback sounds
// This can be expanded with Howler.js when actual audio files are added

export class AudioSystem {
  constructor() {
    this.enabled = true;
    this.volume = 0.5;
    
    // Initialize Web Audio context on first user interaction
    this.audioContext = null;
    this.initialized = false;
    
    // Bind init to first user interaction
    document.addEventListener('click', () => this.init(), { once: true });
    document.addEventListener('touchstart', () => this.init(), { once: true });
  }
  
  init() {
    if (this.initialized) return;
    
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.initialized = true;
      console.log('Audio system initialized');
    } catch (e) {
      console.warn('Web Audio not supported:', e);
    }
  }
  
  // Simple oscillator-based sound effects
  playTone(frequency, duration, type = 'sine', volume = this.volume) {
    if (!this.initialized || !this.enabled || !this.audioContext) return;
    
    try {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      oscillator.frequency.value = frequency;
      oscillator.type = type;
      
      gainNode.gain.setValueAtTime(volume * 0.1, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
      
      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + duration);
    } catch (e) {
      // Silently fail
    }
  }
  
  // Sound effect methods
  playCardHover() {
    this.playTone(800, 0.05, 'sine', 0.2);
  }
  
  playCardPlay() {
    this.playTone(400, 0.1, 'square', 0.3);
    setTimeout(() => this.playTone(600, 0.1, 'square', 0.2), 50);
  }
  
  playDamage() {
    this.playTone(150, 0.15, 'sawtooth', 0.4);
  }
  
  playMomentumGain() {
    this.playTone(600, 0.1, 'sine', 0.3);
    setTimeout(() => this.playTone(800, 0.1, 'sine', 0.2), 100);
  }
  
  playCombine() {
    this.playTone(400, 0.1, 'sine', 0.3);
    setTimeout(() => this.playTone(600, 0.1, 'sine', 0.3), 100);
    setTimeout(() => this.playTone(900, 0.2, 'sine', 0.4), 200);
  }
  
  playDiscovery() {
    // Triumphant fanfare
    const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.3, 'sine', 0.4), i * 150);
    });
  }
  
  playVictory() {
    const notes = [523, 659, 784, 1047, 1319]; // C5, E5, G5, C6, E6
    notes.forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.4, 'sine', 0.5), i * 200);
    });
  }
  
  playDefeat() {
    const notes = [400, 350, 300, 250];
    notes.forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.3, 'sawtooth', 0.3), i * 200);
    });
  }
  
  playButton() {
    this.playTone(500, 0.05, 'square', 0.2);
  }
  
  playError() {
    this.playTone(200, 0.2, 'sawtooth', 0.3);
  }
  
  playEndTurn() {
    this.playTone(300, 0.15, 'triangle', 0.3);
  }
  
  setEnabled(enabled) {
    this.enabled = enabled;
  }
  
  setVolume(volume) {
    this.volume = Math.max(0, Math.min(1, volume));
  }
}

// Singleton instance
export const audioSystem = new AudioSystem();

