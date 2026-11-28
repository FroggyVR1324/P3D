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
        color1: '#3D3C86',
        color2: '#3D3C86',
        color3: '#3D3C86',
        blocks: [
          {
            opcode: 'testCore',
            blockType: Scratch.BlockType.COMMAND,
            text: 'test core block'
          },
          {
            opcode: 'testObjects',
            blockType: Scratch.BlockType.REPORTER,
            text: 'object test'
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
      console.log('[P3D] Core test is working!');
    }

    testObjects() {
      return 'P3D object test is working!';
    }

    testCamera() {
      return true;
    }
  }

  Scratch.extensions.register(new P3D());
})(Scratch);
