import * as THREE from 'three';
import type { ColorableObjectMeta, RegisteredObject } from '../types';

export function createSceneBuilder() {
  const root = new THREE.Group();
  const objects = new Map<string, RegisteredObject>();

  function addColorable(
    meta: ColorableObjectMeta,
    buildParts: (material: THREE.MeshStandardMaterial) => THREE.Object3D | THREE.Object3D[]
  ): THREE.Group {
    const material = new THREE.MeshStandardMaterial({
      color: new THREE.Color(meta.defaultClayColor),
      roughness: meta.roughness ?? 0.78,
      metalness: meta.metalness ?? 0.04,
    });

    const group = new THREE.Group();
    group.name = meta.id;

    const built = buildParts(material);
    const list = Array.isArray(built) ? built : [built];
    for (const part of list) {
      part.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          mesh.userData.objectId = meta.id;
        }
      });
      group.add(part);
    }

    root.add(group);
    objects.set(meta.id, { meta, group, material });
    return group;
  }

  return { root, objects, addColorable };
}

export function box(
  w: number,
  h: number,
  d: number,
  material: THREE.Material,
  pos: [number, number, number] = [0, 0, 0],
  rot: [number, number, number] = [0, 0, 0]
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(...pos);
  mesh.rotation.set(...rot);
  return mesh;
}

export function cylinder(
  rTop: number,
  rBottom: number,
  h: number,
  radialSegments: number,
  material: THREE.Material,
  pos: [number, number, number] = [0, 0, 0],
  rot: [number, number, number] = [0, 0, 0]
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, radialSegments), material);
  mesh.position.set(...pos);
  mesh.rotation.set(...rot);
  return mesh;
}

export function sphere(
  r: number,
  material: THREE.Material,
  pos: [number, number, number] = [0, 0, 0],
  scale: [number, number, number] = [1, 1, 1]
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 16), material);
  mesh.position.set(...pos);
  mesh.scale.set(...scale);
  return mesh;
}

export function torus(
  r: number,
  tube: number,
  material: THREE.Material,
  pos: [number, number, number] = [0, 0, 0],
  rot: [number, number, number] = [0, 0, 0]
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 12, 24), material);
  mesh.position.set(...pos);
  mesh.rotation.set(...rot);
  return mesh;
}

export function cone(
  r: number,
  h: number,
  radialSegments: number,
  material: THREE.Material,
  pos: [number, number, number] = [0, 0, 0],
  rot: [number, number, number] = [0, 0, 0]
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.ConeGeometry(r, h, radialSegments), material);
  mesh.position.set(...pos);
  mesh.rotation.set(...rot);
  return mesh;
}
