import * as THREE from 'three';
import type { LightingSettings, SceneDefinition } from '../types';

export interface SnapshotRequest {
  sceneDef: SceneDefinition;
  colors: Record<string, string>;
  lighting: LightingSettings;
}

const WIDTH = 640;
const HEIGHT = 420;
const ISO_TARGET = new THREE.Vector3(0, 1.05, 0);
const ISO_CAMERA_POS = new THREE.Vector3(10, 10.2, 10);

export function renderSceneSnapshots(requests: SnapshotRequest[]): Record<string, string> {
  const results: Record<string, string> = {};
  if (requests.length === 0) return results;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'default',
    });
  } catch {
    return results;
  }

  renderer.setPixelRatio(1);
  renderer.setSize(WIDTH, HEIGHT);
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const frustumSize = 7.4;
  const aspect = WIDTH / HEIGHT;
  const camera = new THREE.OrthographicCamera(
    (-frustumSize * aspect) / 2,
    (frustumSize * aspect) / 2,
    frustumSize / 2,
    -frustumSize / 2,
    0.1,
    100
  );
  camera.position.copy(ISO_CAMERA_POS);
  camera.lookAt(ISO_TARGET);

  for (const { sceneDef, colors, lighting } of requests) {
    const scene = new THREE.Scene();

    const ambient = new THREE.AmbientLight(lighting.ambientColor, lighting.ambientIntensity);
    scene.add(ambient);

    const sun = new THREE.DirectionalLight(lighting.sunColor, lighting.sunIntensity);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 30;
    const d = 6.5;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.025;

    const azRad = (lighting.sunAzimuth * Math.PI) / 180;
    const elRad = (lighting.sunElevation * Math.PI) / 180;
    const radius = 11;
    sun.position.set(
      Math.cos(elRad) * Math.cos(azRad) * radius,
      Math.sin(elRad) * radius,
      Math.cos(elRad) * Math.sin(azRad) * radius
    );
    sun.target.position.set(0, 0.5, 0);
    scene.add(sun);
    scene.add(sun.target);

    const accentPositions = sceneDef.accentLightPositions?.length
      ? sceneDef.accentLightPositions
      : [sceneDef.accentLightPosition];
    const isMultiAccent = accentPositions.length > 1;
    const perLightScale = isMultiAccent ? 1 / Math.pow(accentPositions.length, 0.65) : 1;
    accentPositions.forEach((pos) => {
      const accent = new THREE.PointLight(
        lighting.accentColor,
        lighting.accentEnabled ? lighting.accentIntensity * perLightScale : 0,
        isMultiAccent ? 12 : 9,
        isMultiAccent ? 1.2 : 1.6
      );
      accent.position.set(...pos);
      if (!isMultiAccent) {
        accent.castShadow = true;
        accent.shadow.mapSize.set(512, 512);
        accent.shadow.bias = -0.001;
      }
      scene.add(accent);
    });

    const built = sceneDef.build();
    for (const [id, reg] of built.objects.entries()) {
      reg.material.color.set(colors[id] ?? reg.meta.defaultClayColor);
    }
    if (built.lampBulbMaterial) {
      built.lampBulbMaterial.emissive.set(lighting.accentColor);
      built.lampBulbMaterial.emissiveIntensity = lighting.accentEnabled
        ? Math.max(0.6, lighting.accentIntensity * 0.8)
        : 0.05;
    }
    scene.add(built.root);

    scene.updateMatrixWorld(true);
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    renderer.render(scene, camera);
    results[sceneDef.id] = renderer.domElement.toDataURL('image/png');

    // Clean up per-scene GPU resources
    built.root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        (obj as THREE.Mesh).geometry.dispose();
      }
    });
    for (const reg of built.objects.values()) {
      reg.material.dispose();
    }
    built.lampBulbMaterial?.dispose();
  }

  renderer.dispose();
  return results;
}
