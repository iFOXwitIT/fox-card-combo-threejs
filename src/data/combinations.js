// Combination registry for Mo Better
// Keys are sorted alphabetically: "card1_id+card2_id"

export const combinations = {
  // === BASIC TIER (15 combos) ===
  
  'coffee_mug+stapler': {
    id: 'caffeinated_stapling',
    name: 'Caffeinated Stapling',
    description: 'Rapid-fire staples! Deal 8 damage.',
    effect: { type: 'damage', value: 8 },
    tier: 'basic',
    icon: '📌',
    artColor: '#c0392b',
    impact: 8,
    momentum: 0
  },
  
  'keyboard+rubber_band': {
    id: 'keyboard_catapult',
    name: 'Keyboard Catapult',
    description: 'Launch keys everywhere! Deal 5 damage.',
    effect: { type: 'damage', value: 5 },
    tier: 'basic',
    icon: '🎯',
    artColor: '#8e44ad',
    impact: 5,
    momentum: 0
  },
  
  'basic_attack+quick_strike': {
    id: 'one_two_punch',
    name: 'One-Two Punch',
    description: 'Classic combo! Deal 6 damage.',
    effect: { type: 'damage', value: 6 },
    tier: 'basic',
    icon: '👊',
    artColor: '#e74c3c',
    impact: 6,
    momentum: 0
  },
  
  'rubber_band+sticky_note': {
    id: 'office_slingshot',
    name: 'Office Slingshot',
    description: 'Improvised weapon! Deal 4 damage, gain 2 momentum.',
    effect: { 
      type: 'multi', 
      effects: [
        { type: 'damage', value: 4 },
        { type: 'momentum', value: 2 }
      ]
    },
    tier: 'basic',
    icon: '🏹',
    artColor: '#f1c40f',
    impact: 4,
    momentum: 2
  },
  
  'coffee_mug+sticky_note': {
    id: 'caffeine_reminder',
    name: 'Caffeine Reminder',
    description: 'Note to self: MORE COFFEE! Gain 6 momentum.',
    effect: { type: 'momentum', value: 6 },
    tier: 'basic',
    icon: '📋',
    artColor: '#3498db',
    impact: 0,
    momentum: 6
  },
  
  'balanced+setup': {
    id: 'perfect_preparation',
    name: 'Perfect Preparation',
    description: 'Everything in place! Deal 4 damage, gain 4 momentum.',
    effect: { 
      type: 'multi', 
      effects: [
        { type: 'damage', value: 4 },
        { type: 'momentum', value: 4 }
      ]
    },
    tier: 'basic',
    icon: '✨',
    artColor: '#1abc9c',
    impact: 4,
    momentum: 4
  },
  
  'keyboard+stapler': {
    id: 'desk_slam',
    name: 'Desk Slam',
    description: 'WHAM! Deal 7 damage.',
    effect: { type: 'damage', value: 7 },
    tier: 'basic',
    icon: '💥',
    artColor: '#e67e22',
    impact: 7,
    momentum: 0
  },
  
  'quick_strike+rubber_band': {
    id: 'snap_attack',
    name: 'Snap Attack',
    description: 'Quick and snappy! Deal 3 damage, gain 3 momentum.',
    effect: { 
      type: 'multi', 
      effects: [
        { type: 'damage', value: 3 },
        { type: 'momentum', value: 3 }
      ]
    },
    tier: 'basic',
    icon: '🔥',
    artColor: '#ff6b6b',
    impact: 3,
    momentum: 3
  },
  
  'basic_attack+heavy_hit': {
    id: 'haymaker',
    name: 'Haymaker',
    description: 'Wind up and SMASH! Deal 12 damage.',
    effect: { type: 'damage', value: 12 },
    tier: 'basic',
    icon: '🥊',
    artColor: '#9b59b6',
    impact: 12,
    momentum: 0
  },
  
  'coffee_mug+keyboard': {
    id: 'monday_morning',
    name: 'Monday Morning',
    description: 'Coffee + typing = productivity! Deal 5 damage, draw 1 card.',
    effect: { 
      type: 'multi', 
      effects: [
        { type: 'damage', value: 5 },
        { type: 'draw', value: 1 }
      ]
    },
    tier: 'basic',
    icon: '🌅',
    artColor: '#f39c12',
    impact: 5,
    momentum: 0
  },
  
  'setup+sticky_note': {
    id: 'master_plan',
    name: 'Master Plan',
    description: 'Detailed planning pays off! Gain 8 momentum.',
    effect: { type: 'momentum', value: 8 },
    tier: 'basic',
    icon: '🗺️',
    artColor: '#2ecc71',
    impact: 0,
    momentum: 8
  },
  
  'balanced+quick_strike': {
    id: 'efficient_strike',
    name: 'Efficient Strike',
    description: 'Maximum efficiency! Deal 4 damage, gain 4 momentum.',
    effect: { 
      type: 'multi', 
      effects: [
        { type: 'damage', value: 4 },
        { type: 'momentum', value: 4 }
      ]
    },
    tier: 'basic',
    icon: '⚡',
    artColor: '#00cec9',
    impact: 4,
    momentum: 4
  },
  
  'rubber_band+stapler': {
    id: 'rubber_staples',
    name: 'Rubber Staples',
    description: 'Bouncy staples! Deal 4 damage.',
    effect: { type: 'damage', value: 4 },
    tier: 'basic',
    icon: '🎈',
    artColor: '#fd79a8',
    impact: 4,
    momentum: 0
  },
  
  'basic_attack+stapler': {
    id: 'stapler_punch',
    name: 'Stapler Punch',
    description: 'Punch with office supplies! Deal 6 damage.',
    effect: { type: 'damage', value: 6 },
    tier: 'basic',
    icon: '🤜',
    artColor: '#d63031',
    impact: 6,
    momentum: 0
  },
  
  'quick_strike+setup': {
    id: 'fast_setup',
    name: 'Fast Setup',
    description: 'Quick preparation! Deal 2 damage, gain 6 momentum.',
    effect: { 
      type: 'multi', 
      effects: [
        { type: 'damage', value: 2 },
        { type: 'momentum', value: 6 }
      ]
    },
    tier: 'basic',
    icon: '⏰',
    artColor: '#74b9ff',
    impact: 2,
    momentum: 6
  },
  
  // === ADVANCED TIER (7 combos) ===
  
  'coffee_mug+coffee_mug': {
    id: 'double_espresso',
    name: 'Double Espresso',
    description: 'HYPER MODE! Draw 3 cards and gain 5 momentum.',
    effect: { 
      type: 'multi', 
      effects: [
        { type: 'draw', value: 3 },
        { type: 'momentum', value: 5 }
      ]
    },
    tier: 'advanced',
    icon: '☕',
    artColor: '#6c5ce7',
    impact: 0,
    momentum: 5
  },
  
  'heavy_hit+heavy_hit': {
    id: 'double_slam',
    name: 'Double Slam',
    description: 'MAXIMUM POWER! Deal 18 damage.',
    effect: { type: 'damage', value: 18 },
    tier: 'advanced',
    icon: '💪',
    artColor: '#a55eea',
    impact: 18,
    momentum: 0
  },
  
  'keyboard+keyboard': {
    id: 'keyboard_warrior',
    name: 'Keyboard Warrior',
    description: 'DUAL WIELD KEYBOARDS! Deal 10 damage, gain 3 momentum.',
    effect: { 
      type: 'multi', 
      effects: [
        { type: 'damage', value: 10 },
        { type: 'momentum', value: 3 }
      ]
    },
    tier: 'advanced',
    icon: '⚔️',
    artColor: '#0984e3',
    impact: 10,
    momentum: 3
  },
  
  'setup+setup': {
    id: 'mega_setup',
    name: 'MEGA Setup',
    description: 'The ultimate preparation! Gain 12 momentum.',
    effect: { type: 'momentum', value: 12 },
    tier: 'advanced',
    icon: '🚀',
    artColor: '#00b894',
    impact: 0,
    momentum: 12
  },
  
  'balanced+balanced': {
    id: 'perfect_balance',
    name: 'Perfect Balance',
    description: 'As all things should be. Deal 6 damage, gain 6 momentum, heal 3.',
    effect: { 
      type: 'multi', 
      effects: [
        { type: 'damage', value: 6 },
        { type: 'momentum', value: 6 },
        { type: 'heal', value: 3 }
      ]
    },
    tier: 'advanced',
    icon: '☯️',
    artColor: '#00d2d3',
    impact: 6,
    momentum: 6
  },
  
  'heavy_hit+setup': {
    id: 'charged_strike',
    name: 'Charged Strike',
    description: 'Wind up for massive damage! Deal 10 damage, gain 3 momentum.',
    effect: { 
      type: 'multi', 
      effects: [
        { type: 'damage', value: 10 },
        { type: 'momentum', value: 3 }
      ]
    },
    tier: 'advanced',
    icon: '🔋',
    artColor: '#e17055',
    impact: 10,
    momentum: 3
  },
  
  'coffee_mug+quick_strike': {
    id: 'caffeine_rush',
    name: 'Caffeine Rush',
    description: 'ZOOM ZOOM! Deal 3 damage, draw 2 cards, gain 4 momentum.',
    effect: { 
      type: 'multi', 
      effects: [
        { type: 'damage', value: 3 },
        { type: 'draw', value: 2 },
        { type: 'momentum', value: 4 }
      ]
    },
    tier: 'advanced',
    icon: '💨',
    artColor: '#fdcb6e',
    impact: 3,
    momentum: 4
  },
  
  // === ELITE TIER (3 combos) ===
  
  'basic_attack+basic_attack': {
    id: 'flurry_of_blows',
    name: 'Flurry of Blows',
    description: 'Rapid punches! Deal 8 damage, gain 4 momentum, gain 2 shield.',
    effect: { 
      type: 'multi', 
      effects: [
        { type: 'damage', value: 8 },
        { type: 'momentum', value: 4 },
        { type: 'shield', value: 2 }
      ]
    },
    tier: 'elite',
    icon: '🌀',
    artColor: '#ff7675',
    impact: 8,
    momentum: 4
  },
  
  'stapler+stapler': {
    id: 'stapler_barrage',
    name: 'Stapler Barrage',
    description: 'UNLIMITED STAPLES! Deal 12 damage, draw 1 card.',
    effect: { 
      type: 'multi', 
      effects: [
        { type: 'damage', value: 12 },
        { type: 'draw', value: 1 }
      ]
    },
    tier: 'elite',
    icon: '🌟',
    artColor: '#fab1a0',
    impact: 12,
    momentum: 0
  },
  
  'sticky_note+sticky_note': {
    id: 'paperwork_explosion',
    name: 'Paperwork Explosion',
    description: 'BURIED IN NOTES! Draw 4 cards, gain 8 momentum.',
    effect: { 
      type: 'multi', 
      effects: [
        { type: 'draw', value: 4 },
        { type: 'momentum', value: 8 }
      ]
    },
    tier: 'elite',
    icon: '🎉',
    artColor: '#ffeaa7',
    impact: 0,
    momentum: 8
  }
};

// Generate a combination key from two card IDs (alphabetically sorted)
export function getCombinationKey(cardId1, cardId2) {
  return [cardId1, cardId2].sort().join('+');
}

// Check if a combination exists
export function getCombination(cardId1, cardId2) {
  const key = getCombinationKey(cardId1, cardId2);
  return combinations[key] || null;
}

// Get all combinations for display in recipe book
export function getAllCombinations() {
  return Object.entries(combinations).map(([key, combo]) => ({
    key,
    ...combo
  }));
}

// Get combination count by tier
export function getCombinationStats() {
  const stats = { basic: 0, advanced: 0, elite: 0, secret: 0, total: 0 };
  Object.values(combinations).forEach(combo => {
    stats[combo.tier]++;
    stats.total++;
  });
  return stats;
}

// Get all card IDs that can combine with a given card ID
export function getValidCombinePartners(cardId) {
  const partners = new Set();
  
  Object.keys(combinations).forEach(key => {
    const [id1, id2] = key.split('+');
    if (id1 === cardId) {
      partners.add(id2);
    } else if (id2 === cardId) {
      partners.add(id1);
    }
  });
  
  return partners;
}
