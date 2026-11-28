(function (Scratch) {
  'use strict';

  if (!Scratch.extensions.unsandboxed) {
    throw new Error('P3D must be loaded without the sandbox.');
  }

  class P3D {
    constructor() {
      this.THREE = null;
      this.threePromise = null;
      this.renderer = null;
      this.scene = null;
      this.camera = null;
      this.cube = null;
      this.canvas = null;
      this.stageCanvas = null;
      this.container = null;
      this.originalContainer = null;
      this.resizeObserver = null;
      this.handleResize = this.resizeCanvas.bind(this);
      this.render = this.renderFrame.bind(this);
    }

    getInfo() {
      return {
        id: 'p3d',
        name: 'P3D',
        color1: '#3D3C86',
        color2: '#3D3C86',
        color3: '#3D3C86',
        blocks: [
          {
            opcode: 'show3DCanvas',
            blockType: Scratch.BlockType.COMMAND,
            text: 'show 3D canvas'
          },
          {
            opcode: 'hide3DCanvas',
            blockType: Scratch.BlockType.COMMAND,
            text: 'hide 3D canvas'
          }
        ]
      };
    }

    async loadThree() {
      if (!this.threePromise) {
        this.threePromise = import(
          'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js'
        ).then(module => {
          this.THREE = module;
          return module;
        });
      }

      return this.threePromise;
    }

    getStageCanvas() {
      const vm = Scratch.vm;
      return vm?.renderer?.canvas || vm?.runtime?.renderer?.canvas || null;
    }

    updateCanvasContainer() {
      if (!this.stageCanvas || !this.canvas) return;

      // Fullscreen only displays descendants of the fullscreen element.
      // Move the WebGL canvas into that element when it contains the stage.
      const fullscreenElement = document.fullscreenElement;
      const nextContainer = fullscreenElement &&
        fullscreenElement.contains(this.stageCanvas)
        ? fullscreenElement
        : this.originalContainer;

      if (!nextContainer) return;

      this.container = nextContainer;
      if (window.getComputedStyle(this.container).position === 'static') {
        this.container.style.position = 'relative';
      }

      if (this.canvas.parentElement !== this.container) {
        this.container.appendChild(this.canvas);
      }

      if (this.resizeObserver) {
        this.resizeObserver.observe(this.container);
      }
    }

    resizeCanvas() {
      if (!this.renderer || !this.stageCanvas || !this.canvas) return;
      this.updateCanvasContainer();
      if (!this.container) return;

      const stageRect = this.stageCanvas.getBoundingClientRect();
      const containerRect = this.container.getBoundingClientRect();

      if (!stageRect.width || !stageRect.height) return;

      // Position the overlay relative to the stage's current on-screen bounds.
      // This also handles PenguinMod's fullscreen and resized layouts.
      const left = stageRect.left - containerRect.left + this.container.scrollLeft;
      const top = stageRect.top - containerRect.top + this.container.scrollTop;

      this.canvas.style.left = left + 'px';
      this.canvas.style.top = top + 'px';
      this.canvas.style.width = stageRect.width + 'px';
      this.canvas.style.height = stageRect.height + 'px';

      this.renderer.setSize(stageRect.width, stageRect.height, false);
      this.camera.aspect = stageRect.width / stageRect.height;
      this.camera.updateProjectionMatrix();
    }

    async show3DCanvas() {
      if (this.renderer) {
        this.canvas.style.display = 'block';
        this.renderer.setAnimationLoop(this.render);
        this.resizeCanvas();
        return;
      }

      try {
        const THREE = await this.loadThree();
        const stageCanvas = this.getStageCanvas();

        if (!stageCanvas || !stageCanvas.parentElement) {
          throw new Error('Could not find the PenguinMod stage canvas.');
        }

        this.stageCanvas = stageCanvas;
        this.originalContainer = stageCanvas.parentElement;
        this.container = this.originalContainer;

        this.renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true
        });

        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.setClearColor(0x000000, 0);

        this.canvas = this.renderer.domElement;
        this.canvas.style.position = 'absolute';
        this.canvas.style.zIndex = '9999';
        this.canvas.style.pointerEvents = 'none';
        this.canvas.style.display = 'block';

        this.container.appendChild(this.canvas);

        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(50, 4 / 3, 0.1, 100);
        this.camera.position.z = 4;

        const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
        directionalLight.position.set(3, 4, 5);
        this.scene.add(directionalLight);

        const geometry = new THREE.BoxGeometry(1.5, 1.5, 1.5);
        const material = new THREE.MeshStandardMaterial({ color: '#3D3C86' });
        this.cube = new THREE.Mesh(geometry, material);
        this.scene.add(this.cube);

        this.resizeCanvas();

        if (typeof ResizeObserver !== 'undefined') {
          this.resizeObserver = new ResizeObserver(this.handleResize);
          this.resizeObserver.observe(stageCanvas);
          this.resizeObserver.observe(this.container);
        }

        window.addEventListener('resize', this.handleResize);
        document.addEventListener('fullscreenchange', this.handleResize);
        this.renderer.setAnimationLoop(this.render);

        console.log('[P3D] 3D canvas started.');
      } catch (error) {
        console.error('[P3D] Could not start the 3D canvas:', error);
      }
    }

    renderFrame() {
      if (!this.renderer || !this.scene || !this.camera || !this.cube) return;

      this.cube.rotation.x += 0.008;
      this.cube.rotation.y += 0.012;
      this.renderer.render(this.scene, this.camera);
    }

    hide3DCanvas() {
      if (!this.renderer || !this.canvas) return;

      this.renderer.setAnimationLoop(null);
      this.canvas.style.display = 'none';
    }
  }

  Scratch.extensions.register(new P3D());
})(Scratch);
