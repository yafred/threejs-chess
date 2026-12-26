import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';

import { createCamera } from '../common/createCamera.js';
import { createControls } from '../common/createControls.js';
import { createLights } from '../common/createLights.js';
import { createObserver } from '../common/createObserver.js';
import { createRenderer } from '../common/createRenderer.js';
import { createStats } from '../common/createStats.js';
import { populateBoard } from '../common/populateBoard.js';
import sceneUrl from './scene/scene_03.glb?url';
import hdrUrl from './scene/school_hall_1k.hdr?url';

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

    const hdrLoader = new HDRLoader();
    const hdrTexture = await hdrLoader.loadAsync(hdrUrl);
    hdrTexture.mapping = THREE.EquirectangularReflectionMapping;
    this.#scene_.environment = hdrTexture;
    this.#scene_.environmentIntensity = 0.2;
    this.#scene_.environmentRotation.y = (11 / 10) * Math.PI - Math.PI / 2;
    this.#scene_.backgroundRotation.copy(this.#scene_.environmentRotation);

    const lights = createLights();
    this.#scene_.add(lights);
    this.#observer_ = createObserver({
      camera: this.#camera_,
      controls: this.#controls_,
      renderer: this.#renderer_,
      scene: this.#scene_,
      lights,
    });

    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync(sceneUrl);

    gltf.scene.traverse(object => {
      console.log(object);
    });
    populateBoard(gltf.scene);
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
await app.init();
app.run();
