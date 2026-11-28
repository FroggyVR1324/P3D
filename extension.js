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
      this.model = null;
      this.selectedModelFile = null;
      this.activeModelUrl = null;
      this.gltfLoaderPromise = null;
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
        menus: {
          OBJECTS: {
            acceptReporters: true,
            items: 'getObjectMenu'
          }
        },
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
          },
          {
            opcode: 'load3DModel',
            blockType: Scratch.BlockType.COMMAND,
            text: 'load 3D model from [URL]',
            arguments: {
              URL: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'https://example.com/model.glb'
              }
            }
          },
          {
            opcode: 'choose3DModel',
            blockType: Scratch.BlockType.COMMAND,
            text: 'choose 3D model file'
          },
          {
            opcode: 'loadSelected3DModel',
            blockType: Scratch.BlockType.COMMAND,
            text: 'load selected 3D model'
          },
          {
            opcode: 'remove3DModel',
            blockType: Scratch.BlockType.COMMAND,
            text: 'remove 3D model'
          },
          {
            opcode: 'setObjectPosition',
            blockType: Scratch.BlockType.COMMAND,
            text: 'set object [NAME] position to X: [X] Y: [Y] Z: [Z]',
            arguments: {
              NAME: { type: Scratch.ArgumentType.STRING, menu: 'OBJECTS' },
              X: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 },
              Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 },
              Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 }
            }
          },
          {
            opcode: 'moveObject',
            blockType: Scratch.BlockType.COMMAND,
            text: 'move object [NAME] by X: [X] Y: [Y] Z: [Z]',
            arguments: {
              NAME: { type: Scratch.ArgumentType.STRING, menu: 'OBJECTS' },
              X: { type: Scratch.ArgumentType.NUMBER, defaultValue: 1 },
              Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 },
              Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 }
            }
          },
          {
            opcode: 'setObjectRotation',
            blockType: Scratch.BlockType.COMMAND,
            text: 'set object [NAME] rotation to X: [X] Y: [Y] Z: [Z]',
            arguments: {
              NAME: { type: Scratch.ArgumentType.STRING, menu: 'OBJECTS' },
              X: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 },
              Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 },
              Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 }
            }
          },
          {
            opcode: 'rotateObject',
            blockType: Scratch.BlockType.COMMAND,
            text: 'rotate object [NAME] by X: [X] Y: [Y] Z: [Z]',
            arguments: {
              NAME: { type: Scratch.ArgumentType.STRING, menu: 'OBJECTS' },
              X: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 },
              Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 },
              Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: 0 }
            }
          },
          {
            opcode: 'setObjectScale',
            blockType: Scratch.BlockType.COMMAND,
            text: 'set object [NAME] scale to X: [X] Y: [Y] Z: [Z]',
            arguments: {
              NAME: { type: Scratch.ArgumentType.STRING, menu: 'OBJECTS' },
              X: { type: Scratch.ArgumentType.NUMBER, defaultValue: 1 },
              Y: { type: Scratch.ArgumentType.NUMBER, defaultValue: 1 },
              Z: { type: Scratch.ArgumentType.NUMBER, defaultValue: 1 }
            }
          },
          {
            opcode: 'showObject',
            blockType: Scratch.BlockType.COMMAND,
            text: 'show object [NAME]',
            arguments: {
              NAME: { type: Scratch.ArgumentType.STRING, menu: 'OBJECTS' }
            }
          },
          {
            opcode: 'hideObject',
            blockType: Scratch.BlockType.COMMAND,
            text: 'hide object [NAME]',
            arguments: {
              NAME: { type: Scratch.ArgumentType.STRING, menu: 'OBJECTS' }
            }
          },
          {
            opcode: 'getObjectPositionX',
            blockType: Scratch.BlockType.REPORTER,
            text: 'object [NAME] position X',
            arguments: { NAME: { type: Scratch.ArgumentType.STRING, menu: 'OBJECTS' } }
          },
          {
            opcode: 'getObjectPositionY',
            blockType: Scratch.BlockType.REPORTER,
            text: 'object [NAME] position Y',
            arguments: { NAME: { type: Scratch.ArgumentType.STRING, menu: 'OBJECTS' } }
          },
          {
            opcode: 'getObjectPositionZ',
            blockType: Scratch.BlockType.REPORTER,
            text: 'object [NAME] position Z',
            arguments: { NAME: { type: Scratch.ArgumentType.STRING, menu: 'OBJECTS' } }
          },
          {
            opcode: 'getObjectRotationX',
            blockType: Scratch.BlockType.REPORTER,
            text: 'object [NAME] rotation X',
            arguments: { NAME: { type: Scratch.ArgumentType.STRING, menu: 'OBJECTS' } }
          },
          {
            opcode: 'getObjectRotationY',
            blockType: Scratch.BlockType.REPORTER,
            text: 'object [NAME] rotation Y',
            arguments: { NAME: { type: Scratch.ArgumentType.STRING, menu: 'OBJECTS' } }
          },
          {
            opcode: 'getObjectRotationZ',
            blockType: Scratch.BlockType.REPORTER,
            text: 'object [NAME] rotation Z',
            arguments: { NAME: { type: Scratch.ArgumentType.STRING, menu: 'OBJECTS' } }
          },
          {
            opcode: 'getObjectScaleX',
            blockType: Scratch.BlockType.REPORTER,
            text: 'object [NAME] scale X',
            arguments: { NAME: { type: Scratch.ArgumentType.STRING, menu: 'OBJECTS' } }
          },
          {
            opcode: 'getObjectScaleY',
            blockType: Scratch.BlockType.REPORTER,
            text: 'object [NAME] scale Y',
            arguments: { NAME: { type: Scratch.ArgumentType.STRING, menu: 'OBJECTS' } }
          },
          {
            opcode: 'getObjectScaleZ',
            blockType: Scratch.BlockType.REPORTER,
            text: 'object [NAME] scale Z',
            arguments: { NAME: { type: Scratch.ArgumentType.STRING, menu: 'OBJECTS' } }
          },
          {
            opcode: 'objectExists',
            blockType: Scratch.BlockType.BOOLEAN,
            text: 'object [NAME] exists?',
            arguments: { NAME: { type: Scratch.ArgumentType.STRING, menu: 'OBJECTS' } }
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

    async loadGLTFLoader() {
      if (!this.gltfLoaderPromise) {
        this.gltfLoaderPromise = import(
          'https://esm.sh/three@0.180.0/examples/jsm/loaders/GLTFLoader.js?bundle'
        ).then(module => module.GLTFLoader);
      }

      return this.gltfLoaderPromise;
    }

    choose3DModel() {
      // The file picker must be opened immediately from the block invocation
      // so the browser recognises it as a user-initiated action.
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.glb,model/gltf-binary';
      input.style.display = 'none';

      input.addEventListener('change', () => {
        const file = input.files && input.files[0];
        if (file) {
          if (!file.name.toLowerCase().endsWith('.glb')) {
            console.warn('[P3D] Please choose a .glb file.');
          } else {
            this.selectedModelFile = file;
            console.log('[P3D] Selected model:', file.name);
          }
        }
        input.remove();
      }, { once: true });

      document.body.appendChild(input);
      input.click();
    }

    async loadSelected3DModel() {
      if (!this.selectedModelFile) {
        console.warn('[P3D] Choose a .glb file first.');
        return;
      }

      const objectUrl = URL.createObjectURL(this.selectedModelFile);
      await this.loadModelFromURL(objectUrl, this.selectedModelFile.name, true);
    }

    async load3DModel(args) {
      const url = String(args.URL || '').trim();
      if (!url) {
        console.warn('[P3D] Enter a URL for a .glb or .gltf model.');
        return;
      }

      await this.loadModelFromURL(url, url, false);
    }

    async loadModelFromURL(url, label, isObjectUrl) {
      if (!this.scene) {
        console.warn('[P3D] Run "show 3D canvas" before loading a model.');
        if (isObjectUrl) URL.revokeObjectURL(url);
        return;
      }

      try {
        const GLTFLoader = await this.loadGLTFLoader();
        const loader = new GLTFLoader();

        const gltf = await new Promise((resolve, reject) => {
          loader.load(url, resolve, undefined, reject);
        });

        if (this.model) {
          this.scene.remove(this.model);
          this.disposeModel(this.model);
        }

        if (this.cube) {
          this.scene.remove(this.cube);
          this.cube.geometry.dispose();
          this.cube.material.dispose();
          this.cube = null;
        }

        this.model = gltf.scene;
        this.model.updateMatrixWorld(true);

        // Centre the model and scale it to fit comfortably in the camera view.
        const THREE = this.THREE;
        const bounds = new THREE.Box3().setFromObject(this.model);
        const center = bounds.getCenter(new THREE.Vector3());
        const size = bounds.getSize(new THREE.Vector3());
        const largestSide = Math.max(size.x, size.y, size.z) || 1;
        const fitScale = 3 / largestSide;

        this.model.position.sub(center);
        this.model.scale.multiplyScalar(fitScale);
        this.model.position.multiplyScalar(fitScale);

        this.scene.add(this.model);
        this.camera.position.set(0, 0, 4.5);
        this.camera.lookAt(0, 0, 0);

        if (this.activeModelUrl && this.activeModelUrl.startsWith('blob:')) {
          URL.revokeObjectURL(this.activeModelUrl);
        }
        this.activeModelUrl = isObjectUrl ? url : null;

        console.log('[P3D] Loaded 3D model:', label);
      } catch (error) {
        if (isObjectUrl) URL.revokeObjectURL(url);
        console.error('[P3D] Could not load 3D model:', error);
      }
    }

    disposeModel(model) {
      model.traverse(object => {
        if (!object.isMesh) return;
        object.geometry?.dispose();

        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];

        for (const material of materials) {
          material?.dispose();
        }
      });
    }

    remove3DModel() {
      if (!this.model || !this.scene) return;

      this.scene.remove(this.model);
      this.model.traverse(object => {
        if (!object.isMesh) return;
        object.geometry?.dispose();

        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];

        for (const material of materials) {
          material?.dispose();
        }
      });

      this.model = null;
      if (this.activeModelUrl && this.activeModelUrl.startsWith('blob:')) {
        URL.revokeObjectURL(this.activeModelUrl);
      }
      this.activeModelUrl = null;
    }

    getObjectMenu() {
      if (!this.model) return ['(load a model first)'];

      const names = new Set();
      this.model.traverse(object => {
        if (object.name) names.add(object.name);
      });

      return names.size ? Array.from(names).sort() : ['(no named objects)'];
    }

    getNamedObject(args) {
      if (!this.model) return null;
      const name = String(args.NAME ?? '').trim();
      if (!name) return null;
      return this.model.getObjectByName(name) || null;
    }

    numberArg(value) {
      const number = Number(value);
      return Number.isFinite(number) ? number : 0;
    }

    setObjectPosition(args) {
      const object = this.getNamedObject(args);
      if (!object) return;
      object.position.set(
        this.numberArg(args.X),
        this.numberArg(args.Y),
        this.numberArg(args.Z)
      );
    }

    moveObject(args) {
      const object = this.getNamedObject(args);
      if (!object) return;
      object.position.x += this.numberArg(args.X);
      object.position.y += this.numberArg(args.Y);
      object.position.z += this.numberArg(args.Z);
    }

    setObjectRotation(args) {
      const object = this.getNamedObject(args);
      if (!object) return;
      const toRadians = Math.PI / 180;
      object.rotation.set(
        this.numberArg(args.X) * toRadians,
        this.numberArg(args.Y) * toRadians,
        this.numberArg(args.Z) * toRadians
      );
    }

    rotateObject(args) {
      const object = this.getNamedObject(args);
      if (!object) return;
      const toRadians = Math.PI / 180;
      object.rotation.x += this.numberArg(args.X) * toRadians;
      object.rotation.y += this.numberArg(args.Y) * toRadians;
      object.rotation.z += this.numberArg(args.Z) * toRadians;
    }

    setObjectScale(args) {
      const object = this.getNamedObject(args);
      if (!object) return;
      object.scale.set(
        this.numberArg(args.X),
        this.numberArg(args.Y),
        this.numberArg(args.Z)
      );
    }

    showObject(args) {
      const object = this.getNamedObject(args);
      if (object) object.visible = true;
    }

    hideObject(args) {
      const object = this.getNamedObject(args);
      if (object) object.visible = false;
    }

    getObjectPositionX(args) {
      return this.getNamedObject(args)?.position.x ?? 0;
    }

    getObjectPositionY(args) {
      return this.getNamedObject(args)?.position.y ?? 0;
    }

    getObjectPositionZ(args) {
      return this.getNamedObject(args)?.position.z ?? 0;
    }

    getObjectRotationX(args) {
      return this.getNamedObject(args)?.rotation.x * 180 / Math.PI || 0;
    }

    getObjectRotationY(args) {
      return this.getNamedObject(args)?.rotation.y * 180 / Math.PI || 0;
    }

    getObjectRotationZ(args) {
      return this.getNamedObject(args)?.rotation.z * 180 / Math.PI || 0;
    }

    getObjectScaleX(args) {
      return this.getNamedObject(args)?.scale.x ?? 0;
    }

    getObjectScaleY(args) {
      return this.getNamedObject(args)?.scale.y ?? 0;
    }

    getObjectScaleZ(args) {
      return this.getNamedObject(args)?.scale.z ?? 0;
    }

    objectExists(args) {
      return Boolean(this.getNamedObject(args));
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
      if (!this.renderer || !this.scene || !this.camera) return;

      if (this.cube) {
        this.cube.rotation.x += 0.008;
        this.cube.rotation.y += 0.012;
      }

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
