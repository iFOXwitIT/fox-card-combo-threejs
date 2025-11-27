import * as THREE from 'three';
import gsap from 'gsap';

export class Card {
  constructor(cardData, sceneManager) {
    this.data = cardData;
    this.sceneManager = sceneManager;
    
    this.mesh = null;
    this.isHovered = false;
    this.isSelected = false;
    this.isFocused = false;
    this.isCombineTarget = false;
    this.inHand = false;
    this.handIndex = 0;
    this.handPosition = new THREE.Vector3();
    this.handRotation = new THREE.Euler();
    
    // Combo card properties
    this.isComboCard = cardData.isComboCard || false;
    this.comboEffect = cardData.effect || null;
    
    // Focus animation reference
    this.focusIdleAnimation = null;
    
    this.createMesh();
  }
  
  createMesh() {
    // Card dimensions (poker card proportions)
    const width = 1.4;
    const height = 2.0;
    const depth = 0.02;
    
    // Create card geometry
    const geometry = new THREE.BoxGeometry(width, height, depth);
    
    // Create materials for each face
    const materials = [
      new THREE.MeshStandardMaterial({ color: 0xffffff }), // right
      new THREE.MeshStandardMaterial({ color: 0xffffff }), // left
      new THREE.MeshStandardMaterial({ color: 0xffffff }), // top
      new THREE.MeshStandardMaterial({ color: 0xffffff }), // bottom
      this.createFrontMaterial(), // front
      this.createBackMaterial()   // back
    ];
    
    this.mesh = new THREE.Mesh(geometry, materials);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    
    // Store reference to this card on the mesh
    this.mesh.userData.card = this;
    
    // Initial position off screen
    this.mesh.position.set(-20, 0, 0);
    
    // Rotate to face camera (card lies flat, front facing up)
    this.mesh.rotation.x = -Math.PI / 2;
  }
  
  createFrontMaterial() {
    const canvas = document.createElement('canvas');
    canvas.width = 280;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');
    
    // Background with card color - brighter, more saturated
    const baseColor = this.data.artColor;
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 280, 400);
    
    // Add subtle gradient overlay for depth
    const gradient = ctx.createLinearGradient(0, 0, 280, 400);
    gradient.addColorStop(0, 'rgba(255,255,255,0.2)');
    gradient.addColorStop(0.5, 'rgba(255,255,255,0)');
    gradient.addColorStop(1, 'rgba(0,0,0,0.1)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 280, 400);
    
    // Card border - white with rounded appearance
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 264, 384);
    
    // Inner border for depth
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 16, 248, 368);
    
    // Combo card special border
    if (this.isComboCard) {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, 272, 392);
    }
    
    // Top banner for name
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(16, 16, 248, 55);
    
    // Card name
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.data.name, 140, 44);
    
    // Card icon/art (large emoji)
    ctx.font = '90px Arial';
    ctx.fillText(this.data.icon || '⚔️', 140, 175);
    
    // Description box
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(24, 255, 232, 65);
    
    // Description text
    ctx.fillStyle = '#ffffff';
    ctx.font = '15px Arial, sans-serif';
    ctx.textAlign = 'center';
    
    // Word wrap description
    const words = this.data.description.split(' ');
    let line = '';
    let y = 275;
    const maxWidth = 210;
    
    for (const word of words) {
      const testLine = line + word + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && line !== '') {
        ctx.fillText(line.trim(), 140, y);
        line = word + ' ';
        y += 18;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line.trim(), 140, y);
    
    // Stats section at bottom
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(16, 338, 248, 46);
    
    // Impact (damage) - left side with pink/red
    ctx.fillStyle = '#ff6b9d';
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('⚔️', 30, 365);
    ctx.fillText((this.data.impact || 0).toString(), 72, 368);
    
    // Momentum - right side with cyan/blue
    ctx.fillStyle = '#38bdf8';
    ctx.textAlign = 'right';
    ctx.fillText((this.data.momentum || 0).toString(), 205, 368);
    ctx.fillText('⚡', 248, 365);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    
    return new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.4,
      metalness: 0.1
    });
  }
  
  createBackMaterial() {
    const canvas = document.createElement('canvas');
    canvas.width = 280;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');
    
    // Playful gradient background
    const gradient = ctx.createLinearGradient(0, 0, 280, 400);
    gradient.addColorStop(0, '#a855f7');
    gradient.addColorStop(1, '#ec4899');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 280, 400);
    
    // Border
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 264, 384);
    
    // Inner decorative border
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 20, 240, 360);
    
    // Pattern - playful circles
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 6; col++) {
        const x = 30 + col * 40 + (row % 2) * 20;
        const y = 30 + row * 45;
        ctx.beginPath();
        ctx.arc(x, y, 12, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    
    // Center logo/text
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MO', 140, 175);
    ctx.fillText('BETTER', 140, 220);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    
    return new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.4,
      metalness: 0.1
    });
  }
  
  setHovered(hovered) {
    if (this.isHovered === hovered || this.isFocused) return;
    this.isHovered = hovered;
    
    if (hovered && this.inHand) {
      gsap.to(this.mesh.position, {
        y: this.handPosition.y + 0.5,
        z: this.handPosition.z - 0.4,
        duration: 0.15,
        ease: 'power2.out'
      });
      gsap.to(this.mesh.scale, {
        x: 1.12,
        y: 1.12,
        z: 1.12,
        duration: 0.15,
        ease: 'power2.out'
      });
    } else if (!hovered && this.inHand && !this.isSelected && !this.isFocused) {
      this.returnToHand();
    }
  }
  
  setSelected(selected) {
    this.isSelected = selected;
    
    if (selected) {
      // Add glow effect
      this.mesh.material[4].emissive = new THREE.Color(0x38bdf8);
      this.mesh.material[4].emissiveIntensity = 0.4;
    } else {
      // Remove glow
      this.mesh.material[4].emissive = new THREE.Color(0x000000);
      this.mesh.material[4].emissiveIntensity = 0;
    }
  }
  
  // NEW: Animate card to focus view (popup facing player)
  animateToFocusView(callback) {
    this.isFocused = true;
    
    // Kill any existing animations
    gsap.killTweensOf(this.mesh.position);
    gsap.killTweensOf(this.mesh.rotation);
    gsap.killTweensOf(this.mesh.scale);
    
    // Animate to center-front position, facing the player
    gsap.to(this.mesh.position, {
      x: 0,
      y: 1.5,
      z: 3.5,
      duration: 0.35,
      ease: 'back.out(1.4)'
    });
    
    // Rotate to face the player (standing upright, slight tilt back)
    gsap.to(this.mesh.rotation, {
      x: -0.2,
      y: 0,
      z: 0,
      duration: 0.35,
      ease: 'power2.out'
    });
    
    // Scale up
    gsap.to(this.mesh.scale, {
      x: 1.6,
      y: 1.6,
      z: 1.6,
      duration: 0.35,
      ease: 'back.out(1.4)',
      onComplete: () => {
        // Start idle hover animation
        this.startFocusIdleAnimation();
        if (callback) callback();
      }
    });
    
    // Add selection glow
    this.setSelected(true);
  }
  
  // NEW: Idle animation when focused
  startFocusIdleAnimation() {
    if (this.focusIdleAnimation) {
      this.focusIdleAnimation.kill();
    }
    
    // Gentle floating and rotation
    this.focusIdleAnimation = gsap.timeline({ repeat: -1, yoyo: true });
    this.focusIdleAnimation.to(this.mesh.position, {
      y: 1.6,
      duration: 1.5,
      ease: 'sine.inOut'
    });
    this.focusIdleAnimation.to(this.mesh.rotation, {
      y: 0.08,
      duration: 2,
      ease: 'sine.inOut'
    }, 0);
  }
  
  // NEW: Stop idle animation
  stopFocusIdleAnimation() {
    if (this.focusIdleAnimation) {
      this.focusIdleAnimation.kill();
      this.focusIdleAnimation = null;
    }
  }
  
  // NEW: Animate back from focus to hand
  animateBackToHand(callback) {
    this.isFocused = false;
    this.stopFocusIdleAnimation();
    this.setSelected(false);
    
    gsap.killTweensOf(this.mesh.position);
    gsap.killTweensOf(this.mesh.rotation);
    gsap.killTweensOf(this.mesh.scale);
    
    gsap.to(this.mesh.position, {
      x: this.handPosition.x,
      y: this.handPosition.y,
      z: this.handPosition.z,
      duration: 0.3,
      ease: 'power2.out'
    });
    
    gsap.to(this.mesh.rotation, {
      x: this.handRotation.x,
      y: this.handRotation.y,
      z: this.handRotation.z,
      duration: 0.3,
      ease: 'power2.out'
    });
    
    gsap.to(this.mesh.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: 0.3,
      ease: 'power2.out',
      onComplete: callback
    });
  }
  
  setHandPosition(index, totalCards) {
    this.handIndex = index;
    this.inHand = true;
    
    // Calculate fan position
    const spacing = Math.min(1.6, 8 / totalCards);
    const totalWidth = spacing * (totalCards - 1);
    const startX = -totalWidth / 2;
    
    // Position in hand
    this.handPosition.set(
      startX + index * spacing,
      0.1 + index * 0.01, // Slight y offset for overlap
      5 + Math.abs(index - (totalCards - 1) / 2) * 0.1 // Arc
    );
    
    // Rotation for fan effect
    const rotationRange = 0.15;
    const normalizedIndex = totalCards > 1 ? (index / (totalCards - 1)) - 0.5 : 0;
    this.handRotation.set(
      -Math.PI / 2, // Face up
      0,
      normalizedIndex * rotationRange // Fan rotation
    );
  }
  
  returnToHand() {
    if (!this.inHand || this.isFocused) return;
    
    gsap.to(this.mesh.position, {
      x: this.handPosition.x,
      y: this.handPosition.y,
      z: this.handPosition.z,
      duration: 0.3,
      ease: 'power2.out'
    });
    
    gsap.to(this.mesh.rotation, {
      x: this.handRotation.x,
      y: this.handRotation.y,
      z: this.handRotation.z,
      duration: 0.3,
      ease: 'power2.out'
    });
    
    gsap.to(this.mesh.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: 0.2,
      ease: 'power2.out'
    });
  }
  
  animateToHand() {
    // Animate card from deck to hand position
    gsap.to(this.mesh.position, {
      x: this.handPosition.x,
      y: this.handPosition.y,
      z: this.handPosition.z,
      duration: 0.4,
      ease: 'power2.out'
    });
    
    gsap.to(this.mesh.rotation, {
      x: this.handRotation.x,
      y: this.handRotation.y,
      z: this.handRotation.z,
      duration: 0.4,
      ease: 'power2.out'
    });
  }
  
  animateToPlay(callback) {
    // Stop any focus animation
    this.stopFocusIdleAnimation();
    this.isFocused = false;
    
    // Animate card to center play area
    gsap.to(this.mesh.position, {
      x: 0,
      y: 0.5,
      z: 0,
      duration: 0.3,
      ease: 'power2.out'
    });
    
    gsap.to(this.mesh.rotation, {
      x: -Math.PI / 2,
      y: 0,
      z: 0,
      duration: 0.3,
      ease: 'power2.out'
    });
    
    gsap.to(this.mesh.scale, {
      x: 1.2,
      y: 1.2,
      z: 1.2,
      duration: 0.3,
      ease: 'power2.out',
      onComplete: () => {
        if (callback) callback();
      }
    });
  }
  
  animateToDiscard(callback) {
    // Animate card off screen to discard pile
    gsap.to(this.mesh.position, {
      x: -8,
      y: -1,
      z: 6,
      duration: 0.4,
      ease: 'power2.in'
    });
    
    gsap.to(this.mesh.rotation, {
      z: Math.PI * 2,
      duration: 0.4,
      ease: 'power2.in'
    });
    
    gsap.to(this.mesh.scale, {
      x: 0.5,
      y: 0.5,
      z: 0.5,
      duration: 0.4,
      ease: 'power2.in',
      onComplete: () => {
        this.mesh.visible = false;
        if (callback) callback();
      }
    });
  }
  
  animateToCombine(targetX, callback) {
    // Animate card toward center for combining
    gsap.to(this.mesh.position, {
      x: targetX,
      y: 1,
      z: 1,
      duration: 0.3,
      ease: 'power2.out'
    });
    
    gsap.to(this.mesh.scale, {
      x: 1.3,
      y: 1.3,
      z: 1.3,
      duration: 0.3,
      ease: 'power2.out',
      onComplete: callback
    });
  }
  
  animateCombineMerge(callback) {
    // Merge animation - scale down and fade
    gsap.to(this.mesh.position, {
      x: 0,
      y: 1.5,
      z: 1,
      duration: 0.4,
      ease: 'power2.inOut'
    });
    
    gsap.to(this.mesh.scale, {
      x: 0,
      y: 0,
      z: 0,
      duration: 0.4,
      ease: 'power2.inOut',
      onComplete: () => {
        this.mesh.visible = false;
        if (callback) callback();
      }
    });
  }
  
  // NEW: Animate card to combine target position (popping up to the right)
  animateToCombineTarget(index, totalTargets, callback) {
    this.isCombineTarget = true;
    
    gsap.killTweensOf(this.mesh.position);
    gsap.killTweensOf(this.mesh.rotation);
    gsap.killTweensOf(this.mesh.scale);
    
    // Calculate position to the right of the focused card
    // Start at x = 1.5, spread out based on number of targets
    const spacing = Math.min(1.8, 6 / totalTargets);
    const startX = 1.8;
    const targetX = startX + index * spacing;
    
    // Pop up from below
    this.mesh.position.y = -1;
    
    gsap.to(this.mesh.position, {
      x: targetX,
      y: 1.3,
      z: 3.2,
      duration: 0.35,
      delay: index * 0.08, // Stagger the pop-up
      ease: 'back.out(1.2)'
    });
    
    // Rotate to face the player (standing upright, slight tilt)
    gsap.to(this.mesh.rotation, {
      x: -0.15,
      y: -0.1,
      z: 0,
      duration: 0.35,
      delay: index * 0.08,
      ease: 'power2.out'
    });
    
    // Scale up slightly
    gsap.to(this.mesh.scale, {
      x: 1.2,
      y: 1.2,
      z: 1.2,
      duration: 0.35,
      delay: index * 0.08,
      ease: 'back.out(1.2)',
      onComplete: callback
    });
    
    // Add golden highlight for combine targets
    this.mesh.material[4].emissive = new THREE.Color(0xfbbf24);
    this.mesh.material[4].emissiveIntensity = 0.3;
  }
  
  // Animate card back from combine target position
  animateFromCombineTarget(callback) {
    this.isCombineTarget = false;
    
    gsap.killTweensOf(this.mesh.position);
    gsap.killTweensOf(this.mesh.rotation);
    gsap.killTweensOf(this.mesh.scale);
    
    // Remove highlight
    this.mesh.material[4].emissive = new THREE.Color(0x000000);
    this.mesh.material[4].emissiveIntensity = 0;
    
    gsap.to(this.mesh.position, {
      x: this.handPosition.x,
      y: this.handPosition.y,
      z: this.handPosition.z,
      duration: 0.3,
      ease: 'power2.out'
    });
    
    gsap.to(this.mesh.rotation, {
      x: this.handRotation.x,
      y: this.handRotation.y,
      z: this.handRotation.z,
      duration: 0.3,
      ease: 'power2.out'
    });
    
    gsap.to(this.mesh.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: 0.3,
      ease: 'power2.out',
      onComplete: callback
    });
  }
  
  // Move the focused card to the left during combine selection
  animateToLeftForCombine() {
    gsap.to(this.mesh.position, {
      x: -2,
      duration: 0.3,
      ease: 'power2.out'
    });
  }
  
  // NEW: Dramatic reveal animation for combo cards
  animateComboReveal(callback) {
    this.mesh.visible = true;
    this.mesh.scale.set(0, 0, 0);
    this.mesh.position.set(0, 2, 2);
    this.mesh.rotation.set(-0.3, 0, 0);
    
    // Dramatic pop-in
    gsap.to(this.mesh.scale, {
      x: 1.8,
      y: 1.8,
      z: 1.8,
      duration: 0.5,
      ease: 'back.out(2)'
    });
    
    // Spin effect
    gsap.fromTo(this.mesh.rotation, 
      { y: -Math.PI },
      { 
        y: 0, 
        duration: 0.6, 
        ease: 'power2.out',
        onComplete: () => {
          // Hold for a moment then callback
          gsap.delayedCall(0.8, callback);
        }
      }
    );
    
    // Add glow
    this.mesh.material[4].emissive = new THREE.Color(0xfbbf24);
    this.mesh.material[4].emissiveIntensity = 0.5;
  }
  
  reset() {
    this.stopFocusIdleAnimation();
    this.mesh.visible = true;
    this.mesh.scale.set(1, 1, 1);
    this.mesh.position.set(-20, 0, 0);
    this.mesh.rotation.set(-Math.PI / 2, 0, 0);
    this.isHovered = false;
    this.isSelected = false;
    this.isFocused = false;
    this.isCombineTarget = false;
    this.inHand = false;
    this.setSelected(false);
  }
  
  setCombineHighlight(highlight) {
    // Visual indicator that this card can be combined
    if (highlight) {
      gsap.to(this.mesh.scale, {
        x: 1.05,
        y: 1.05,
        z: 1.05,
        duration: 0.5,
        ease: 'power1.inOut',
        yoyo: true,
        repeat: -1
      });
      this.mesh.material[4].emissive = new THREE.Color(0xfbbf24);
      this.mesh.material[4].emissiveIntensity = 0.25;
    } else {
      gsap.killTweensOf(this.mesh.scale);
      if (!this.isFocused) {
        gsap.to(this.mesh.scale, {
          x: 1,
          y: 1,
          z: 1,
          duration: 0.2
        });
      }
      if (!this.isSelected && !this.isFocused) {
        this.mesh.material[4].emissive = new THREE.Color(0x000000);
        this.mesh.material[4].emissiveIntensity = 0;
      }
    }
  }
  
  destroy() {
    this.stopFocusIdleAnimation();
    gsap.killTweensOf(this.mesh.position);
    gsap.killTweensOf(this.mesh.rotation);
    gsap.killTweensOf(this.mesh.scale);
    
    if (this.mesh.geometry) {
      this.mesh.geometry.dispose();
    }
    
    if (Array.isArray(this.mesh.material)) {
      this.mesh.material.forEach(mat => {
        if (mat.map) mat.map.dispose();
        mat.dispose();
      });
    }
  }
}
