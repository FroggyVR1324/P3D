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
      this.resizeObserver = null;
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

    resizeCanvas() {
      if (!this.renderer || !this.stageCanvas || !this.canvas) return;

      const width = this.stageCanvas.clientWidth || this.stageCanvas.width || 480;
      const height = this.stageCanvas.clientHeight || this.stageCanvas.height || 360;

      this.canvas.style.width = width + 'px';
      this.canvas.style.height = height + 'px';
      this.canvas.style.left = (this.stageCanvas.offsetLeft || 0) + 'px';
      this.canvas.style.top = (this.stageCanvas.offsetTop || 0) + 'px';

      this.renderer.setSize(width, height, false);
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
    }

    async show3DCanvas() {
      if (this.renderer) {
        this.canvas.style.display = 'block';
        this.renderer.setAnimationLoop(this.renderFrame.bind(this));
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
        const container = stageCanvas.parentElement;

        if (window.getComputedStyle(container).position === 'static') {
          container.style.position = 'relative';
        }

        this.renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true
        });

        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.setClearColor(0x000000, 0);

        this.canvas = this.renderer.domElement;
        this.canvas.style.position = 'absolute';
        this.canvas.style.zIndex = '10';
        this.canvas.style.pointerEvents = 'none';
        this.canvas.style.display = 'block';

        container.appendChild(this.canvas);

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
          this.resizeObserver = new ResizeObserver(() => this.resizeCanvas());
          this.resizeObserver.observe(stageCanvas);
        }

        window.addEventListener('resize', this.resizeCanvas.bind(this));
        this.renderer.setAnimationLoop(this.renderFrame.bind(this));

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
