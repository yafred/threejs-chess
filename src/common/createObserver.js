import * as THREE from 'three';

import { createCamera } from './createCamera.js';
import { createControls } from './createControls.js';

function createCoordinateHelpers() {
  const helpers = new THREE.Group();
  helpers.add(new THREE.GridHelper(30, 30, '#777777', '#444444'));

  const axes = [
    { name: 'X', direction: new THREE.Vector3(1, 0, 0), color: '#ff5555' },
    { name: 'Y', direction: new THREE.Vector3(0, 1, 0), color: '#55dd55' },
    { name: 'Z', direction: new THREE.Vector3(0, 0, 1), color: '#5588ff' },
  ];
  for (const { name, direction, color } of axes) {
    for (const sign of [1, -1]) {
      const axisDirection = direction.clone().multiplyScalar(sign);
      helpers.add(new THREE.ArrowHelper(axisDirection, new THREE.Vector3(), 6, color, 0.6, 0.3));

      const canvas = document.createElement('canvas');
      canvas.width = 128;
      canvas.height = 64;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Unable to create axis labels');
      context.font = 'bold 44px sans-serif';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillStyle = color;
      context.fillText(`${sign > 0 ? '+' : '-'}${name}`, 64, 32);
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture }));
      label.position.copy(axisDirection).multiplyScalar(6.8);
      label.scale.set(2, 1, 1);
      helpers.add(label);
    }
  }
  return helpers;
}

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
  const farPlaneVertices = new Set(
    ['f1', 'f2', 'f3', 'f4', 'cf1', 'cf2', 'cf3', 'cf4'].flatMap(point => cameraHelper.pointMap[point]),
  );
  const helperIndices = [];
  const positionCount = cameraHelper.geometry.getAttribute('position').count;
  for (let i = 0; i < positionCount; i += 2) {
    if (!farPlaneVertices.has(i) || !farPlaneVertices.has(i + 1)) {
      helperIndices.push(i, i + 1);
    }
  }
  cameraHelper.geometry.setIndex(helperIndices);
  cameraHelper.visible = false;
  const lightHelpers = new THREE.Group();
  if (lights) {
    lights.traverse(light => {
      if (light.isDirectionalLight) {
        lightHelpers.add(new THREE.DirectionalLightHelper(light, 1));
      }
    });
  }
  lightHelpers.visible = false;
  const coordinateHelpers = createCoordinateHelpers();
  coordinateHelpers.visible = false;
  scene.add(cameraHelper, lightHelpers, coordinateHelpers);

  let inspecting = false;
  let boardBackground = null;
  const cameraToggle = document.createElement('button');
  cameraToggle.id = 'camera-toggle';
  cameraToggle.type = 'button';
  cameraToggle.setAttribute('aria-pressed', 'false');
  cameraToggle.textContent = 'Step back';
  document.body.appendChild(cameraToggle);
  cameraToggle.addEventListener('click', () => {
    inspecting = !inspecting;
    if (inspecting) {
      boardBackground = scene.background;
      scene.background = scene.environment;
      const target = new THREE.Vector3().addVectors(camera.position, controls.target).multiplyScalar(0.5);
      observerCamera.position.add(target.clone().sub(observerControls.target));
      observerControls.target.copy(target);
      observerControls.update();
    } else {
      scene.background = boardBackground;
    }
    controls.enabled = !inspecting;
    observerControls.enabled = inspecting;
    cameraHelper.visible = inspecting;
    lightHelpers.visible = inspecting;
    coordinateHelpers.visible = inspecting;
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
        scene.background = scene.environment;
        const clearColor = renderer.getClearColor(new THREE.Color());
        const clearAlpha = renderer.getClearAlpha();
        cameraHelper.visible = false;
        lightHelpers.visible = false;
        coordinateHelpers.visible = false;
        cameraMarker.visible = false;
        try {
          scene.background = boardBackground;
          renderer.setClearColor(previewBackground, 1);
          renderer.setRenderTarget(previewTarget);
          renderer.render(scene, camera);
        } finally {
          scene.background = scene.environment;
          renderer.setRenderTarget(null);
          renderer.setClearColor(clearColor, clearAlpha);
          cameraHelper.visible = true;
          lightHelpers.visible = true;
          coordinateHelpers.visible = true;
          cameraMarker.visible = true;
        }
      }
    },
  };
}
