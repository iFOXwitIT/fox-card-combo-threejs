# Mo Better - Deck-Building Roguelike

A playful deck-builder where discovering hilarious card combinations is just as rewarding as winning. Built with Three.js.

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

The game will open at http://localhost:3000

## How to Play

### Core Mechanics

**Momentum System:**
- Each card has two values: **Impact** (damage) and **Momentum** (resource)
- Playing a card deals its Impact damage AND adds its Momentum to your pool
- Momentum resets to 0 at the end of each turn
- Every card is always playable - no "can't afford it" moments!

**Combination System:**
- When you have 5+ Momentum, click a card to enter Combine Mode
- Select a second card to attempt a combination
- First-time discoveries cost only 3 Momentum and grant +4 bonus!
- There are 25 unique combinations to discover

### Controls

- **Drag cards** to the play area to play them
- **Click a card** when you have 5+ momentum to enter Combine Mode
- **Click "End Turn"** to end your turn and let the enemy act
- **Click "Cancel"** to exit Combine Mode

### Tips

- Build momentum with low-impact cards, then unleash powerful combos
- Discovering new combinations gives you a momentum bonus
- The enemy shows their intent - plan accordingly!
- Combinations persist across runs - keep experimenting!

## Tech Stack

- **Three.js** - 3D rendering
- **GSAP** - Smooth animations
- **Howler.js** - Audio (placeholder sounds implemented)
- **Vite** - Build tool

## Project Structure

```
src/
├── main.js              # Entry point
├── styles.css           # UI styles
├── core/
│   ├── Game.js          # Main game controller
│   ├── SceneManager.js  # Three.js scene management
│   └── InputManager.js  # Mouse/touch handling
├── entities/
│   ├── Card.js          # Card class with 3D mesh
│   ├── Deck.js          # Deck management
│   ├── Enemy.js         # Enemy class
│   └── Player.js        # Player health/shield
├── systems/
│   ├── MomentumSystem.js    # Momentum tracking
│   ├── CombatSystem.js      # Turn phases
│   ├── CombinationSystem.js # Combo registry
│   ├── AnimationSystem.js   # Particle effects
│   └── AudioSystem.js       # Sound effects
├── ui/
│   ├── UIManager.js     # HTML overlay management
│   ├── MomentumMeter.js # Momentum display
│   └── HealthBars.js    # HP bar components
└── data/
    ├── cards.js         # Card definitions
    └── combinations.js  # Combination registry
```

## Available Combinations

### Basic Tier (15 combos)
- Caffeinated Stapling (Stapler + Coffee Mug)
- Keyboard Catapult (Keyboard + Rubber Band)
- One-Two Punch (Basic Attack + Quick Strike)
- And many more...

### Advanced Tier (7 combos)
- Double Espresso (Coffee Mug + Coffee Mug)
- Double Slam (Heavy Hit + Heavy Hit)
- Keyboard Warrior (Keyboard + Keyboard)
- And more...

### Elite Tier (3 combos)
- Flurry of Blows (Basic Attack + Basic Attack)
- Stapler Barrage (Stapler + Stapler)
- Paperwork Explosion (Sticky Note + Sticky Note)

## Future Development (Phases 4-7)

- Recipe Book UI for tracking discoveries
- Node-based run structure (Monster Train style)
- Shop, Rest, and Discovery Lab nodes
- Relic system
- More enemies and card sets
- Full audio implementation

## License

MIT

