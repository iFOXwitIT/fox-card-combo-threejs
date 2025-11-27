// Card definitions for Mo Better
// Each card has: id, name, description, impact (damage), momentum (resource generation), artColor

export const starterCards = [
  { 
    id: 'basic_attack', 
    name: 'Basic Attack', 
    description: 'A straightforward punch.',
    impact: 3, 
    momentum: 1, 
    artColor: '#e74c3c',
    icon: '👊'
  },
  { 
    id: 'quick_strike', 
    name: 'Quick Strike', 
    description: 'Fast but weak. Builds momentum.',
    impact: 1, 
    momentum: 3, 
    artColor: '#f39c12',
    icon: '⚡'
  },
  { 
    id: 'heavy_hit', 
    name: 'Heavy Hit', 
    description: 'Powerful but draining.',
    impact: 7, 
    momentum: 0, 
    artColor: '#8e44ad',
    icon: '🔨'
  },
  { 
    id: 'setup', 
    name: 'Setup', 
    description: 'No damage, pure momentum.',
    impact: 0, 
    momentum: 5, 
    artColor: '#3498db',
    icon: '🎯'
  },
  { 
    id: 'balanced', 
    name: 'Balanced', 
    description: 'Equal parts damage and momentum.',
    impact: 2, 
    momentum: 2, 
    artColor: '#1abc9c',
    icon: '⚖️'
  },
  { 
    id: 'stapler', 
    name: 'Stapler', 
    description: 'Office classic. Surprisingly effective.',
    impact: 2, 
    momentum: 2, 
    artColor: '#7f8c8d',
    icon: '📎'
  },
  { 
    id: 'coffee_mug', 
    name: 'Coffee Mug', 
    description: 'Hot coffee energizes!',
    impact: 1, 
    momentum: 3, 
    artColor: '#795548',
    icon: '☕'
  },
  { 
    id: 'rubber_band', 
    name: 'Rubber Band', 
    description: 'Snap! Small but snappy.',
    impact: 1, 
    momentum: 1, 
    artColor: '#e91e63',
    icon: '🎗️'
  },
  { 
    id: 'keyboard', 
    name: 'Keyboard', 
    description: 'QWERTY to the face!',
    impact: 4, 
    momentum: 1, 
    artColor: '#607d8b',
    icon: '⌨️'
  },
  { 
    id: 'sticky_note', 
    name: 'Sticky Note', 
    description: 'Reminder: Build momentum!',
    impact: 0, 
    momentum: 4, 
    artColor: '#ffeb3b',
    icon: '📝'
  }
];

// Create a starting deck (2 copies of each card)
export function createStarterDeck() {
  const deck = [];
  starterCards.forEach(card => {
    // Add 2 copies of each card
    deck.push({ ...card, instanceId: `${card.id}_1` });
    deck.push({ ...card, instanceId: `${card.id}_2` });
  });
  return deck;
}

// Get card by ID
export function getCardById(id) {
  return starterCards.find(card => card.id === id);
}

