import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

import { createLights } from './createLights.js';
import { createRenderer } from './createRenderer.js';

class App {
  #threejs_ = null;
  #camera_ = null;
  #scene_ = null;
  #controls_ = null;

  constructor() {}

  async init() {
    this.#threejs_ = createRenderer();
    document.body.appendChild(this.#threejs_.domElement);

    this.#camera_ = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 2000);
    this.#camera_.position.set(0, 15, 8);
    this.#camera_.zoom = 1.5;
    this.#camera_.updateProjectionMatrix();

    this.#controls_ = new OrbitControls(this.#camera_, this.#threejs_.domElement);
    this.#controls_.enableDamping = true;
    this.#controls_.update();

    this.#scene_ = new THREE.Scene();

    this.#scene_.add(createLights());

    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync('blender/scene.glb');
    this.#scene_.add(gltf.scene);

    window.addEventListener('resize', () => {
      this.#camera_.aspect = window.innerWidth / window.innerHeight;
      this.#camera_.updateProjectionMatrix();
      this.#threejs_.setSize(window.innerWidth, window.innerHeight);
    });
  }

  run() {
    const render = () => {
      this.#controls_.update();
      this.#threejs_.render(this.#scene_, this.#camera_);
      requestAnimationFrame(render);
    };
    render();
  }
}

const app = new App();
app.init();
app.run();
