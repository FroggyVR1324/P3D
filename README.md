# P3D — PenguinMod 3D

**Bring 3D worlds into PenguinMod.**

P3D is an open-source PenguinMod extension built with [Three.js](https://threejs.org/) that aims to make it easier to create and control 3D experiences in PenguinMod.

The goal is to let you build your scenes in Blender, export them, and bring them into PenguinMod — then control objects, cameras, and animations using blocks.

## Planned features

P3D is currently in early development. These are planned features, not necessarily available yet.

- **Blender scene support** — import complete 3D scenes exported as `.glb` files.
- **Automatic object detection** — access scene objects using the names given to them in Blender.
- **Animation detection** — automatically find animations included in an imported scene.
- **Animation controls** — play and control animations from PenguinMod blocks.
- **Camera controls** — adjust the 3D camera from your project.
- **Lighting** — configure lighting for your 3D scenes.
- **3D interactions** — interact with objects in the scene.

## How it is intended to work

1. Create a 3D scene in Blender.
2. Export the scene as a **glTF Binary (`.glb`)** file.
3. Load the file into P3D in PenguinMod.
4. Use P3D blocks to control the scene, its objects, and its animations.

> P3D uses Three.js to display and manage 3D content. Blender project files (`.blend`) are not loaded directly; export your scene as `.glb` first.

## Built with

- [PenguinMod](https://penguinmod.com/)
- [Three.js](https://threejs.org/)
- [Blender](https://www.blender.org/)
- [glTF / GLB](https://www.khronos.org/gltf/)

## Development status

P3D is in **early development**. Features, block names, and documentation may change as the project takes shape. Contributions and feedback will be welcome as development progresses.

## License

P3D is released under the [MIT License](LICENSE).
