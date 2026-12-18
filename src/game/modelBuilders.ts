import * as THREE from 'three';
import { PlatformDef, HazardDef } from '../types';
import {
  getPlatformTexture,
  getPlatformBumpTexture,
  getPlatformRoughnessTexture,
  getPlatformMaterialProfile,
} from './environment';

// Shared cached unit geometries to keep level builds fast and lightweight
const unitBoxGeom = new THREE.BoxGeometry(1, 1, 1);
const unitCylGeom = new THREE.CylinderGeometry(0.5, 0.5, 1, 16);
const unitSphereGeom = new THREE.SphereGeometry(0.5, 16, 14);

let cachedHelixGeom: THREE.TubeGeometry | null = null;
function getHelixSpringGeometry(): THREE.TubeGeometry {
  if (cachedHelixGeom) return cachedHelixGeom;
  const pts: THREE.Vector3[] = [];
  const turns = 3.5;
  const steps = 36;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(angle) * 0.22, t * 1.0, Math.sin(angle) * 0.22));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  cachedHelixGeom = new THREE.TubeGeometry(curve, 32, 0.055, 8, false);
  return cachedHelixGeom;
}

let cachedChevronGeom: THREE.ExtrudeGeometry | null = null;
function getChevronGeometry(): THREE.ExtrudeGeometry {
  if (cachedChevronGeom) return cachedChevronGeom;
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.55);
  shape.lineTo(0.65, -0.15);
  shape.lineTo(0.4, -0.15);
  shape.lineTo(0, 0.28);
  shape.lineTo(-0.4, -0.15);
  shape.lineTo(-0.65, -0.15);
  shape.closePath();

  cachedChevronGeom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  cachedChevronGeom.rotateX(-Math.PI / 2);
  return cachedChevronGeom;
}

let cachedSawBladeGeom: THREE.ExtrudeGeometry | null = null;
function getSawBladeGeometry(): THREE.ExtrudeGeometry {
  if (cachedSawBladeGeom) return cachedSawBladeGeom;
  const shape = new THREE.Shape();
  const teeth = 16;
  const outerR = 1.28;
  const innerR = 0.96;
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = ((i + 0.35) / teeth) * Math.PI * 2;
    const a2 = ((i + 0.72) / teeth) * Math.PI * 2;
    const x0 = Math.cos(a0) * innerR;
    const y0 = Math.sin(a0) * innerR;
    if (i === 0) shape.moveTo(x0, y0);
    else shape.lineTo(x0, y0);
    shape.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    shape.lineTo(Math.cos(a2) * innerR, Math.sin(a2) * innerR);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, 0.28, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  cachedSawBladeGeom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  cachedSawBladeGeom.rotateX(Math.PI / 2);
  cachedSawBladeGeom.translate(0, -0.05, 0);
  return cachedSawBladeGeom;
}

let cachedSpinnerBladeGeom: THREE.ExtrudeGeometry | null = null;
function getSpinnerBladeGeometry(): THREE.ExtrudeGeometry {
  if (cachedSpinnerBladeGeom) return cachedSpinnerBladeGeom;
  const shape = new THREE.Shape();
  shape.moveTo(-0.5, 0.14);
  shape.lineTo(-0.22, 0.22);
  shape.lineTo(0.22, 0.22);
  shape.lineTo(0.5, 0.14);
  shape.lineTo(0.5, -0.14);
  shape.lineTo(0.22, -0.22);
  shape.lineTo(-0.22, -0.22);
  shape.lineTo(-0.5, -0.14);
  shape.closePath();

  cachedSpinnerBladeGeom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  cachedSpinnerBladeGeom.rotateX(Math.PI / 2);
  cachedSpinnerBladeGeom.translate(0, 0.11, 0);
  return cachedSpinnerBladeGeom;
}

function addPerimeterFrame(
  group: THREE.Group,
  sx: number,
  sy: number,
  sz: number,
  trimMat: THREE.Material,
  accentMat: THREE.Material,
  castShadow: boolean
) {
  const railH = Math.min(0.14, sy * 0.34);
  const railT = Math.min(0.16, Math.min(sx, sz) * 0.12);
  const topY = sy / 2 - railH / 2 + 0.008;

  // Front & Back trim rails
  const fbGeom = new THREE.BoxGeometry(sx + 0.04, railH, railT);
  const frontRail = new THREE.Mesh(fbGeom, trimMat);
  frontRail.position.set(0, topY, sz / 2 - railT / 2 + 0.015);
  frontRail.castShadow = castShadow;
  frontRail.receiveShadow = true;

  const backRail = new THREE.Mesh(fbGeom, trimMat);
  backRail.position.set(0, topY, -sz / 2 + railT / 2 - 0.015);
  backRail.castShadow = castShadow;
  backRail.receiveShadow = true;

  // Left & Right trim rails
  const lrGeom = new THREE.BoxGeometry(railT, railH, sz + 0.04);
  const leftRail = new THREE.Mesh(lrGeom, trimMat);
  leftRail.position.set(-sx / 2 + railT / 2 - 0.015, topY, 0);
  leftRail.castShadow = castShadow;
  leftRail.receiveShadow = true;

  const rightRail = new THREE.Mesh(lrGeom, trimMat);
  rightRail.position.set(sx / 2 - railT / 2 + 0.015, topY, 0);
  rightRail.castShadow = castShadow;
  rightRail.receiveShadow = true;

  group.add(frontRail, backRail, leftRail, rightRail);

  // Corner bracket caps with rivet studs
  if (sx >= 1.4 && sz >= 1.4) {
    const capSize = Math.min(0.28, Math.min(sx, sz) * 0.16);
    const capH = Math.min(sy + 0.02, railH * 1.45);
    const capGeom = new THREE.BoxGeometry(capSize, capH, capSize);
    const studGeom = new THREE.CylinderGeometry(capSize * 0.22, capSize * 0.22, 0.035, 8);

    const offsets: [number, number][] = [
      [-sx / 2 + capSize * 0.42, -sz / 2 + capSize * 0.42],
      [sx / 2 - capSize * 0.42, -sz / 2 + capSize * 0.42],
      [-sx / 2 + capSize * 0.42, sz / 2 - capSize * 0.42],
      [sx / 2 - capSize * 0.42, sz / 2 - capSize * 0.42],
    ];

    for (const [cx, cz] of offsets) {
      const cap = new THREE.Mesh(capGeom, trimMat);
      cap.position.set(cx, sy / 2 - capH / 2 + 0.012, cz);
      cap.castShadow = castShadow;
      cap.receiveShadow = true;
      group.add(cap);

      const stud = new THREE.Mesh(studGeom, accentMat);
      stud.position.set(cx, sy / 2 + 0.02, cz);
      group.add(stud);
    }
  }

  // Underside stepped structural plinth / support chassis
  if (sy >= 0.35 && sx >= 1.2 && sz >= 1.2) {
    const plinthH = Math.min(0.22, sy * 0.32);
    const plinth = new THREE.Mesh(unitBoxGeom, trimMat);
    plinth.scale.set(sx * 0.84, plinthH, sz * 0.84);
    plinth.position.set(0, -sy / 2 - plinthH * 0.35, 0);
    plinth.castShadow = castShadow;
    plinth.receiveShadow = true;
    group.add(plinth);
  }
}

export function createPlatformGroup(plat: PlatformDef): THREE.Group {
  const group = new THREE.Group();
  group.position.set(...plat.position);
  if (plat.rotation) {
    group.rotation.set(...plat.rotation);
  }

  const [sx, sy, sz] = plat.size;
  const texType = plat.textureType || 'wood';
  const profile = getPlatformMaterialProfile(texType, plat.type);

  const albedoTex = getPlatformTexture(texType);
  const bumpTex = getPlatformBumpTexture(texType);
  const roughTex = getPlatformRoughnessTexture(texType);

  const isHologram = plat.type === 'disappearing';
  const isGravityLift = plat.type === 'gravityLift';
  const isRotatingCyl = plat.type === 'rotatingCylinder';

  const fadeMaterials: THREE.Material[] = [];

  const mainMat = new THREE.MeshPhysicalMaterial({
    map: albedoTex,
    bumpMap: bumpTex,
    bumpScale: profile.bumpScale,
    roughnessMap: roughTex,
    roughness: profile.roughness,
    metalness: profile.metalness,
    clearcoat: profile.clearcoat,
    clearcoatRoughness: profile.clearcoatRoughness,
    emissive: profile.emissive ? new THREE.Color(profile.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: profile.emissiveIntensity || 0,
    transparent: isHologram || isGravityLift || !!plat.hidden,
    opacity: isHologram ? 0.92 : isGravityLift ? 0.65 : 1.0,
  });

  if (isHologram) {
    fadeMaterials.push(mainMat);
  }

  const trimMat = new THREE.MeshStandardMaterial({
    color: profile.trimColor,
    metalness: profile.trimMetalness,
    roughness: profile.trimRoughness,
    transparent: isHologram,
    opacity: isHologram ? 0.92 : 1.0,
  });
  if (isHologram) fadeMaterials.push(trimMat);

  const accentMat = new THREE.MeshStandardMaterial({
    color: profile.accentColor,
    metalness: 0.75,
    roughness: 0.22,
    emissive: profile.accentColor,
    emissiveIntensity: 0.35,
    transparent: isHologram,
    opacity: isHologram ? 0.92 : 1.0,
  });
  if (isHologram) fadeMaterials.push(accentMat);

  if (plat.type === 'bounce') {
    // Detailed Mechanical Spring Trampoline Pad
    const steelMat = new THREE.MeshStandardMaterial({
      color: '#475569',
      metalness: 0.9,
      roughness: 0.22,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      metalness: 0.95,
      roughness: 0.12,
    });

    // Heavy armored base plate
    const baseH = Math.max(0.18, sy * 0.42);
    const baseMesh = new THREE.Mesh(new THREE.BoxGeometry(sx, baseH, sz), steelMat);
    baseMesh.position.y = -sy / 2 + baseH / 2;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    group.add(baseMesh);

    // 4 visible chrome coil springs supporting top pad
    const springH = Math.max(0.18, sy - baseH - 0.12);
    const springGeom = getHelixSpringGeometry();
    const sOffX = sx * 0.32;
    const sOffZ = sz * 0.32;
    const springCorners: [number, number][] = [
      [-sOffX, -sOffZ],
      [sOffX, -sOffZ],
      [-sOffX, sOffZ],
      [sOffX, sOffZ],
    ];
    for (const [cx, cz] of springCorners) {
      const spring = new THREE.Mesh(springGeom, chromeMat);
      spring.scale.set(0.95, springH, 0.95);
      spring.position.set(cx, -sy / 2 + baseH, cz);
      spring.castShadow = true;
      group.add(spring);
    }

    // Center hydraulic damper piston
    const piston = new THREE.Mesh(unitCylGeom, accentMat);
    piston.scale.set(sx * 0.28, springH * 0.95, sx * 0.28);
    piston.position.y = -sy / 2 + baseH + springH * 0.48;
    group.add(piston);

    // Cushioned Red & Gold Launch Deck at top (flush with sy/2)
    const capGroup = new THREE.Group();
    capGroup.name = 'BounceCap';
    const capH = Math.max(0.16, sy * 0.36);
    const capMesh = new THREE.Mesh(new THREE.BoxGeometry(sx * 0.96, capH, sz * 0.96), mainMat);
    capMesh.position.y = sy / 2 - capH / 2;
    capMesh.castShadow = true;
    capMesh.receiveShadow = true;
    capGroup.add(capMesh);

    // Yellow metallic collar bumper around top edge
    const collarMesh = new THREE.Mesh(
      new THREE.TorusGeometry(Math.min(sx, sz) * 0.38, 0.055, 10, 28),
      accentMat
    );
    collarMesh.rotation.x = Math.PI / 2;
    collarMesh.position.y = sy / 2 + 0.015;
    capGroup.add(collarMesh);
    group.add(capGroup);
  } else if (!isRotatingCyl) {
    // Architectural core slab
    const coreMesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mainMat);
    coreMesh.castShadow = !isGravityLift;
    coreMesh.receiveShadow = !isGravityLift;
    group.add(coreMesh);

    // Add perimeter frame, corner caps & underside structural plinth
    addPerimeterFrame(group, sx, sy, sz, trimMat, accentMat, !isGravityLift);
  }

  // Disappearing platform: holo-frame cage (only visible when phased out)
  if (isHologram) {
    const holoCageGeom = new THREE.EdgesGeometry(new THREE.BoxGeometry(sx + 0.03, sy + 0.03, sz + 0.03));
    const holoCageMat = new THREE.LineBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.45,
    });
    const holoCage = new THREE.LineSegments(holoCageGeom, holoCageMat);
    holoCage.name = 'HoloOutline';
    group.add(holoCage);
  }

  // Type-specific high-detail 3D assemblies
  if (plat.type === 'moving') {
    // Side thruster pods & stabilization rails
    const podMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.88, roughness: 0.25 });
    const glowMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 1.2,
    });
    [-1, 1].forEach((side) => {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.42, 12), podMat);
      pod.position.set(side * (sx / 2 + 0.08), -0.05, 0);
      pod.castShadow = true;
      const nozzleGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.06, 0.14, 12), glowMat);
      nozzleGlow.position.set(side * (sx / 2 + 0.08), -0.32, 0);
      group.add(pod, nozzleGlow);
    });
  } else if (plat.type === 'crumbling') {
    // Glowing warning fissure strips & fractured edge stones
    const crackMat = new THREE.MeshStandardMaterial({
      color: '#f97316',
      emissive: '#ea580c',
      emissiveIntensity: 0.9,
      roughness: 0.3,
    });
    const crack1 = new THREE.Mesh(new THREE.BoxGeometry(sx * 0.72, 0.02, 0.07), crackMat);
    crack1.position.set(0, sy / 2 + 0.008, 0.1);
    crack1.rotation.y = 0.35;
    const crack2 = new THREE.Mesh(new THREE.BoxGeometry(sx * 0.52, 0.02, 0.06), crackMat);
    crack2.position.set(-sx * 0.1, sy / 2 + 0.008, -0.15);
    crack2.rotation.y = -0.6;
    group.add(crack1, crack2);
  } else if (plat.type === 'speedBoost') {
    // Raised glowing speed boost chevrons
    const chevGeom = getChevronGeometry();
    const chevMat = new THREE.MeshStandardMaterial({
      color: '#22d3ee',
      emissive: '#06b6d4',
      emissiveIntensity: 1.1,
      metalness: 0.6,
      roughness: 0.2,
    });
    const count = sz >= 4 ? 3 : 2;
    for (let i = 0; i < count; i++) {
      const zOff = (i - (count - 1) / 2) * (sz * 0.3);
      const chev = new THREE.Mesh(chevGeom, chevMat);
      chev.scale.set(Math.min(1.15, sx * 0.32), 0.7, 0.95);
      chev.position.set(0, sy / 2 + 0.01, zOff);
      group.add(chev);
    }
  } else if (plat.type === 'conveyor') {
    // Side industrial guard rails + rotating end rollers + tread ribs
    const rollerMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.9, roughness: 0.2 });
    const railGeom = new THREE.BoxGeometry(0.14, 0.18, sz + 0.1);
    const leftGuard = new THREE.Mesh(railGeom, trimMat);
    leftGuard.position.set(-sx / 2 + 0.06, sy / 2 + 0.08, 0);
    const rightGuard = new THREE.Mesh(railGeom, trimMat);
    rightGuard.position.set(sx / 2 - 0.06, sy / 2 + 0.08, 0);
    group.add(leftGuard, rightGuard);

    const rollerGeom = new THREE.CylinderGeometry(0.16, 0.16, sx * 0.92, 14);
    rollerGeom.rotateZ(Math.PI / 2);
    [-sz / 2, sz / 2].forEach((zEnd, idx) => {
      const roller = new THREE.Mesh(rollerGeom, rollerMat);
      roller.position.set(0, sy / 2 - 0.08, zEnd);
      roller.name = idx === 0 ? 'ConveyorRollerA' : 'ConveyorRollerB';
      group.add(roller);
    });
  } else if (plat.type === 'teleport') {
    // Ornate Portal Dais + Twin Arch Pillars + Concentric Glowing Rings
    const portalMat = new THREE.MeshStandardMaterial({
      color: '#818cf8',
      emissive: '#6366f1',
      emissiveIntensity: 1.25,
      metalness: 0.8,
      roughness: 0.15,
    });
    const ringMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0ea5e9',
      emissiveIntensity: 1.1,
      metalness: 0.85,
      roughness: 0.15,
    });

    const portalRingGeom = new THREE.TorusGeometry(Math.min(sx, sz) * 0.38, 0.085, 12, 32);
    portalRingGeom.rotateX(Math.PI / 2);
    const portalRing = new THREE.Mesh(portalRingGeom, portalMat);
    portalRing.position.y = sy / 2 + 0.1;
    portalRing.name = 'PortalRing';
    group.add(portalRing);

    const innerRingGeom = new THREE.TorusGeometry(Math.min(sx, sz) * 0.24, 0.05, 10, 24);
    innerRingGeom.rotateX(Math.PI / 2);
    const innerRing = new THREE.Mesh(innerRingGeom, ringMat);
    innerRing.position.y = sy / 2 + 0.14;
    group.add(innerRing);

    // Twin mini rune pylons
    [-sx * 0.4, sx * 0.4].forEach((px) => {
      const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.9, 8), trimMat);
      pylon.position.set(px, sy / 2 + 0.45, 0);
      pylon.castShadow = true;
      const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), ringMat);
      cap.position.set(px, sy / 2 + 0.98, 0);
      group.add(pylon, cap);
    });
  } else if (plat.type === 'gravityLift') {
    // Turbine fan grille + multi-layer glowing levitation beam
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.35, 0.15, 12), trimMat);
    hub.position.y = sy / 2 + 0.05;
    group.add(hub);

    const bladeGroup = new THREE.Group();
    bladeGroup.name = 'LiftFan';
    bladeGroup.position.y = sy / 2 + 0.08;
    const bladeGeom = new THREE.BoxGeometry(sx * 0.72, 0.04, 0.2);
    for (let i = 0; i < 3; i++) {
      const b = new THREE.Mesh(bladeGeom, accentMat);
      b.rotation.y = (i * Math.PI) / 3;
      bladeGroup.add(b);
    }
    group.add(bladeGroup);

    const beamGeom = new THREE.CylinderGeometry(sx * 0.42, sx * 0.42, 12, 24, 1, true);
    const beamMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 0.75,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const beamMesh = new THREE.Mesh(beamGeom, beamMat);
    beamMesh.position.y = 6;
    beamMesh.name = 'GravityBeam';
    group.add(beamMesh);
  } else if (plat.type === 'superGlide') {
    const glideRingGeom = new THREE.TorusGeometry(sx * 0.46, 0.12, 12, 32);
    const glideRingMat = new THREE.MeshStandardMaterial({
      color: '#22d3ee',
      emissive: '#06b6d4',
      emissiveIntensity: 0.9,
      metalness: 0.85,
      roughness: 0.18,
    });
    const glideRing = new THREE.Mesh(glideRingGeom, glideRingMat);
    glideRing.rotation.x = Math.PI / 2;
    glideRing.position.y = sy / 2 + 0.16;
    glideRing.name = 'GlideRing';
    group.add(glideRing);

    const auraGeom = new THREE.CylinderGeometry(sx * 0.42, sx * 0.42, 14, 24, 1, true);
    const auraMat = new THREE.MeshStandardMaterial({
      color: '#06b6d4',
      emissive: '#0891b2',
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const auraMesh = new THREE.Mesh(auraGeom, auraMat);
    auraMesh.position.y = 7;
    auraMesh.name = 'GlideAura';
    group.add(auraMesh);
  } else if (plat.type === 'magneticRail') {
    const railMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 0.95,
      metalness: 0.85,
      roughness: 0.15,
    });
    const railGeom = new THREE.BoxGeometry(0.22, 0.16, sz);
    [-sx * 0.36, sx * 0.36].forEach((rx) => {
      const r = new THREE.Mesh(railGeom, railMat);
      r.position.set(rx, sy / 2 + 0.08, 0);
      group.add(r);
    });
    // Cross induction coils
    const coilCount = Math.max(2, Math.floor(sz / 2));
    const coilGeom = new THREE.BoxGeometry(sx * 0.72, 0.06, 0.18);
    for (let i = 0; i < coilCount; i++) {
      const cz = ((i + 0.5) / coilCount - 0.5) * sz * 0.85;
      const coil = new THREE.Mesh(coilGeom, trimMat);
      coil.position.set(0, sy / 2 + 0.03, cz);
      group.add(coil);
    }
  } else if (plat.type === 'timedGate' || plat.type === 'switch') {
    const isSwitch = plat.type === 'switch';
    const collarMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.9, roughness: 0.2 });
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(sx * 0.38, sx * 0.42, 0.1, 20), collarMat);
    collar.position.y = sy / 2 + 0.05;
    const plateMat = new THREE.MeshStandardMaterial({
      color: isSwitch ? '#22c55e' : '#f59e0b',
      emissive: isSwitch ? '#16a34a' : '#d97706',
      emissiveIntensity: 0.65,
      metalness: 0.5,
      roughness: 0.22,
    });
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(sx * 0.28, sx * 0.3, 0.12, 18), plateMat);
    plate.position.y = sy / 2 + 0.1;
    plate.name = 'GatePad';
    group.add(collar, plate);
  } else if (plat.type === 'antiGravZone') {
    // Solid glowing orbital rings + translucent column (replacing wireframe)
    const fieldGroup = new THREE.Group();
    fieldGroup.name = 'AntiGravField';
    fieldGroup.position.y = 7;

    const colGeom = new THREE.CylinderGeometry(sx * 0.46, sx * 0.46, 14, 24, 1, true);
    const colMat = new THREE.MeshStandardMaterial({
      color: '#c084fc',
      emissive: '#9333ea',
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    fieldGroup.add(new THREE.Mesh(colGeom, colMat));

    const ringMat = new THREE.MeshStandardMaterial({
      color: '#d8b4fe',
      emissive: '#a855f7',
      emissiveIntensity: 1.0,
      metalness: 0.7,
      roughness: 0.2,
    });
    [-4.5, 0, 4.5].forEach((ry) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(sx * 0.46, 0.06, 10, 28), ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = ry;
      fieldGroup.add(ring);
    });
    group.add(fieldGroup);
  } else if (plat.type === 'jumpBoosterRing') {
    const ringMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 0.9,
      metalness: 0.85,
      roughness: 0.15,
    });
    const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(sx * 0.48, 0.18, 14, 32), ringMat);
    ringMesh.name = 'BoosterRing';
    ringMesh.castShadow = true;
    group.add(ringMesh);

    // 4 stabilizer fins on outer ring
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.35, 0.22), trimMat);
      fin.position.set(Math.cos(a) * sx * 0.56, Math.sin(a) * sx * 0.56, 0);
      fin.rotation.z = a + Math.PI / 2;
      group.add(fin);
    }

    const flareMat = new THREE.MeshPhysicalMaterial({
      color: '#c084fc',
      emissive: '#a855f7',
      emissiveIntensity: 0.95,
      roughness: 0.1,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.8,
    });
    const flare = new THREE.Mesh(new THREE.OctahedronGeometry(sx * 0.2, 1), flareMat);
    flare.name = 'BoosterFlare';
    group.add(flare);
  } else if (plat.type === 'rotatingCylinder') {
    const cylGroup = new THREE.Group();
    cylGroup.name = 'RollingCylinder';

    const cylGeom = new THREE.CylinderGeometry(sx * 0.5, sx * 0.5, sz, 24);
    cylGeom.rotateX(Math.PI / 2);
    const cylMesh = new THREE.Mesh(cylGeom, mainMat);
    cylMesh.castShadow = true;
    cylMesh.receiveShadow = true;
    cylGroup.add(cylMesh);

    // Raised metallic traction ribs so rotation is clearly legible
    const ribMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.9, roughness: 0.2 });
    const ribGeom = new THREE.BoxGeometry(0.14, 0.12, sz * 0.96);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rib = new THREE.Mesh(ribGeom, ribMat);
      rib.position.set(Math.cos(a) * sx * 0.5, Math.sin(a) * sx * 0.5, 0);
      rib.rotation.z = a + Math.PI / 2;
      cylGroup.add(rib);
    }

    // End hub caps
    [-sz / 2 - 0.04, sz / 2 + 0.04].forEach((cz) => {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(sx * 0.22, sx * 0.22, 0.12, 14), ribMat);
      cap.rotation.x = Math.PI / 2;
      cap.position.z = cz;
      cylGroup.add(cap);
    });

    group.add(cylGroup);
  } else if (plat.type === 'windTunnel') {
    // Intake shroud + smooth translucent wind rings (no wireframe)
    const shroud = new THREE.Mesh(new THREE.TorusGeometry(sx * 0.48, 0.12, 12, 28), trimMat);
    shroud.position.z = -sz * 0.42;
    group.add(shroud);

    const windGroup = new THREE.Group();
    windGroup.name = 'WindCone';
    const windMat = new THREE.MeshStandardMaterial({
      color: '#67e8f9',
      emissive: '#06b6d4',
      emissiveIntensity: 0.85,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const coneGeom = new THREE.ConeGeometry(sx * 0.46, sz * 0.9, 20, 1, true);
    coneGeom.rotateX(-Math.PI / 2);
    windGroup.add(new THREE.Mesh(coneGeom, windMat));
    group.add(windGroup);
  } else if (plat.type === 'rocketBooster') {
    const nozzleMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.92, roughness: 0.22 });
    const innerPlumeMat = new THREE.MeshBasicMaterial({ color: '#fef08a', transparent: true, opacity: 0.92 });
    const outerPlumeMat = new THREE.MeshBasicMaterial({ color: '#f97316', transparent: true, opacity: 0.55 });

    [-sx * 0.25, sx * 0.25].forEach((nx) => {
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.62, 0.48, 16), nozzleMat);
      nozzle.position.set(nx, sy / 2 + 0.24, 0);
      nozzle.castShadow = true;
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 8, 18), accentMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(nx, sy / 2 + 0.44, 0);

      const innerPlume = new THREE.Mesh(new THREE.ConeGeometry(0.34, 1.5, 12), innerPlumeMat);
      innerPlume.position.set(nx, sy / 2 + 1.05, 0);
      const outerPlume = new THREE.Mesh(new THREE.ConeGeometry(0.56, 2.2, 14), outerPlumeMat);
      outerPlume.position.set(nx, sy / 2 + 1.3, 0);

      group.add(nozzle, collar, innerPlume, outerPlume);
    });
  } else if (plat.type === 'phaseAccelerator') {
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: '#ec4899',
      emissive: '#db2777',
      emissiveIntensity: 0.95,
      metalness: 0.85,
      roughness: 0.15,
    });
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 0.95,
      metalness: 0.85,
      roughness: 0.15,
    });
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(sx * 0.52, 0.12, 12, 32), ring1Mat);
    r1.rotation.y = Math.PI / 4;
    const r2 = new THREE.Mesh(new THREE.TorusGeometry(sx * 0.38, 0.1, 12, 32), ring2Mat);
    group.add(r1, r2);
  } else if (plat.type === 'superFeatherPad') {
    const featherRingMat = new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      emissive: '#f59e0b',
      emissiveIntensity: 0.8,
      metalness: 0.9,
      roughness: 0.15,
    });
    const fRing = new THREE.Mesh(new THREE.TorusGeometry(Math.min(sx, sz) * 0.38, 0.1, 12, 28), featherRingMat);
    fRing.rotation.x = Math.PI / 2;
    fRing.position.y = sy / 2 + 0.12;
    group.add(fRing);

    // Sculpted wing emblems on sides
    const wingGeom = new THREE.ConeGeometry(0.18, 0.65, 5);
    [-1, 1].forEach((side) => {
      const wing = new THREE.Mesh(wingGeom, featherRingMat);
      wing.position.set(side * (sx * 0.44), sy / 2 + 0.32, 0);
      wing.rotation.z = -side * 0.65;
      group.add(wing);
    });
  } else if (plat.type === 'gravityInverter') {
    const orbMat = new THREE.MeshPhysicalMaterial({
      color: '#a855f7',
      emissive: '#7c3aed',
      emissiveIntensity: 0.7,
      metalness: 0.2,
      roughness: 0.08,
      clearcoat: 1.0,
    });
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(Math.min(sx, sz) * 0.28, 0), orbMat);
    orb.position.y = sy / 2 + 1.15;
    orb.name = 'InvertOrb';

    const gyroRing = new THREE.Mesh(new THREE.TorusGeometry(Math.min(sx, sz) * 0.38, 0.05, 10, 24), accentMat);
    gyroRing.position.y = sy / 2 + 1.15;
    gyroRing.rotation.x = Math.PI / 3;
    group.add(orb, gyroRing);
  } else if (plat.type === 'hyperCannon') {
    const barrelMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.92, roughness: 0.2 });
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 0.4, 16), barrelMat);
    turret.position.set(0, sy / 2 + 0.2, 0);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.85, 2.3, 18), barrelMat);
    barrel.rotation.x = Math.PI / 4;
    barrel.position.set(0, sy / 2 + 0.95, 0.32);
    barrel.castShadow = true;

    const muzzleMat = new THREE.MeshStandardMaterial({
      color: '#ef4444',
      emissive: '#dc2626',
      emissiveIntensity: 1.1,
      metalness: 0.7,
      roughness: 0.2,
    });
    const muzzleRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.09, 12, 24), muzzleMat);
    muzzleRing.rotation.x = Math.PI / 4;
    muzzleRing.position.set(0, sy / 2 + 1.65, 1.02);
    group.add(turret, barrel, muzzleRing);
  } else if (plat.type === 'lightningDashPad') {
    const chevGeom = getChevronGeometry();
    const chevMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 1.2,
      metalness: 0.7,
      roughness: 0.15,
    });
    [-sz * 0.24, sz * 0.24].forEach((cz) => {
      const arr = new THREE.Mesh(chevGeom, chevMat);
      arr.scale.set(Math.min(1.1, sx * 0.3), 0.75, 0.95);
      arr.position.set(0, sy / 2 + 0.015, cz);
      group.add(arr);
    });
  } else if (plat.type === 'blackHoleSling') {
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: '#030712',
      metalness: 0.1,
      roughness: 0.05,
      clearcoat: 1.0,
    });
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.75, 24, 24), coreMat);
    core.position.y = sy / 2 + 1.25;

    const haloMat = new THREE.MeshStandardMaterial({
      color: '#c084fc',
      emissive: '#9333ea',
      emissiveIntensity: 1.2,
      metalness: 0.6,
      roughness: 0.2,
    });
    const halo = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.1, 12, 36), haloMat);
    halo.rotation.x = Math.PI / 2.8;
    halo.position.y = sy / 2 + 1.25;
    group.add(core, halo);
  } else if (plat.type === 'chronoRewindPad') {
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: '#facc15',
      emissive: '#ca8a04',
      emissiveIntensity: 0.75,
      metalness: 0.3,
      roughness: 0.08,
      clearcoat: 1.0,
    });
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), crystalMat);
    crystal.position.y = sy / 2 + 1.15;
    const astroRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.05, 10, 28), accentMat);
    astroRing.rotation.x = Math.PI / 2.4;
    astroRing.position.y = sy / 2 + 1.15;
    group.add(crystal, astroRing);
  } else if (plat.type === 'energyShieldBumper') {
    const domeMat = new THREE.MeshPhysicalMaterial({
      color: '#06b6d4',
      emissive: '#0891b2',
      emissiveIntensity: 0.55,
      roughness: 0.06,
      metalness: 0.1,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.5,
    });
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(Math.min(sx, sz) * 0.48, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      domeMat
    );
    dome.position.y = sy / 2;
    const baseRing = new THREE.Mesh(new THREE.TorusGeometry(Math.min(sx, sz) * 0.48, 0.08, 10, 28), accentMat);
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = sy / 2 + 0.04;
    group.add(dome, baseRing);
  } else if (plat.type === 'magmaGeyser') {
    const ventMat = new THREE.MeshStandardMaterial({ color: '#450a0a', roughness: 0.88, metalness: 0.25 });
    const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.35, 0.65, 18), ventMat);
    vent.position.y = sy / 2 + 0.32;
    vent.castShadow = true;

    const innerFlameMat = new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.9 });
    const outerFlameMat = new THREE.MeshBasicMaterial({ color: '#ea580c', transparent: true, opacity: 0.6 });
    const innerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.5, 2.0, 12), innerFlameMat);
    innerFlame.position.y = sy / 2 + 1.35;
    const outerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.88, 2.5, 14), outerFlameMat);
    outerFlame.position.y = sy / 2 + 1.55;
    group.add(vent, innerFlame, outerFlame);
  }

  group.userData = {
    fadeMaterials,
    isHologram,
  };

  return group;
}

export function createHazardGroup(haz: HazardDef): THREE.Group {
  const hazGroup = new THREE.Group();
  hazGroup.position.set(...haz.position);

  const darkSteelMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.9, roughness: 0.24 });
  const brushedIronMat = new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.85, roughness: 0.28 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.85, roughness: 0.22 });
  const dangerRedMat = new THREE.MeshStandardMaterial({
    color: '#dc2626',
    metalness: 0.6,
    roughness: 0.25,
    emissive: '#991b1b',
    emissiveIntensity: 0.3,
  });

  if (haz.type === 'spinner') {
    // Riveted central motor housing + dome beacon
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 0.35, 18), darkSteelMat);
    plinth.position.y = -0.22;
    const hubMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 0.72, 16), dangerRedMat);
    hubMesh.castShadow = true;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12, 0, Math.PI * 2, 0, Math.PI / 2), brassMat);
    cap.position.y = 0.35;
    hazGroup.add(plinth, hubMesh, cap);

    // Tapered beveled double-blade bar
    const bladeMesh = new THREE.Mesh(getSpinnerBladeGeometry(), brassMat);
    bladeMesh.scale.set(haz.size[0], 1.1, 1.1);
    bladeMesh.castShadow = true;
    hazGroup.add(bladeMesh);

    // Red caution end-caps
    [-haz.size[0] * 0.45, haz.size[0] * 0.45].forEach((bx) => {
      const tip = new THREE.Mesh(new THREE.BoxGeometry(haz.size[0] * 0.12, 0.28, 0.32), dangerRedMat);
      tip.position.x = bx;
      hazGroup.add(tip);
    });
  } else if (haz.type === 'swing_hammer') {
    // Overhead pivot bracket
    const pivot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.6, 14), darkSteelMat);
    pivot.rotation.x = Math.PI / 2;
    hazGroup.add(pivot);

    // Linked heavy forged chain
    const linkGeom = new THREE.TorusGeometry(0.14, 0.04, 8, 14);
    for (let i = 0; i < 11; i++) {
      const link = new THREE.Mesh(linkGeom, brushedIronMat);
      link.position.y = -0.35 - i * 0.31;
      link.rotation.y = (i % 2) * (Math.PI / 2);
      link.castShadow = true;
      hazGroup.add(link);
    }

    // Forged steel anvil hammer head with brass bands & strike plates
    const headMesh = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.15, 1.15), darkSteelMat);
    headMesh.position.y = -3.85;
    headMesh.castShadow = true;
    hazGroup.add(headMesh);

    [-0.86, 0.86].forEach((hx) => {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.0, 1.0), dangerRedMat);
      plate.position.set(hx, -3.85, 0);
      hazGroup.add(plate);
    });

    const band = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.22, 1.22), brassMat);
    band.position.y = -3.85;
    hazGroup.add(band);
  } else if (haz.type === 'laser_beam') {
    const emitterMat = new THREE.MeshStandardMaterial({
      color: '#ef4444',
      emissive: '#dc2626',
      emissiveIntensity: 1.0,
    });
    [-haz.size[0] / 2, haz.size[0] / 2].forEach((px) => {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.5, 14), darkSteelMat);
      base.position.set(px, -0.75, 0);
      const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 1.8, 14), brushedIronMat);
      pylon.position.set(px, 0, 0);
      pylon.castShadow = true;
      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), emitterMat);
      lens.position.set(px, 0, 0);
      hazGroup.add(base, pylon, lens);
    });

    // Multi-layered Laser Core + Plasma Sheath
    const laserGroup = new THREE.Group();
    laserGroup.name = 'LaserCore';
    const innerGeom = new THREE.CylinderGeometry(0.06, 0.06, haz.size[0], 12);
    innerGeom.rotateZ(Math.PI / 2);
    const innerBeam = new THREE.Mesh(innerGeom, new THREE.MeshBasicMaterial({ color: '#ffffff' }));

    const outerGeom = new THREE.CylinderGeometry(0.16, 0.16, haz.size[0], 12);
    outerGeom.rotateZ(Math.PI / 2);
    const outerBeam = new THREE.Mesh(
      outerGeom,
      new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0.65 })
    );
    laserGroup.add(innerBeam, outerBeam);
    hazGroup.add(laserGroup);
  } else if (haz.type === 'orbital_saw') {
    const postMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 2.5, 14), darkSteelMat);
    postMesh.castShadow = true;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.25, 14), brassMat);
    cap.position.y = 1.25;
    hazGroup.add(postMesh, cap);

    const sawArm = new THREE.Group();
    sawArm.name = 'SawArm';

    const reach = haz.range || 4;
    const armBar = new THREE.Mesh(new THREE.BoxGeometry(reach, 0.16, 0.22), brushedIronMat);
    armBar.position.x = reach / 2;
    armBar.castShadow = true;
    sawArm.add(armBar);

    const sawMat = new THREE.MeshStandardMaterial({
      color: '#f97316',
      metalness: 0.92,
      roughness: 0.14,
      emissive: '#c2410c',
      emissiveIntensity: 0.2,
    });
    const bladeMesh = new THREE.Mesh(getSawBladeGeometry(), sawMat);
    bladeMesh.position.x = reach;
    bladeMesh.castShadow = true;

    const arbor = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 12), darkSteelMat);
    arbor.position.x = reach;
    sawArm.add(bladeMesh, arbor);

    hazGroup.add(sawArm);
  } else if (haz.type === 'crushing_block') {
    const range = haz.range || 5.0;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, range, 12), brushedIronMat);
    shaft.position.y = range / 2;
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, range * 0.45, 12), darkSteelMat);
    sleeve.position.y = range * 0.72;
    hazGroup.add(shaft, sleeve);

    const crusherGroup = new THREE.Group();
    crusherGroup.name = 'CrusherBlock';

    const [bx, by, bz] = haz.size;
    const blockMesh = new THREE.Mesh(new THREE.BoxGeometry(bx, by, bz), darkSteelMat);
    blockMesh.castShadow = true;
    blockMesh.receiveShadow = true;
    crusherGroup.add(blockMesh);

    // Hazard warning trim collar + underside teeth studs
    const collar = new THREE.Mesh(new THREE.BoxGeometry(bx + 0.08, by * 0.22, bz + 0.08), dangerRedMat);
    collar.position.y = -by * 0.35;
    crusherGroup.add(collar);

    const spikeGeom = new THREE.ConeGeometry(0.2, 0.35, 4);
    spikeGeom.rotateX(Math.PI);
    [-bx * 0.3, bx * 0.3].forEach((sx) => {
      [-bz * 0.3, bz * 0.3].forEach((sz) => {
        const spike = new THREE.Mesh(spikeGeom, brushedIronMat);
        spike.position.set(sx, -by / 2 - 0.16, sz);
        crusherGroup.add(spike);
      });
    });

    hazGroup.add(crusherGroup);
  } else if (haz.type === 'flame_geyser') {
    const grate = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.4, 0.35, 18), darkSteelMat);
    const emberCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.85, 0.85, 0.1, 16),
      new THREE.MeshBasicMaterial({ color: '#ea580c' })
    );
    emberCore.position.y = 0.16;
    hazGroup.add(grate, emberCore);

    const h = haz.size[1] || 7.0;
    const flameGroup = new THREE.Group();
    flameGroup.name = 'FlamePlume';

    const innerGeom = new THREE.ConeGeometry(0.55, h * 0.85, 14);
    innerGeom.translate(0, (h * 0.85) / 2, 0);
    const innerFlame = new THREE.Mesh(
      innerGeom,
      new THREE.MeshBasicMaterial({ color: '#fef08a', transparent: true, opacity: 0.9 })
    );

    const outerGeom = new THREE.ConeGeometry(0.95, h, 16);
    outerGeom.translate(0, h / 2, 0);
    const outerFlame = new THREE.Mesh(
      outerGeom,
      new THREE.MeshBasicMaterial({ color: '#f97316', transparent: true, opacity: 0.6 })
    );

    flameGroup.add(innerFlame, outerFlame);
    hazGroup.add(flameGroup);
  } else if (haz.type === 'electric_barrier') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.8, 0.4, 16), darkSteelMat);
    base.position.y = -0.95;
    const tesla = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 2.2, 16), darkSteelMat);
    hazGroup.add(base, tesla);

    // Copper coil rings
    for (let i = 0; i < 4; i++) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.06, 8, 20), brassMat);
      coil.rotation.x = Math.PI / 2;
      coil.position.y = -0.3 + i * 0.4;
      hazGroup.add(coil);
    }

    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 20, 20),
      new THREE.MeshStandardMaterial({
        color: '#7dd3fc',
        emissive: '#38bdf8',
        emissiveIntensity: 1.3,
        roughness: 0.1,
      })
    );
    orb.position.y = 1.4;
    orb.name = 'TeslaOrb';
    hazGroup.add(orb);

    const arcRingGeom = new THREE.TorusGeometry(haz.range || 3.5, 0.075, 10, 32);
    arcRingGeom.rotateX(Math.PI / 2);
    const arcRing = new THREE.Mesh(
      arcRingGeom,
      new THREE.MeshStandardMaterial({
        color: '#60a5fa',
        emissive: '#38bdf8',
        emissiveIntensity: 1.2,
      })
    );
    arcRing.position.y = 1.4;
    arcRing.name = 'ArcRing';
    hazGroup.add(arcRing);
  } else if (haz.type === 'shockwave_ring') {
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.88, 0.42, 18), darkSteelMat);
    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 0),
      new THREE.MeshStandardMaterial({ color: '#fb7185', emissive: '#e11d48', emissiveIntensity: 1.1 })
    );
    crystal.position.y = 0.48;
    hazGroup.add(beacon, crystal);

    const ringGeom = new THREE.RingGeometry(0.32, 0.65, 36);
    ringGeom.rotateX(-Math.PI / 2);
    const waveRing = new THREE.Mesh(
      ringGeom,
      new THREE.MeshBasicMaterial({
        color: '#f43f5e',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      })
    );
    waveRing.position.y = 0.16;
    waveRing.name = 'WaveRing';
    hazGroup.add(waveRing);
  } else if (haz.type === 'patrol_blaster') {
    const droneBody = new THREE.Group();
    droneBody.name = 'DroneBody';

    const hull = new THREE.Mesh(new THREE.SphereGeometry(0.75, 20, 18), darkSteelMat);
    hull.castShadow = true;
    droneBody.add(hull);

    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 14, 14),
      new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#dc2626', emissiveIntensity: 1.3 })
    );
    eye.position.set(0, 0, 0.58);
    droneBody.add(eye);

    // Twin armored side thruster pods
    [-0.85, 0.85].forEach((tx) => {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.55, 10), brushedIronMat);
      pod.position.set(tx, 0, 0);
      droneBody.add(pod);
    });

    const spikeRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.02, 0.06, 10, 28),
      new THREE.MeshStandardMaterial({ color: '#fb7185', emissive: '#e11d48', emissiveIntensity: 0.8 })
    );
    spikeRing.rotation.x = Math.PI / 2;
    droneBody.add(spikeRing);

    hazGroup.add(droneBody);
  }

  return hazGroup;
}
