import * as THREE from 'three';

import { createCamera } from './createCamera.js';
import { createControls } from './createControls.js';

export function createObserver({ camera, controls, renderer, scene, lights }) {
  const observerCamera = createCamera();
  observerCamera.position.set(28, 24, 28);
  const observerControls = createControls(observerCamera, renderer);
  observerControls.target.copy(camera.position).multiplyScalar(0.5);
  observerControls.update();
  observerControls.enabled = false;

  const cameraMarker = new THREE.Group();
  const cameraBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 1, 0.8),
    new THREE.MeshBasicMaterial({ color: '#00cfff' }),
  );
  const cameraLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.35, 0.6, 16),
    new THREE.MeshBasicMaterial({ color: '#ffffff' }),
  );
  cameraLens.rotation.x = Math.PI / 2;
  cameraLens.position.z = -0.7;
  const previewTarget = new THREE.WebGLRenderTarget();
  previewTarget.texture.colorSpace = THREE.SRGBColorSpace;
  const previewBackground = getComputedStyle(document.body).backgroundColor;
  const cameraScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: previewTarget.texture, toneMapped: false }),
  );
  cameraScreen.position.z = 0.401;
  const resizePreview = () => {
    const aspect = camera.aspect;
    cameraScreen.scale.set(Math.min(1.4, 0.8 * aspect), Math.min(0.8, 1.4 / aspect), 1);
    previewTarget.setSize(
      Math.max(1, Math.round(1024 * Math.min(aspect, 1))),
      Math.max(1, Math.round(1024 * Math.min(1 / aspect, 1))),
    );
  };
  resizePreview();
  cameraMarker.add(cameraBody, cameraLens, cameraScreen);
  cameraMarker.visible = false;
  camera.add(cameraMarker);
  scene.add(camera);

  const cameraHelper = new THREE.CameraHelper(camera);
  cameraHelper.visible = false;
  const lightHelpers = new THREE.Group();
  lights.traverse(light => {
    if (light.isHemisphereLight) {
      lightHelpers.add(new THREE.HemisphereLightHelper(light, 1));
    } else if (light.isDirectionalLight) {
      lightHelpers.add(new THREE.DirectionalLightHelper(light, 1));
    }
  });
  lightHelpers.visible = false;
  scene.add(cameraHelper, lightHelpers);

  let inspecting = false;
  const cameraToggle = document.getElementById('camera-toggle');
  cameraToggle.addEventListener('click', () => {
    inspecting = !inspecting;
    if (inspecting) {
      const target = new THREE.Vector3().addVectors(camera.position, controls.target).multiplyScalar(0.5);
      observerCamera.position.add(target.clone().sub(observerControls.target));
      observerControls.target.copy(target);
      observerControls.update();
    }
    controls.enabled = !inspecting;
    observerControls.enabled = inspecting;
    cameraHelper.visible = inspecting;
    lightHelpers.visible = inspecting;
    cameraMarker.visible = inspecting;
    cameraToggle.textContent = inspecting ? 'Return to board' : 'Step back';
    cameraToggle.setAttribute('aria-pressed', String(inspecting));
  });

  return {
    get activeCamera() {
      return inspecting ? observerCamera : camera;
    },
    resize() {
      observerCamera.aspect = camera.aspect;
      observerCamera.updateProjectionMatrix();
      resizePreview();
    },
    update() {
      if (inspecting) {
        observerControls.update();
      } else {
        controls.update();
      }
      camera.updateMatrixWorld();
      cameraHelper.update();
      if (inspecting) {
        const clearColor = renderer.getClearColor(new THREE.Color());
        const clearAlpha = renderer.getClearAlpha();
        cameraHelper.visible = false;
        lightHelpers.visible = false;
        cameraMarker.visible = false;
        try {
          renderer.setClearColor(previewBackground, 1);
          renderer.setRenderTarget(previewTarget);
          renderer.render(scene, camera);
        } finally {
          renderer.setRenderTarget(null);
          renderer.setClearColor(clearColor, clearAlpha);
          cameraHelper.visible = true;
          lightHelpers.visible = true;
          cameraMarker.visible = true;
        }
      }
    },
  };
}
