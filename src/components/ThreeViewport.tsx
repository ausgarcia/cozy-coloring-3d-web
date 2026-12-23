import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { LightingSettings, RegisteredObject, SceneDefinition } from '../types';

interface ThreeViewportProps {
  sceneDef: SceneDefinition;
  colors: Record<string, string>;
  lighting: LightingSettings;
  selectedObjectId: string | null;
  resetViewNonce: number;
  onTapObject: (objectId: string | null) => void;
}

const ISO_TARGET = new THREE.Vector3(0, 1.05, 0);
const ISO_CAMERA_POS = new THREE.Vector3(10, 10.2, 10);

function createStencilMaskMaterial() {
  return new THREE.MeshBasicMaterial({
    colorWrite: false,
    depthWrite: false,
    depthTest: false,
    side: THREE.DoubleSide,
    stencilWrite: true,
    stencilRef: 1,
    stencilFunc: THREE.AlwaysStencilFunc,
    stencilFail: THREE.ReplaceStencilOp,
    stencilZFail: THREE.ReplaceStencilOp,
    stencilZPass: THREE.ReplaceStencilOp,
  });
}

function createOutlineShaderMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color('#ffd896') },
      uThickness: { value: 0.042 },
    },
    vertexShader: `
      uniform float uThickness;
      void main() {
        vec3 displaced = position + normalize(normal) * uThickness;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      void main() {
        gl_FragColor = vec4(uColor, 0.98);
      }
    `,
    side: THREE.DoubleSide,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    stencilWrite: true,
    stencilRef: 1,
    stencilFunc: THREE.NotEqualStencilFunc,
    stencilFail: THREE.KeepStencilOp,
    stencilZFail: THREE.KeepStencilOp,
    stencilZPass: THREE.KeepStencilOp,
  });
}

function createStarfield(): THREE.Points {
  const count = 160;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const palette = [
    new THREE.Color('#fff4dc'),
    new THREE.Color('#ffe0b5'),
    new THREE.Color('#d9e4ff'),
    new THREE.Color('#f6d6ff'),
  ];

  for (let i = 0; i < count; i++) {
    // Deterministic pseudo-random distribution so it looks balanced
    const u = ((i * 73.13) % 100) / 100;
    const v = ((i * 37.91) % 100) / 100;
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const radius = 10 + (i % 9) * 1.1;

    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.cos(phi) + 1.2;
    positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

    const c = palette[i % palette.length];
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 2.2,
    sizeAttenuation: false,
    vertexColors: true,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });

  const points = new THREE.Points(geometry, material);
  points.raycast = () => {};
  return points;
}

export function ThreeViewport({
  sceneDef,
  colors,
  lighting,
  selectedObjectId,
  resetViewNonce,
  onTapObject,
}: ThreeViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const onTapRef = useRef(onTapObject);
  onTapRef.current = onTapObject;

  const selectedRef = useRef<string | null>(selectedObjectId);
  selectedRef.current = selectedObjectId;

  const objectsMapRef = useRef<Map<string, RegisteredObject>>(new Map());
  const outlinesMapRef = useRef<Map<string, THREE.Group>>(new Map());
  const prevColorsRef = useRef<Record<string, string>>({});
  const popTimersRef = useRef<Map<string, number>>(new Map());

  const lightsRef = useRef<{
    ambient: THREE.AmbientLight;
    sun: THREE.DirectionalLight;
    accent: THREE.PointLight;
    lampBulb?: THREE.MeshStandardMaterial;
  } | null>(null);

  const cameraCtrlRef = useRef<{
    camera: THREE.OrthographicCamera;
    controls: OrbitControls;
  } | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();

    const frustumSize = 8.4;
    const aspect = width / height;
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

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      stencil: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(ISO_TARGET);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minZoom = 0.65;
    controls.maxZoom = 2.6;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.panSpeed = 0.7;
    controls.rotateSpeed = 0.75;
    controls.update();

    cameraCtrlRef.current = { camera, controls };

    // Floating cozy stardust
    const stars = createStarfield();
    scene.add(stars);

    // Lights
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
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.025;
    scene.add(sun);

    const accent = new THREE.PointLight(
      lighting.accentColor,
      lighting.accentEnabled ? lighting.accentIntensity : 0,
      9,
      1.6
    );
    accent.position.set(...sceneDef.accentLightPosition);
    accent.castShadow = true;
    accent.shadow.bias = -0.001;
    scene.add(accent);

    // Build diorama
    const built = sceneDef.build();
    scene.add(built.root);
    objectsMapRef.current = built.objects;
    prevColorsRef.current = {};

    // Build always-on-top stencil-masked 3D outline overlays for each colorable object
    const stencilMat = createStencilMaskMaterial();
    const outlineMat = createOutlineShaderMaterial();
    const edgeMat = new THREE.LineBasicMaterial({
      color: new THREE.Color('#ffe5b0'),
      transparent: true,
      opacity: 0.85,
      depthTest: false,
      depthWrite: false,
    });
    const edgeGeometries: THREE.EdgesGeometry[] = [];
    const outlinesMap = new Map<string, THREE.Group>();

    built.root.updateMatrixWorld(true);
    for (const [id, reg] of built.objects.entries()) {
      const outlineGroup = new THREE.Group();
      outlineGroup.visible = selectedRef.current === id;

      const meshes: THREE.Mesh[] = [];
      reg.group.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          meshes.push(child as THREE.Mesh);
        }
      });

      const invGroupMatrix = new THREE.Matrix4().copy(reg.group.matrixWorld).invert();
      for (const mesh of meshes) {
        const relMatrix = new THREE.Matrix4().multiplyMatrices(invGroupMatrix, mesh.matrixWorld);
        const pos = new THREE.Vector3();
        const quat = new THREE.Quaternion();
        const scl = new THREE.Vector3();
        relMatrix.decompose(pos, quat, scl);

        // Pass 1: write selected object's silhouette into stencil buffer (never hides face color)
        const maskMesh = new THREE.Mesh(mesh.geometry, stencilMat);
        maskMesh.position.copy(pos);
        maskMesh.quaternion.copy(quat);
        maskMesh.scale.copy(scl);
        maskMesh.renderOrder = 998;
        maskMesh.raycast = () => {};
        outlineGroup.add(maskMesh);

        // Pass 2: draw expanded outline on top of all other geometry only where stencil != 1
        const hull = new THREE.Mesh(mesh.geometry, outlineMat);
        hull.position.copy(pos);
        hull.quaternion.copy(quat);
        hull.scale.copy(scl);
        hull.renderOrder = 999;
        hull.raycast = () => {};
        outlineGroup.add(hull);

        // Pass 3: crisp corner edges on top of all geometry for flat-faced objects
        const edgesGeo = new THREE.EdgesGeometry(mesh.geometry, 32);
        edgeGeometries.push(edgesGeo);
        const edges = new THREE.LineSegments(edgesGeo, edgeMat);
        edges.position.copy(pos);
        edges.quaternion.copy(quat);
        edges.scale.copy(scl);
        edges.renderOrder = 1000;
        edges.raycast = () => {};
        outlineGroup.add(edges);
      }

      reg.group.add(outlineGroup);
      outlinesMap.set(id, outlineGroup);
    }
    outlinesMapRef.current = outlinesMap;

    lightsRef.current = {
      ambient,
      sun,
      accent,
      lampBulb: built.lampBulbMaterial,
    };

    applyLightingToScene(lightsRef.current, lighting);

    // Apply initial colors
    for (const [id, reg] of built.objects.entries()) {
      const hex = colors[id] ?? reg.meta.defaultClayColor;
      reg.material.color.set(hex);
    }
    prevColorsRef.current = { ...colors };

    // Raycasting tap detection (distinguish tap vs orbit drag)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let downTime = 0;

    const handlePointerDown = (e: PointerEvent) => {
      if (!e.isPrimary) return;
      downX = e.clientX;
      downY = e.clientY;
      downTime = performance.now();
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!e.isPrimary) return;
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      const elapsed = performance.now() - downTime;
      if (dist > 8 || elapsed > 500) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(built.root.children, true);
      const hitWithId = hits.find((h) => typeof h.object.userData?.objectId === 'string');
      onTapRef.current(hitWithId ? (hitWithId.object.userData.objectId as string) : null);
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    const updateSize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const newAspect = w / h;
      const portraitAdjust = newAspect < 0.85 ? (frustumSize * 1.12) / Math.max(newAspect, 0.54) : frustumSize;
      camera.left = (-portraitAdjust * newAspect) / 2;
      camera.right = (portraitAdjust * newAspect) / 2;
      camera.top = portraitAdjust / 2;
      camera.bottom = -portraitAdjust / 2;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    updateSize();

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    let animFrame = 0;

    const animate = () => {
      animFrame = requestAnimationFrame(animate);
      const now = performance.now();

      // Gentle cosmic drift
      stars.rotation.y += 0.00025;

      for (const [id, reg] of built.objects.entries()) {
        // Joyful spring pop when newly painted
        const popStart = popTimersRef.current.get(id);
        if (popStart !== undefined) {
          const progress = (now - popStart) / 200;
          if (progress >= 1) {
            reg.group.scale.set(1, 1, 1);
            popTimersRef.current.delete(id);
          } else {
            const bump = Math.sin(progress * Math.PI) * 0.03;
            reg.group.scale.set(1 + bump, 1 + bump, 1 + bump);
          }
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animFrame);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      controls.dispose();

      built.root.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).geometry.dispose();
        }
      });
      for (const g of edgeGeometries) g.dispose();
      stencilMat.dispose();
      outlineMat.dispose();
      edgeMat.dispose();
      for (const reg of built.objects.values()) {
        reg.material.dispose();
      }
      built.lampBulbMaterial?.dispose();
      stars.geometry.dispose();
      (stars.material as THREE.Material).dispose();
      renderer.dispose();
      lightsRef.current = null;
      cameraCtrlRef.current = null;
      outlinesMapRef.current = new Map();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sceneDef]);

  // Toggle selection outline visibility without touching material color/emissive
  useEffect(() => {
    for (const [id, outlineGroup] of outlinesMapRef.current.entries()) {
      outlineGroup.visible = id === selectedObjectId;
    }
  }, [selectedObjectId]);

  // Update object material colors reactively
  useEffect(() => {
    const map = objectsMapRef.current;
    const prev = prevColorsRef.current;
    const now = performance.now();

    for (const [id, reg] of map.entries()) {
      const nextHex = colors[id] ?? reg.meta.defaultClayColor;
      const prevHex = prev[id] ?? reg.meta.defaultClayColor;
      reg.material.color.set(nextHex);
      if (nextHex !== prevHex) {
        popTimersRef.current.set(id, now);
      }
    }
    prevColorsRef.current = { ...colors };
  }, [colors]);

  // Update lighting reactively
  useEffect(() => {
    if (!lightsRef.current) return;
    applyLightingToScene(lightsRef.current, lighting);
  }, [lighting]);

  // Reset camera view on trigger
  useEffect(() => {
    if (resetViewNonce === 0 || !cameraCtrlRef.current) return;
    const { camera, controls } = cameraCtrlRef.current;
    camera.position.copy(ISO_CAMERA_POS);
    camera.zoom = 1;
    camera.updateProjectionMatrix();
    controls.target.copy(ISO_TARGET);
    controls.update();
  }, [resetViewNonce]);

  return <div ref={containerRef} className="viewport-canvas" />;
}

function applyLightingToScene(
  refs: {
    ambient: THREE.AmbientLight;
    sun: THREE.DirectionalLight;
    accent: THREE.PointLight;
    lampBulb?: THREE.MeshStandardMaterial;
  },
  lighting: LightingSettings
) {
  refs.ambient.color.set(lighting.ambientColor);
  refs.ambient.intensity = lighting.ambientIntensity;

  refs.sun.color.set(lighting.sunColor);
  refs.sun.intensity = lighting.sunIntensity;

  const azRad = (lighting.sunAzimuth * Math.PI) / 180;
  const elRad = (lighting.sunElevation * Math.PI) / 180;
  const radius = 11;
  refs.sun.position.set(
    Math.cos(elRad) * Math.cos(azRad) * radius,
    Math.sin(elRad) * radius,
    Math.cos(elRad) * Math.sin(azRad) * radius
  );

  refs.accent.color.set(lighting.accentColor);
  refs.accent.intensity = lighting.accentEnabled ? lighting.accentIntensity : 0;

  if (refs.lampBulb) {
    refs.lampBulb.emissive.set(lighting.accentColor);
    refs.lampBulb.emissiveIntensity = lighting.accentEnabled ? Math.max(0.6, lighting.accentIntensity * 0.8) : 0.05;
  }
}
