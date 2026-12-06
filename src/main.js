import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

import { createCamera } from './createCamera.js';
import { createControls } from './createControls.js';
import { createLights } from './createLights.js';
import { createRenderer } from './createRenderer.js';

class App {
  #renderer_ = null;
  #camera_ = null;
  #scene_ = null;
  #controls_ = null;

  constructor() {}

  async init() {
    this.#renderer_ = createRenderer();
    document.body.appendChild(this.#renderer_.domElement);

    this.#camera_ = createCamera();

    this.#controls_ = createControls(this.#camera_, this.#renderer_);

    this.#scene_ = new THREE.Scene();

    this.#scene_.add(createLights());

    // Take scene ID from the URL or default to '01' (e.g. /01, /02, etc...)
    const sceneId = window.location.pathname.match(/\/(\d{2})\/?$/)?.[1] ?? '01';
    const sceneUrls = import.meta.glob('../scenes/*/scene_*.glb', {
      eager: true,
      query: '?url',
      import: 'default',
    });
    const sceneUrl = sceneUrls[`../scenes/${sceneId}/scene_${sceneId}.glb`];
    if (!sceneUrl) {
      window.alert(`Scene "${sceneId}" was not found`);
    }

    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync(sceneUrl);
    this.#scene_.add(gltf.scene);

    window.addEventListener('resize', () => {
      this.#camera_.aspect = window.innerWidth / window.innerHeight;
      this.#camera_.updateProjectionMatrix();
      this.#renderer_.setSize(window.innerWidth, window.innerHeight);
    });
  }

  run() {
    const render = () => {
      this.#controls_.update();
      this.#renderer_.render(this.#scene_, this.#camera_);
      requestAnimationFrame(render);
    };
    render();
  }
}

const app = new App();
app.init();
app.run();
