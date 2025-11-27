import * as THREE from 'three';

export class SceneManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.scene = new THREE.Scene();
    this.cards = [];
    this.zones = {};
    
    this.initRenderer();
    this.initCamera();
    this.initLights();
    this.initBackground();
    this.initZones();
    this.initResize();
    
    this.animate();
  }
  
  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setClearColor(0xfef3e2); // Warm cream background
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }
  
  initCamera() {
    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 1000);
    this.camera.position.set(0, 8, 12);
    this.camera.lookAt(0, 0, 0);
  }
  
  initLights() {
    // Bright ambient light for playful feel
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    this.scene.add(ambientLight);
    
    // Main directional light (warm sunlight feel)
    const mainLight = new THREE.DirectionalLight(0xfff5e6, 1.2);
    mainLight.position.set(5, 10, 7);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 2048;
    mainLight.shadow.mapSize.height = 2048;
    mainLight.shadow.camera.near = 0.5;
    mainLight.shadow.camera.far = 50;
    mainLight.shadow.camera.left = -15;
    mainLight.shadow.camera.right = 15;
    mainLight.shadow.camera.top = 15;
    mainLight.shadow.camera.bottom = -15;
    this.scene.add(mainLight);
    
    // Pink fill light from left (playful accent)
    const fillLight = new THREE.DirectionalLight(0xff6b9d, 0.3);
    fillLight.position.set(-5, 2, 5);
    this.scene.add(fillLight);
    
    // Cyan rim light from behind (playful accent)
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.25);
    rimLight.position.set(0, 5, -10);
    this.scene.add(rimLight);
  }
  
  initBackground() {
    // Create a bright, playful table background
    const bgGeometry = new THREE.PlaneGeometry(40, 30);
    
    // Create gradient texture procedurally
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    
    // Radial gradient for soft vignette effect (warm, bright)
    const gradient = ctx.createRadialGradient(256, 256, 0, 256, 256, 400);
    gradient.addColorStop(0, '#c7f9cc');  // Soft mint center
    gradient.addColorStop(0.4, '#a7d8de'); // Soft teal
    gradient.addColorStop(0.7, '#d4a5a5'); // Soft coral
    gradient.addColorStop(1, '#f5d5cb');   // Warm peachy edges
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 512);
    
    // Add subtle noise texture for felt feel
    const imageData = ctx.getImageData(0, 0, 512, 512);
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      const noise = (Math.random() - 0.5) * 8;
      data[i] = Math.max(0, Math.min(255, data[i] + noise));
      data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
      data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
    }
    ctx.putImageData(imageData, 0, 0);
    
    const bgTexture = new THREE.CanvasTexture(canvas);
    
    const bgMaterial = new THREE.MeshStandardMaterial({
      map: bgTexture,
      roughness: 0.85,
      metalness: 0.0
    });
    
    this.background = new THREE.Mesh(bgGeometry, bgMaterial);
    this.background.rotation.x = -Math.PI / 2;
    this.background.position.y = -0.5;
    this.background.receiveShadow = true;
    this.scene.add(this.background);
  }
  
  initZones() {
    // Create invisible planes for zone detection
    const zoneMaterial = new THREE.MeshBasicMaterial({
      color: 0x4ade80, // Bright green for highlights
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide
    });
    
    // Hand Zone (bottom of screen)
    const handZoneGeo = new THREE.PlaneGeometry(16, 4);
    this.zones.hand = new THREE.Mesh(handZoneGeo, zoneMaterial.clone());
    this.zones.hand.rotation.x = -Math.PI / 2;
    this.zones.hand.position.set(0, -0.4, 5);
    this.zones.hand.name = 'handZone';
    this.scene.add(this.zones.hand);
    
    // Play Zone (center)
    const playZoneGeo = new THREE.PlaneGeometry(10, 6);
    this.zones.play = new THREE.Mesh(playZoneGeo, zoneMaterial.clone());
    this.zones.play.rotation.x = -Math.PI / 2;
    this.zones.play.position.set(0, -0.3, 0);
    this.zones.play.name = 'playZone';
    this.scene.add(this.zones.play);
    
    // Enemy Zone (top)
    const enemyZoneGeo = new THREE.PlaneGeometry(8, 4);
    this.zones.enemy = new THREE.Mesh(enemyZoneGeo, zoneMaterial.clone());
    this.zones.enemy.rotation.x = -Math.PI / 2;
    this.zones.enemy.position.set(0, -0.2, -4);
    this.zones.enemy.name = 'enemyZone';
    this.scene.add(this.zones.enemy);
  }
  
  initResize() {
    window.addEventListener('resize', () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      
      this.renderer.setSize(width, height);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    });
  }
  
  addCard(cardMesh) {
    this.cards.push(cardMesh);
    this.scene.add(cardMesh);
  }
  
  removeCard(cardMesh) {
    const index = this.cards.indexOf(cardMesh);
    if (index > -1) {
      this.cards.splice(index, 1);
    }
    this.scene.remove(cardMesh);
  }
  
  addToScene(object) {
    this.scene.add(object);
  }
  
  removeFromScene(object) {
    this.scene.remove(object);
  }
  
  getZone(name) {
    return this.zones[name];
  }
  
  // Highlight zone when hovering (for future use)
  highlightZone(zoneName, highlight = true) {
    const zone = this.zones[zoneName];
    if (zone) {
      zone.material.opacity = highlight ? 0.25 : 0;
      zone.material.color.setHex(highlight ? 0x4ade80 : 0x4ade80);
    }
  }
  
  animate() {
    requestAnimationFrame(() => this.animate());
    this.renderer.render(this.scene, this.camera);
  }
  
  // Convert screen coordinates to world coordinates
  screenToWorld(screenX, screenY, targetY = 0) {
    const vector = new THREE.Vector3();
    vector.set(
      (screenX / window.innerWidth) * 2 - 1,
      -(screenY / window.innerHeight) * 2 + 1,
      0.5
    );
    
    vector.unproject(this.camera);
    
    const dir = vector.sub(this.camera.position).normalize();
    const distance = (targetY - this.camera.position.y) / dir.y;
    
    return this.camera.position.clone().add(dir.multiplyScalar(distance));
  }
  
  // Convert world coordinates to screen coordinates
  worldToScreen(worldPos) {
    const vector = worldPos.clone();
    vector.project(this.camera);
    
    return {
      x: (vector.x * 0.5 + 0.5) * window.innerWidth,
      y: (vector.y * -0.5 + 0.5) * window.innerHeight
    };
  }
}
