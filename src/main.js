import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

import { createCamera } from './createCamera.js';
import { createControls } from './createControls.js';
import { createLights } from './createLights.js';
import { createObserver } from './createObserver.js';
import { createRenderer } from './createRenderer.js';
import { createStats } from './createStats.js';

class App {
  #renderer_ = null;
  #camera_ = null;
  #observer_ = null;
  #scene_ = null;
  #controls_ = null;
  #stats_ = null;

  constructor() {}

  async init() {
    this.#renderer_ = createRenderer();
    document.body.appendChild(this.#renderer_.domElement);

    this.#camera_ = createCamera();

    this.#controls_ = createControls(this.#camera_, this.#renderer_);
    this.#stats_ = createStats();

    this.#scene_ = new THREE.Scene();

    const lights = createLights();
    this.#scene_.add(lights);
    this.#observer_ = createObserver({
      camera: this.#camera_,
      controls: this.#controls_,
      renderer: this.#renderer_,
      scene: this.#scene_,
      lights,
    });

    // Resolve scene ID from URL parameter (e.g. ?scene=01)  or from the pathname (e.g. /01) or default to '01'
    const sceneId =
      new URLSearchParams(window.location.search).get('scene') ??
      window.location.pathname.match(/\/(\d{2})\/?$/)?.[1] ??
      '01';
    const sceneUrls = import.meta.glob('../scenes/*/scene_*.glb', {
      eager: true,
      query: '?url',
      import: 'default',
    });
    const sceneUrl = sceneUrls[`../scenes/${sceneId}/scene_${sceneId}.glb`];
    if (!sceneUrl) {
      const message = `Scene "${sceneId}" was not found`;
      window.alert(message);
      throw new Error(message);
    }

    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync(sceneUrl);
    this.#scene_.add(gltf.scene);

    window.addEventListener('resize', () => {
      this.#camera_.aspect = window.innerWidth / window.innerHeight;
      this.#camera_.updateProjectionMatrix();
      this.#observer_.resize();
      this.#renderer_.setSize(window.innerWidth, window.innerHeight);
    });
  }

  run() {
    const render = () => {
      this.#observer_.update();
      this.#stats_.update();
      this.#renderer_.render(this.#scene_, this.#observer_.activeCamera);
      requestAnimationFrame(render);
    };
    render();
  }
}

const app = new App();
app.init();
app.run();
