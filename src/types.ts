import type * as THREE from 'three';

export interface LightingSettings {
  ambientColor: string;
  ambientIntensity: number;
  sunColor: string;
  sunIntensity: number;
  sunAzimuth: number;
  sunElevation: number;
  accentColor: string;
  accentIntensity: number;
  accentEnabled: boolean;
  backdropColor: string;
}

export interface ColorableObjectMeta {
  id: string;
  label: string;
  category: string;
  defaultClayColor: string;
  roughness?: number;
  metalness?: number;
  opacity?: number;
}

export interface RegisteredObject {
  meta: ColorableObjectMeta;
  group: THREE.Group;
  material: THREE.MeshStandardMaterial;
}

export type ObjectRegistrar = (
  meta: ColorableObjectMeta,
  buildParts: (material: THREE.MeshStandardMaterial) => THREE.Object3D | THREE.Object3D[]
) => THREE.Group;

export interface SceneBuildResult {
  root: THREE.Group;
  objects: Map<string, RegisteredObject>;
  lampBulbMaterial?: THREE.MeshStandardMaterial;
}

export interface SceneDefinition {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  previewGradient: [string, string];
  defaultLighting: LightingSettings;
  accentLightPosition: [number, number, number];
  accentLightPositions?: [number, number, number][];
  objects: ColorableObjectMeta[];
  build: () => SceneBuildResult;
}

export interface SceneProgress {
  colors: Record<string, string>;
  lighting: LightingSettings;
  updatedAt: number;
}

export interface ColorPalette {
  id: string;
  name: string;
  colors: string[];
}

export interface LightingPreset {
  id: string;
  name: string;
  lighting: LightingSettings;
}
