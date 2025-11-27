import * as THREE from 'three';
import gsap from 'gsap';

export class AnimationSystem {
  constructor(sceneManager) {
    this.sceneManager = sceneManager;
    this.particles = [];
  }
  
  // Screen shake effect
  screenShake(intensity = 1, duration = 0.3) {
    const camera = this.sceneManager.camera;
    const originalPos = camera.position.clone();
    
    gsap.to(camera.position, {
      x: originalPos.x + (Math.random() - 0.5) * 0.2 * intensity,
      y: originalPos.y + (Math.random() - 0.5) * 0.1 * intensity,
      duration: 0.05,
      repeat: Math.floor(duration / 0.05),
      yoyo: true,
      ease: 'power1.inOut',
      onComplete: () => {
        camera.position.copy(originalPos);
      }
    });
  }
  
  // Create impact particle effect at position
  createImpactEffect(position, color = 0xff4757) {
    const particleCount = 15;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = [];
    
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = position.x;
      positions[i * 3 + 1] = position.y;
      positions[i * 3 + 2] = position.z;
      
      velocities.push({
        x: (Math.random() - 0.5) * 0.3,
        y: Math.random() * 0.2,
        z: (Math.random() - 0.5) * 0.3
      });
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    
    const material = new THREE.PointsMaterial({
      color: color,
      size: 0.15,
      transparent: true,
      opacity: 1
    });
    
    const particles = new THREE.Points(geometry, material);
    this.sceneManager.addToScene(particles);
    
    // Animate particles
    const startTime = Date.now();
    const duration = 500;
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = elapsed / duration;
      
      if (progress >= 1) {
        this.sceneManager.removeFromScene(particles);
        geometry.dispose();
        material.dispose();
        return;
      }
      
      const posArray = geometry.attributes.position.array;
      
      for (let i = 0; i < particleCount; i++) {
        posArray[i * 3] += velocities[i].x;
        posArray[i * 3 + 1] += velocities[i].y;
        posArray[i * 3 + 2] += velocities[i].z;
        
        velocities[i].y -= 0.01; // Gravity
      }
      
      geometry.attributes.position.needsUpdate = true;
      material.opacity = 1 - progress;
      
      requestAnimationFrame(animate);
    };
    
    animate();
  }
  
  // Create momentum gain effect
  createMomentumEffect(startPosition) {
    const particleCount = 8;
    
    for (let i = 0; i < particleCount; i++) {
      const geometry = new THREE.SphereGeometry(0.05, 8, 8);
      const material = new THREE.MeshBasicMaterial({
        color: 0x00d4ff,
        transparent: true
      });
      
      const particle = new THREE.Mesh(geometry, material);
      particle.position.copy(startPosition);
      particle.position.x += (Math.random() - 0.5) * 0.5;
      particle.position.z += (Math.random() - 0.5) * 0.5;
      
      this.sceneManager.addToScene(particle);
      
      // Animate particle floating up and fading
      gsap.to(particle.position, {
        y: particle.position.y + 2,
        x: 6, // Move toward momentum meter (right side)
        duration: 0.8,
        ease: 'power2.out',
        delay: i * 0.05
      });
      
      gsap.to(particle.material, {
        opacity: 0,
        duration: 0.8,
        delay: i * 0.05,
        onComplete: () => {
          this.sceneManager.removeFromScene(particle);
          geometry.dispose();
          material.dispose();
        }
      });
    }
  }
  
  // Create combination merge effect
  createCombineEffect(position) {
    // Central flash
    const flashGeometry = new THREE.SphereGeometry(0.5, 16, 16);
    const flashMaterial = new THREE.MeshBasicMaterial({
      color: 0xffd700,
      transparent: true,
      opacity: 1
    });
    
    const flash = new THREE.Mesh(flashGeometry, flashMaterial);
    flash.position.copy(position);
    this.sceneManager.addToScene(flash);
    
    gsap.to(flash.scale, {
      x: 3,
      y: 3,
      z: 3,
      duration: 0.3,
      ease: 'power2.out'
    });
    
    gsap.to(flashMaterial, {
      opacity: 0,
      duration: 0.3,
      onComplete: () => {
        this.sceneManager.removeFromScene(flash);
        flashGeometry.dispose();
        flashMaterial.dispose();
      }
    });
    
    // Ring effect
    const ringGeometry = new THREE.RingGeometry(0.1, 0.3, 32);
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0x00d4ff,
      transparent: true,
      side: THREE.DoubleSide
    });
    
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.position.copy(position);
    ring.rotation.x = -Math.PI / 2;
    this.sceneManager.addToScene(ring);
    
    gsap.to(ring.scale, {
      x: 8,
      y: 8,
      z: 8,
      duration: 0.5,
      ease: 'power2.out'
    });
    
    gsap.to(ringMaterial, {
      opacity: 0,
      duration: 0.5,
      onComplete: () => {
        this.sceneManager.removeFromScene(ring);
        ringGeometry.dispose();
        ringMaterial.dispose();
      }
    });
  }
  
  // Victory celebration effect
  createVictoryEffect() {
    const colors = [0xffd700, 0x00d4ff, 0x00ff88, 0xff4757];
    
    for (let i = 0; i < 30; i++) {
      gsap.delayedCall(i * 0.05, () => {
        const geometry = new THREE.SphereGeometry(0.1, 8, 8);
        const material = new THREE.MeshBasicMaterial({
          color: colors[Math.floor(Math.random() * colors.length)],
          transparent: true
        });
        
        const particle = new THREE.Mesh(geometry, material);
        particle.position.set(
          (Math.random() - 0.5) * 10,
          -1,
          (Math.random() - 0.5) * 10
        );
        
        this.sceneManager.addToScene(particle);
        
        gsap.to(particle.position, {
          y: 5 + Math.random() * 3,
          duration: 1.5,
          ease: 'power2.out'
        });
        
        gsap.to(material, {
          opacity: 0,
          duration: 1.5,
          delay: 0.5,
          onComplete: () => {
            this.sceneManager.removeFromScene(particle);
            geometry.dispose();
            material.dispose();
          }
        });
      });
    }
  }
  
  // Card draw effect
  createDrawEffect(targetPosition) {
    // Simple trail from deck position
    const deckPosition = new THREE.Vector3(-6, 0, 6);
    
    for (let i = 0; i < 5; i++) {
      gsap.delayedCall(i * 0.02, () => {
        const geometry = new THREE.BoxGeometry(0.1, 0.15, 0.01);
        const material = new THREE.MeshBasicMaterial({
          color: 0x7b2cbf,
          transparent: true
        });
        
        const trail = new THREE.Mesh(geometry, material);
        const t = i / 5;
        trail.position.lerpVectors(deckPosition, targetPosition, t);
        
        this.sceneManager.addToScene(trail);
        
        gsap.to(material, {
          opacity: 0,
          duration: 0.3,
          onComplete: () => {
            this.sceneManager.removeFromScene(trail);
            geometry.dispose();
            material.dispose();
          }
        });
      });
    }
  }
}

