(function (Scratch) {
  'use strict';

  if (!Scratch.extensions.unsandboxed) {
    throw new Error('P3D must be loaded without the sandbox.');
  }

  // Category 1: Core
  class P3DCore {
    getInfo() {
      return {
        id: 'p3dcore',
        name: 'P3D Core',
        color1: '#5865F2',
        color2: '#4752C4',
        color3: '#35409A',
        blocks: [
          {
            opcode: 'testCore',
            blockType: Scratch.BlockType.COMMAND,
            text: 'test core block'
          }
        ]
      };
    }

    testCore() {
      console.log('[P3D] Core category is working!');
    }
  }

  // Category 2: Objects
  class P3DObjects {
    getInfo() {
      return {
        id: 'p3dobjects',
        name: 'P3D Objects',
        color1: '#2EAD68',
        color2: '#21834E',
        color3: '#17663C',
        blocks: [
          {
            opcode: 'testObjects',
            blockType: Scratch.BlockType.REPORTER,
            text: 'object test'
          }
        ]
      };
    }

    testObjects() {
      return 'P3D Objects category is working!';
    }
  }

  // Category 3: Camera
  class P3DCamera {
    getInfo() {
      return {
        id: 'p3dcamera',
        name: 'P3D Camera',
        color1: '#D87932',
        color2: '#A95C24',
        color3: '#81451B',
        blocks: [
          {
            opcode: 'testCamera',
            blockType: Scratch.BlockType.BOOLEAN,
            text: 'camera test passed?'
          }
        ]
      };
    }

    testCamera() {
      return true;
    }
  }

  // Register each category as its own extension.
  Scratch.extensions.register(new P3DCore());
  Scratch.extensions.register(new P3DObjects());
  Scratch.extensions.register(new P3DCamera());
})(Scratch);
