import { Game } from './core/Game.js';

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', () => {
  console.log('🎮 Mo Better - Starting up...');
  
  // Get canvas element
  const canvas = document.getElementById('game-canvas');
  
  if (!canvas) {
    console.error('Canvas element not found!');
    return;
  }
  
  // Create game instance
  const game = new Game(canvas);
  
  // Start the game
  game.start();
  
  // Expose game instance for debugging
  window.game = game;
  
  console.log('🎮 Mo Better - Ready!');
  console.log('💡 Tip: Try combining cards when you have 5+ momentum!');
  console.log('📖 Discoveries are saved automatically.');
});

