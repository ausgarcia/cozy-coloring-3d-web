import * as THREE from 'three';
import type { ColorableObjectMeta, RegisteredObject } from '../types';

export function createSceneBuilder() {
  const root = new THREE.Group();
  const objects = new Map<string, RegisteredObject>();

  function addColorable(
    meta: ColorableObjectMeta,
    buildParts: (material: THREE.MeshStandardMaterial) => THREE.Object3D | THREE.Object3D[]
  ): THREE.Group {
    const isTranslucent = meta.opacity !== undefined && meta.opacity < 1;
    const material = new THREE.MeshStandardMaterial({
      color: new THREE.Color(meta.defaultClayColor),
      roughness: meta.roughness ?? 0.78,
      metalness: meta.metalness ?? 0.04,
      transparent: isTranslucent,
      opacity: meta.opacity ?? 1,
      depthWrite: !isTranslucent,
    });

    const group = new THREE.Group();
    group.name = meta.id;

    const built = buildParts(material);
    const list = Array.isArray(built) ? built : [built];
    for (const part of list) {
      part.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.castShadow = !isTranslucent;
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

/**
 * Solid extruded circular-arc wall standing vertically on Y=[yBase, yBase+height].
 * Angles are in radians in the XZ plane: x = r * cos(a), z = r * sin(a).
 */
export function arcWall(
  innerR: number,
  outerR: number,
  height: number,
  startAngle: number,
  endAngle: number,
  segments: number,
  material: THREE.Material,
  yBase = 0
): THREE.Mesh {
  const shape = new THREE.Shape();
  for (let i = 0; i <= segments; i++) {
    const a = startAngle + ((endAngle - startAngle) * i) / segments;
    const x = outerR * Math.cos(a);
    const y = -outerR * Math.sin(a);
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  for (let i = segments; i >= 0; i--) {
    const a = startAngle + ((endAngle - startAngle) * i) / segments;
    shape.lineTo(innerR * Math.cos(a), -innerR * Math.sin(a));
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments: segments,
  });
  const mesh = new THREE.Mesh(geo, material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = yBase;
  return mesh;
}

/**
 * Solid curved cylindrical-arc wall standing vertically on Y=[yBase, yBase+height]
 * with a true circular hole pierced cleanly through the curved wall thickness.
 * Uses radial spandrel quads around the circular opening + analytical cylindrical
 * normals so the curved wall stays silky smooth with zero diagonal chord artifacts.
 */
export function piercedArcWall(
  innerR: number,
  outerR: number,
  height: number,
  startAngle: number,
  endAngle: number,
  holeAngle: number,
  holeY: number,
  holeRadius: number,
  material: THREE.Material,
  yBase = 0,
  arcSegments = 32,
  holeSegments = 48
): THREE.Group {
  const group = new THREE.Group();
  const rMid = (innerR + outerR) / 2;
  const margin = 0.12;
  const halfBox = holeRadius + margin;
  const dA = halfBox / rMid;

  const aLeft = Math.max(startAngle, holeAngle - dA);
  const aRight = Math.min(endAngle, holeAngle + dA);
  const yBot = Math.max(yBase, holeY - halfBox);
  const yTop = Math.min(yBase + height, holeY + halfBox);

  // 1. Solid arcWall strips below, above, left, and right of the tight porthole box
  if (yBot > yBase + 0.005) {
    group.add(arcWall(innerR, outerR, yBot - yBase, startAngle, endAngle, arcSegments, material, yBase));
  }
  if (yBase + height > yTop + 0.005) {
    group.add(arcWall(innerR, outerR, yBase + height - yTop, startAngle, endAngle, arcSegments, material, yTop));
  }
  if (aLeft > startAngle + 0.005) {
    group.add(arcWall(innerR, outerR, yTop - yBot, startAngle, aLeft, 12, material, yBot));
  }
  if (endAngle > aRight + 0.005) {
    group.add(arcWall(innerR, outerR, yTop - yBot, aRight, endAngle, 12, material, yBot));
  }

  // 2. Radial spandrel ring connecting the circular hole to the tight rectangular box
  const uHole = holeAngle * rMid;
  const uHalf = ((aRight - aLeft) * rMid) / 2;
  const vHalf = (yTop - yBot) / 2;
  const vCenter = (yTop + yBot) / 2;

  const positions: number[] = [];
  const normals: number[] = [];

  const mapPt = (u: number, v: number, r: number): [number, number, number] => {
    const a = u / rMid;
    return [r * Math.cos(a), v, r * Math.sin(a)];
  };

  const pushTriWithNormals = (
    p0: [number, number, number],
    n0: [number, number, number],
    p1: [number, number, number],
    n1: [number, number, number],
    p2: [number, number, number],
    n2: [number, number, number]
  ) => {
    positions.push(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p2[0], p2[1], p2[2]);
    normals.push(n0[0], n0[1], n0[2], n1[0], n1[1], n1[2], n2[0], n2[1], n2[2]);
  };

  const cylNormal = (u: number, sign: 1 | -1): [number, number, number] => {
    const a = u / rMid;
    return [sign * Math.cos(a), 0, sign * Math.sin(a)];
  };

  const ringInner: [number, number][] = [];
  const ringOuter: [number, number][] = [];
  for (let i = 0; i < holeSegments; i++) {
    const theta = (i / holeSegments) * Math.PI * 2;
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    ringInner.push([uHole + holeRadius * c, holeY + holeRadius * s]);
    // Ray-box intersection from center to the rectangular spandrel perimeter
    const tx = Math.abs(c) > 1e-6 ? uHalf / Math.abs(c) : 1e9;
    const ty = Math.abs(s) > 1e-6 ? vHalf / Math.abs(s) : 1e9;
    const t = Math.min(tx, ty);
    ringOuter.push([uHole + t * c, vCenter + t * s]);
  }

  for (let i = 0; i < holeSegments; i++) {
    const j = (i + 1) % holeSegments;
    const [ui0, vi0] = ringInner[i];
    const [ui1, vi1] = ringInner[j];
    const [uo0, vo0] = ringOuter[i];
    const [uo1, vo1] = ringOuter[j];

    // Inner curved face (normals pointing inward toward room center)
    const iA = mapPt(ui0, vi0, innerR);
    const iB = mapPt(uo0, vo0, innerR);
    const iC = mapPt(uo1, vo1, innerR);
    const iD = mapPt(ui1, vi1, innerR);
    const niA = cylNormal(ui0, -1);
    const niB = cylNormal(uo0, -1);
    const niC = cylNormal(uo1, -1);
    const niD = cylNormal(ui1, -1);
    pushTriWithNormals(iA, niA, iB, niB, iC, niC);
    pushTriWithNormals(iA, niA, iC, niC, iD, niD);

    // Outer curved face (normals pointing outward away from room center)
    const oA = mapPt(ui0, vi0, outerR);
    const oB = mapPt(uo0, vo0, outerR);
    const oC = mapPt(uo1, vo1, outerR);
    const oD = mapPt(ui1, vi1, outerR);
    const noA = cylNormal(ui0, 1);
    const noB = cylNormal(uo0, 1);
    const noC = cylNormal(uo1, 1);
    const noD = cylNormal(ui1, 1);
    pushTriWithNormals(oA, noA, oC, noC, oB, noB);
    pushTriWithNormals(oA, noA, oD, noD, oC, noC);

    // Smooth circular tunnel reveal through the wall thickness (normals pointing into hole center)
    const t0 = (i / holeSegments) * Math.PI * 2;
    const t1 = (j / holeSegments) * Math.PI * 2;
    const tunnelNorm = (th: number, u: number): [number, number, number] => {
      const a = u / rMid;
      // Tangent along +u is (-sin a, 0, cos a), along +v is (0, 1, 0)
      // Inward radial into circular hole is -cos(th)*T_u - sin(th)*T_v
      const nx = Math.cos(th) * Math.sin(a);
      const ny = -Math.sin(th);
      const nz = -Math.cos(th) * Math.cos(a);
      return [nx, ny, nz];
    };
    const nt0 = tunnelNorm(t0, ui0);
    const nt1 = tunnelNorm(t1, ui1);
    pushTriWithNormals(iA, nt0, iD, nt1, oD, nt1);
    pushTriWithNormals(iA, nt0, oD, nt1, oA, nt0);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  group.add(new THREE.Mesh(geo, material));

  return group;
}

export type PortholeStyle = 'clean' | 'cross' | 'barrel' | 'rose';

/**
 * Zero-clipping circular porthole frame that conforms to a cylindrical wall
 * (innerR..outerR) around a circular cutout at (holeAngle, holeY, holeRadius).
 */
export function curvedPortholeFrame(
  innerR: number,
  outerR: number,
  holeAngle: number,
  holeY: number,
  holeRadius: number,
  style: PortholeStyle,
  material: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const rMid = (innerR + outerR) / 2;
  const uHole = holeAngle * rMid;

  const cylPt = (u: number, v: number, r: number): THREE.Vector3 => {
    const a = u / rMid;
    return new THREE.Vector3(r * Math.cos(a), v, r * Math.sin(a));
  };

  if (style === 'barrel') {
    // Deep cylindrical brass barrel sleeve protruding clear of the curved wall (zero clipping)
    const dirX = Math.cos(holeAngle);
    const dirZ = Math.sin(holeAngle);
    // At z = ±holeRadius, inner curved wall sits at r_proj = sqrt(innerR^2 - holeRadius^2) ≈ 2.396
    // Place flat front flange at r = 2.34 so the entire flange sits cleanly proud of the wall
    const frontR = Math.sqrt(innerR * innerR - holeRadius * holeRadius) - 0.055;
    const backR = outerR + 0.03;
    const barrelLen = backR - frontR;
    const midR = (frontR + backR) / 2;

    // Hollow cylindrical brass sleeve (outer & inner rings built via LatheGeometry)
    const rOut = holeRadius + 0.04;
    const rIn = holeRadius - 0.045;
    const halfL = barrelLen / 2;
    const profile = [
      new THREE.Vector2(rIn, -halfL),
      new THREE.Vector2(rOut + 0.07, -halfL),
      new THREE.Vector2(rOut + 0.07, -halfL + 0.065),
      new THREE.Vector2(rOut, -halfL + 0.065),
      new THREE.Vector2(rOut, halfL),
      new THREE.Vector2(rIn, halfL),
      new THREE.Vector2(rIn, -halfL),
    ];
    const latheGeo = new THREE.LatheGeometry(profile, 40);
    const sleeve = new THREE.Mesh(latheGeo, material);
    // Lathe axis is +Y; rotate so -Y points inward toward room center (front flange)
    sleeve.position.set(dirX * midR, holeY, dirZ * midR);
    sleeve.rotation.set(0, 0, Math.PI / 2);
    if (Math.abs(holeAngle - Math.PI) > 1e-4) {
      sleeve.rotation.y = Math.PI - holeAngle;
    }
    g.add(sleeve);

    // 8 brass rivets around the flat front flange
    const flangeR = frontR - 0.005;
    const rivetRing = holeRadius + 0.045;
    for (let i = 0; i < 8; i++) {
      const th = (i / 8) * Math.PI * 2;
      const rz = rivetRing * Math.cos(th);
      const ry = holeY + rivetRing * Math.sin(th);
      g.add(sphere(0.022, material, [dirX * flangeR, ry, rz]));
    }
    return g;
  }

  // Wall-hugging curved inner & outer rim tubes + smooth curved tunnel liner
  const makeCurvedRing = (rCyl: number, ringRad: number, tubeRad: number) => {
    const pts: THREE.Vector3[] = [];
    const segs = 48;
    for (let i = 0; i < segs; i++) {
      const th = (i / segs) * Math.PI * 2;
      pts.push(cylPt(uHole + ringRad * Math.cos(th), holeY + ringRad * Math.sin(th), rCyl));
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    return new THREE.Mesh(new THREE.TubeGeometry(curve, 64, tubeRad, 12, true), material);
  };

  g.add(makeCurvedRing(innerR - 0.015, holeRadius + 0.01, 0.058));
  g.add(makeCurvedRing(outerR + 0.015, holeRadius + 0.01, 0.052));

  // Thin curved tunnel liner connecting inner and outer moldings cleanly
  const linerSegs = 48;
  const linerPos: number[] = [];
  const linerNorm: number[] = [];
  const linerR = holeRadius - 0.012;
  for (let i = 0; i < linerSegs; i++) {
    const j = (i + 1) % linerSegs;
    const t0 = (i / linerSegs) * Math.PI * 2;
    const t1 = (j / linerSegs) * Math.PI * 2;
    const u0 = uHole + linerR * Math.cos(t0);
    const v0 = holeY + linerR * Math.sin(t0);
    const u1 = uHole + linerR * Math.cos(t1);
    const v1 = holeY + linerR * Math.sin(t1);
    const a0 = cylPt(u0, v0, innerR - 0.01);
    const b0 = cylPt(u0, v0, outerR + 0.01);
    const a1 = cylPt(u1, v1, innerR - 0.01);
    const b1 = cylPt(u1, v1, outerR + 0.01);
    const n0: [number, number, number] = [Math.cos(t0) * Math.sin(u0 / rMid), -Math.sin(t0), -Math.cos(t0) * Math.cos(u0 / rMid)];
    const n1: [number, number, number] = [Math.cos(t1) * Math.sin(u1 / rMid), -Math.sin(t1), -Math.cos(t1) * Math.cos(u1 / rMid)];
    linerPos.push(
      a0.x, a0.y, a0.z, a1.x, a1.y, a1.z, b1.x, b1.y, b1.z,
      a0.x, a0.y, a0.z, b1.x, b1.y, b1.z, b0.x, b0.y, b0.z
    );
    linerNorm.push(
      ...n0, ...n1, ...n1,
      ...n0, ...n1, ...n0
    );
  }
  const linerGeo = new THREE.BufferGeometry();
  linerGeo.setAttribute('position', new THREE.Float32BufferAttribute(linerPos, 3));
  linerGeo.setAttribute('normal', new THREE.Float32BufferAttribute(linerNorm, 3));
  g.add(new THREE.Mesh(linerGeo, material));

  // Subtle brass rivets on the inner curved rim for clean/cross styles
  if (style === 'clean' || style === 'cross') {
    for (let i = 0; i < 8; i++) {
      const th = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const p = cylPt(
        uHole + (holeRadius + 0.01) * Math.cos(th),
        holeY + (holeRadius + 0.01) * Math.sin(th),
        innerR - 0.068
      );
      g.add(sphere(0.02, material, [p.x, p.y, p.z]));
    }
  }

  const addCurvedBar = (u0: number, v0: number, u1: number, v1: number, rad: number) => {
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 12; k++) {
      const t = k / 12;
      pts.push(cylPt(u0 + (u1 - u0) * t, v0 + (v1 - v0) * t, rMid));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, rad, 8, false), material));
  };

  if (style === 'cross') {
    addCurvedBar(uHole - holeRadius, holeY, uHole + holeRadius, holeY, 0.026);
    addCurvedBar(uHole, holeY - holeRadius, uHole, holeY + holeRadius, 0.026);
  } else if (style === 'rose') {
    // 8 celestial radial spokes + inner brass hub ring
    const hubR = holeRadius * 0.34;
    g.add(makeCurvedRing(rMid, hubR, 0.028));
    for (let i = 0; i < 8; i++) {
      const th = (i / 8) * Math.PI * 2;
      addCurvedBar(
        uHole + hubR * Math.cos(th),
        holeY + hubR * Math.sin(th),
        uHole + holeRadius * Math.cos(th),
        holeY + holeRadius * Math.sin(th),
        0.02
      );
    }
  }

  return g;
}

/** Curved translucent circular glass disk conforming to rMid inside a circular porthole */
export function curvedPortholeGlass(
  rMid: number,
  holeAngle: number,
  holeY: number,
  holeRadius: number,
  material: THREE.Material,
  segments = 32
): THREE.Mesh {
  const uHole = holeAngle * rMid;
  const positions: number[] = [];
  const normals: number[] = [];

  const mapP = (u: number, v: number): [number, number, number] => {
    const a = u / rMid;
    return [rMid * Math.cos(a), v, rMid * Math.sin(a)];
  };
  const normP = (u: number): [number, number, number] => {
    const a = u / rMid;
    return [-Math.cos(a), 0, -Math.sin(a)];
  };

  const cP = mapP(uHole, holeY);
  const cN = normP(uHole);
  for (let i = 0; i < segments; i++) {
    const t0 = (i / segments) * Math.PI * 2;
    const t1 = ((i + 1) / segments) * Math.PI * 2;
    const u0 = uHole + holeRadius * Math.cos(t0);
    const v0 = holeY + holeRadius * Math.sin(t0);
    const u1 = uHole + holeRadius * Math.cos(t1);
    const v1 = holeY + holeRadius * Math.sin(t1);
    const p0 = mapP(u0, v0);
    const p1 = mapP(u1, v1);
    const n0 = normP(u0);
    const n1 = normP(u1);
    positions.push(...cP, ...p0, ...p1);
    normals.push(...cN, ...n0, ...n1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  return new THREE.Mesh(geo, material);
}
