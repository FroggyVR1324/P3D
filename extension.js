(function (Scratch) {
  'use strict';

  if (!Scratch.extensions.unsandboxed) {
    throw new Error('P3D must be loaded without the sandbox.');
  }

  class P3D {
    getInfo() {
      return {
        id: 'p3d',
        name: 'P3D',
        color1: '#5865F2',
        color2: '#4752C4',
        color3: '#35409A',
        blocks: [
          // Core subcategory
          {
            blockType: Scratch.BlockType.LABEL,
            text: 'Core'
          },
          {
            opcode: 'testCore',
            blockType: Scratch.BlockType.COMMAND,
            text: 'test core block'
          },

          '---',

          // Objects subcategory
          {
            blockType: Scratch.BlockType.LABEL,
            text: 'Objects'
          },
          {
            opcode: 'testObjects',
            blockType: Scratch.BlockType.REPORTER,
            text: 'object test'
          },

          '---',

          // Camera subcategory
          {
            blockType: Scratch.BlockType.LABEL,
            text: 'Camera'
          },
          {
            opcode: 'testCamera',
            blockType: Scratch.BlockType.BOOLEAN,
            text: 'camera test passed?'
          }
        ]
      };
    }

    testCore() {
      console.log('[P3D] Core section is working!');
    }

    testObjects() {
      return 'P3D Objects section is working!';
    }

    testCamera() {
      return true;
    }
  }

  Scratch.extensions.register(new P3D());
})(Scratch);
