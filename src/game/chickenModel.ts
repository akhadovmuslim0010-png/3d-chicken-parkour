import * as THREE from 'three';
import { ChickenSkin, ChickenHat, ChickenCostume, ChickenNeckwear } from '../types';
import { createHatModel } from './hatModels';
import { createCostumeModel, createNeckwearModel } from './accessoryModels';

export interface ChickenRig {
  group: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  hatGroup: THREE.Group;
  costumeGroup: THREE.Group;
  neckwearGroup: THREE.Group;
  currentHat: ChickenHat;
  currentCostume: ChickenCostume;
  currentNeckwear: ChickenNeckwear;
  leftWing: THREE.Group;
  rightWing: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftFoot: THREE.Group;
  rightFoot: THREE.Group;
  tail: THREE.Group;
  comb: THREE.Mesh;
  wattle: THREE.Mesh;
  beak: THREE.Group;
  leftEye: THREE.Mesh;
  rightEye: THREE.Mesh;
  materials: {
    body: THREE.MeshStandardMaterial;
    comb: THREE.MeshStandardMaterial;
    beak: THREE.MeshStandardMaterial;
    legs: THREE.MeshStandardMaterial;
    feathers: THREE.MeshStandardMaterial;
    eye: THREE.MeshStandardMaterial;
    pupil: THREE.MeshBasicMaterial;
  };
}

// Generate realistic procedural feather texture with skin-specific patterns
function createFeatherTexture(skin: ChickenSkin, baseColorHex: string, secondaryColorHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Base background
  ctx.fillStyle = baseColorHex;
  ctx.fillRect(0, 0, 512, 512);

  // Feather layers / barbs gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, baseColorHex);
  grad.addColorStop(0.5, secondaryColorHex);
  grad.addColorStop(1, baseColorHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Skin-specific specialty patterns
  if (skin === 'spotted') {
    // Speckled mottled Sussex hen spots
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 450; i++) {
      const sx = Math.random() * 512;
      const sy = Math.random() * 512;
      ctx.beginPath();
      ctx.ellipse(sx, sy, Math.random() * 6 + 3, Math.random() * 4 + 2, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (skin === 'cyberpunk') {
    // Glowing cyber circuit trace grid
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.45)';
    ctx.lineWidth = 3;
    for (let x = 0; x < 512; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(236, 72, 153, 0.5)';
    ctx.lineWidth = 2;
    for (let y = 0; y < 512; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }
  } else if (skin === 'phoenix') {
    // Glowing magma ember crackles
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 35; i++) {
      const rx = Math.random() * 512;
      const ry = Math.random() * 512;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + (Math.random() - 0.5) * 60, ry + Math.random() * 40);
      ctx.stroke();
    }
  } else if (skin === 'peacock') {
    // Iridescent peacock eyes
    for (let y = 32; y < 512; y += 96) {
      for (let x = 32; x < 512; x += 96) {
        ctx.fillStyle = '#065f46';
        ctx.beginPath();
        ctx.arc(x, y, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0284c7';
        ctx.beginPath();
        ctx.arc(x, y, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Fine feather barbules
  ctx.strokeStyle = skin === 'cyberpunk' ? 'rgba(6, 182, 212, 0.25)' : 'rgba(0,0,0,0.08)';
  ctx.lineWidth = 1.5;
  for (let y = 0; y < 512; y += 8) {
    for (let x = 0; x < 512; x += 16) {
      const offset = (Math.sin(x * 0.05) + Math.cos(y * 0.05)) * 4;
      ctx.beginPath();
      ctx.arc(x + 8, y + offset, 12, 0, Math.PI);
      ctx.stroke();
    }
  }

  // Quill highlights
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 40; i++) {
    const rx = Math.random() * 512;
    const ry = Math.random() * 512;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx + (Math.random() - 0.5) * 30, ry + Math.random() * 20);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  return texture;
}

// Generate bump/normal map for realistic plumage depth
function createPlumageBumpMap(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 6) {
    for (let x = 0; x < 256; x += 6) {
      const shade = 128 + Math.floor((Math.sin(x * 0.2) * Math.cos(y * 0.2)) * 40);
      ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  return texture;
}

// Generate scaly texture for chicken legs/feet
function createLegScaleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 0, 128, 128);

  ctx.fillStyle = '#d97706';
  for (let y = 0; y < 128; y += 8) {
    for (let x = 0; x < 128; x += 8) {
      if ((x / 8 + y / 8) % 2 === 0) {
        ctx.fillRect(x, y, 6, 6);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 4);
  return texture;
}

export function createRealisticChicken(
  skin: ChickenSkin = 'white',
  hat: ChickenHat = 'none',
  costume: ChickenCostume = 'none',
  neckwear: ChickenNeckwear = 'none'
): ChickenRig {
  const rootGroup = new THREE.Group();
  rootGroup.name = 'ChickenRoot';

  // Comprehensive realistic and specialty skin color palettes
  const colorMap: Record<
    ChickenSkin,
    { body: string; secondary: string; comb: string; beak: string; legs: string; roughness: number; metalness?: number; emissive?: string; emissiveIntensity?: number }
  > = {
    white: { body: '#fcfcfd', secondary: '#f1f5f9', comb: '#dc2626', beak: '#f59e0b', legs: '#d97706', roughness: 0.65 },
    golden: { body: '#b45309', secondary: '#d97706', comb: '#b91c1c', beak: '#fbbf24', legs: '#b45309', roughness: 0.45, metalness: 0.25 },
    black: { body: '#18181b', secondary: '#27272a', comb: '#3f3f46', beak: '#1c1917', legs: '#292524', roughness: 0.35, metalness: 0.3 },
    chick: { body: '#fde047', secondary: '#fef08a', comb: '#f87171', beak: '#fb923c', legs: '#f59e0b', roughness: 0.8 },
    rainbow: { body: '#ec4899', secondary: '#8b5cf6', comb: '#06b6d4', beak: '#facc15', legs: '#10b981', roughness: 0.3, metalness: 0.2 },
    rooster: { body: '#991b1b', secondary: '#1e293b', comb: '#ef4444', beak: '#f59e0b', legs: '#d97706', roughness: 0.55 },
    phoenix: { body: '#ea580c', secondary: '#facc15', comb: '#ef4444', beak: '#f59e0b', legs: '#b45309', roughness: 0.35, metalness: 0.2, emissive: '#c2410c', emissiveIntensity: 0.3 },
    cyberpunk: { body: '#0f172a', secondary: '#06b6d4', comb: '#ec4899', beak: '#06b6d4', legs: '#3b82f6', roughness: 0.25, metalness: 0.65, emissive: '#0e7490', emissiveIntensity: 0.2 },
    peacock: { body: '#0284c7', secondary: '#059669', comb: '#0d9488', beak: '#d97706', legs: '#475569', roughness: 0.3, metalness: 0.4 },
    silver: { body: '#e2e8f0', secondary: '#94a3b8', comb: '#64748b', beak: '#cbd5e1', legs: '#64748b', roughness: 0.2, metalness: 0.85 },
    spotted: { body: '#78350f', secondary: '#d97706', comb: '#dc2626', beak: '#f59e0b', legs: '#b45309', roughness: 0.6 },
    emerald: { body: '#047857', secondary: '#10b981', comb: '#059669', beak: '#fbbf24', legs: '#065f46', roughness: 0.25, metalness: 0.45 },
    shadow: { body: '#0f0728', secondary: '#2e1065', comb: '#581c87', beak: '#3b0764', legs: '#1e1b4b', roughness: 0.3, metalness: 0.2, emissive: '#3b0764', emissiveIntensity: 0.25 },
  };

  const palette = colorMap[skin] || colorMap.white;
  const featherTex = createFeatherTexture(skin, palette.body, palette.secondary);
  const bumpMap = createPlumageBumpMap();
  const legTex = createLegScaleTexture();

  // Materials
  const bodyMat = new THREE.MeshStandardMaterial({
    color: palette.body,
    map: featherTex,
    bumpMap: bumpMap,
    bumpScale: 0.04,
    roughness: palette.roughness,
    metalness: palette.metalness || 0.05,
    emissive: palette.emissive || '#000000',
    emissiveIntensity: palette.emissiveIntensity || 0,
    shadowSide: THREE.DoubleSide,
  });

  const combMat = new THREE.MeshStandardMaterial({
    color: palette.comb,
    roughness: 0.4,
    metalness: 0.05,
  });

  const beakMat = new THREE.MeshStandardMaterial({
    color: palette.beak,
    roughness: 0.3,
    metalness: 0.1,
  });

  const legMat = new THREE.MeshStandardMaterial({
    color: palette.legs,
    map: legTex,
    roughness: 0.6,
  });

  const eyeScleraMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.1,
    metalness: 0.1,
  });

  const pupilMat = new THREE.MeshBasicMaterial({
    color: '#09090b',
  });

  const irisMat = new THREE.MeshBasicMaterial({
    color: skin === 'chick' ? '#451a03' : skin === 'cyberpunk' ? '#06b6d4' : skin === 'phoenix' ? '#f59e0b' : '#b45309',
  });

  const clawMat = new THREE.MeshStandardMaterial({
    color: '#475569',
    roughness: 0.3,
  });

  // --- 1. Main Body Group ---
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.65, 0);
  rootGroup.add(bodyGroup);

  // Torso Mesh (Egg-like / teardrop rounded shape with realistic chest curvature)
  const torsoGeom = new THREE.SphereGeometry(0.55, 32, 24);
  torsoGeom.scale(0.85, 0.95, 1.25); // Ellipsoid body
  const torsoMesh = new THREE.Mesh(torsoGeom, bodyMat);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  bodyGroup.add(torsoMesh);

  // Chest Plumage (Puffier front breast)
  const breastGeom = new THREE.SphereGeometry(0.42, 24, 16);
  breastGeom.scale(0.8, 0.85, 0.9);
  const breastMesh = new THREE.Mesh(breastGeom, bodyMat);
  breastMesh.position.set(0, -0.05, 0.35);
  breastMesh.castShadow = true;
  bodyGroup.add(breastMesh);

  // --- 2. Head & Neck Group ---
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.45, 0.48); // On top front of body
  bodyGroup.add(headGroup);

  // Neck (Tapered cylinder connecting body to head)
  const neckGeom = new THREE.CylinderGeometry(0.22, 0.32, 0.45, 20);
  neckGeom.rotateX(0.2);
  const neckMesh = new THREE.Mesh(neckGeom, bodyMat);
  neckMesh.position.set(0, -0.1, -0.05);
  neckMesh.castShadow = true;
  headGroup.add(neckMesh);

  // Head Skull
  const headGeom = new THREE.SphereGeometry(0.28, 24, 20);
  headGeom.scale(0.85, 0.95, 0.9);
  const headMesh = new THREE.Mesh(headGeom, bodyMat);
  headMesh.position.set(0, 0.15, 0.05);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Realistic Crown Comb (Fleshy 3-pronged rooster comb)
  const combShape = new THREE.Shape();
  combShape.moveTo(-0.02, 0);
  combShape.lineTo(-0.02, 0.2);
  combShape.quadraticCurveTo(-0.02, 0.32, 0.08, 0.3);
  combShape.quadraticCurveTo(0.12, 0.22, 0.18, 0.35);
  combShape.quadraticCurveTo(0.25, 0.25, 0.3, 0.32);
  combShape.quadraticCurveTo(0.35, 0.2, 0.38, 0.02);
  combShape.lineTo(-0.02, 0);

  const extrudeSettings = { depth: 0.04, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.02, bevelThickness: 0.02 };
  const combGeom = new THREE.ExtrudeGeometry(combShape, extrudeSettings);
  combGeom.center();
  const combMesh = new THREE.Mesh(combGeom, combMat);
  combMesh.position.set(0, 0.42, 0.06);
  combMesh.rotation.y = Math.PI / 2;
  combMesh.castShadow = true;
  headGroup.add(combMesh);

  // Costume Mounting Group attached directly to Body
  const costumeGroup = new THREE.Group();
  costumeGroup.name = 'ChickenCostumeGroup';
  bodyGroup.add(costumeGroup);

  if (costume !== 'none') {
    const costumeMesh = createCostumeModel(costume);
    if (costumeMesh) {
      costumeGroup.add(costumeMesh);
    }
  }

  // Neckwear Mounting Group attached to Head
  const neckwearGroup = new THREE.Group();
  neckwearGroup.name = 'ChickenNeckwearGroup';
  headGroup.add(neckwearGroup);

  if (neckwear !== 'none') {
    const neckwearMesh = createNeckwearModel(neckwear);
    if (neckwearMesh) {
      neckwearGroup.add(neckwearMesh);
    }
  }

  // Hat Mounting Group attached directly to Head
  const hatGroup = new THREE.Group();
  hatGroup.name = 'ChickenHatGroup';
  headGroup.add(hatGroup);

  if (hat !== 'none') {
    const hatMesh = createHatModel(hat);
    if (hatMesh) {
      hatGroup.add(hatMesh);
    }
  }

  // Adjust comb size if a full-dome hat is worn
  if (['space_helmet', 'viking', 'beanie', 'tophat', 'chef'].includes(hat)) {
    combMesh.scale.set(0.6, 0.4, 0.6);
    combMesh.position.set(0, 0.32, 0.06);
  }

  // Beak Group
  const beakGroup = new THREE.Group();
  beakGroup.position.set(0, 0.15, 0.32);
  headGroup.add(beakGroup);

  // Upper Beak
  const upperBeakGeom = new THREE.ConeGeometry(0.08, 0.22, 16);
  upperBeakGeom.rotateX(Math.PI / 2);
  upperBeakGeom.scale(1, 0.7, 1);
  const upperBeakMesh = new THREE.Mesh(upperBeakGeom, beakMat);
  upperBeakMesh.position.set(0, 0.02, 0.06);
  upperBeakMesh.castShadow = true;
  beakGroup.add(upperBeakMesh);

  // Lower Beak
  const lowerBeakGeom = new THREE.ConeGeometry(0.065, 0.16, 16);
  lowerBeakGeom.rotateX(Math.PI / 2);
  lowerBeakGeom.scale(0.9, 0.5, 1);
  const lowerBeakMesh = new THREE.Mesh(lowerBeakGeom, beakMat);
  lowerBeakMesh.position.set(0, -0.03, 0.04);
  beakGroup.add(lowerBeakMesh);

  // Chin Wattles (Red fleshy lobes hanging under beak)
  const wattleGeom = new THREE.SphereGeometry(0.065, 16, 12);
  wattleGeom.scale(0.6, 1.4, 0.8);
  const wattleLeft = new THREE.Mesh(wattleGeom, combMat);
  wattleLeft.position.set(-0.04, -0.04, 0.18);
  wattleLeft.castShadow = true;
  headGroup.add(wattleLeft);

  const wattleRight = new THREE.Mesh(wattleGeom, combMat);
  wattleRight.position.set(0.04, -0.04, 0.18);
  wattleRight.castShadow = true;
  headGroup.add(wattleRight);

  // Detailed Realistic Eyes with Pupil & Specular Catchlight
  const eyeGeom = new THREE.SphereGeometry(0.06, 16, 16);
  const irisGeom = new THREE.SphereGeometry(0.04, 16, 16);
  const pupilGeom = new THREE.SphereGeometry(0.025, 12, 12);
  const catchlightGeom = new THREE.SphereGeometry(0.01, 8, 8);
  const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  // Left Eye
  const leftEyeGroup = new THREE.Group();
  leftEyeGroup.position.set(-0.19, 0.2, 0.16);
  const leftEyeSclera = new THREE.Mesh(eyeGeom, eyeScleraMat);
  const leftIris = new THREE.Mesh(irisGeom, irisMat);
  leftIris.position.set(-0.02, 0, 0.03);
  const leftPupil = new THREE.Mesh(pupilGeom, pupilMat);
  leftPupil.position.set(-0.03, 0, 0.04);
  const leftCatch = new THREE.Mesh(catchlightGeom, catchlightMat);
  leftCatch.position.set(-0.04, 0.02, 0.045);

  leftEyeGroup.add(leftEyeSclera, leftIris, leftPupil, leftCatch);
  headGroup.add(leftEyeGroup);

  // Right Eye
  const rightEyeGroup = new THREE.Group();
  rightEyeGroup.position.set(0.19, 0.2, 0.16);
  const rightEyeSclera = new THREE.Mesh(eyeGeom, eyeScleraMat);
  const rightIris = new THREE.Mesh(irisGeom, irisMat);
  rightIris.position.set(0.02, 0, 0.03);
  const rightPupil = new THREE.Mesh(pupilGeom, pupilMat);
  rightPupil.position.set(0.03, 0, 0.04);
  const rightCatch = new THREE.Mesh(catchlightGeom, catchlightMat);
  rightCatch.position.set(0.04, 0.02, 0.045);

  rightEyeGroup.add(rightEyeSclera, rightIris, rightPupil, rightCatch);
  headGroup.add(rightEyeGroup);

  // --- 3. Wings (Layered Flight Feathers) ---
  function buildWing(isLeft: boolean): THREE.Group {
    const wingPivot = new THREE.Group();
    const sideMult = isLeft ? -1 : 1;
    wingPivot.position.set(sideMult * 0.4, 0.1, 0.05);

    // Primary wing body
    const mainWingGeom = new THREE.BoxGeometry(0.08, 0.35, 0.65);
    mainWingGeom.scale(0.8, 1, 1);
    const mainWing = new THREE.Mesh(mainWingGeom, bodyMat);
    mainWing.position.set(sideMult * 0.05, -0.05, -0.1);
    mainWing.rotation.x = 0.2;
    mainWing.rotation.y = sideMult * 0.1;
    mainWing.castShadow = true;
    wingPivot.add(mainWing);

    // 4 layered primary flight feather plates for realistic feather spread
    for (let f = 0; f < 4; f++) {
      const featherPlumeGeom = new THREE.ConeGeometry(0.06, 0.35, 8);
      featherPlumeGeom.scale(0.3, 1, 0.8);
      featherPlumeGeom.rotateX(Math.PI / 2 + 0.3 + f * 0.1);
      const featherPlume = new THREE.Mesh(featherPlumeGeom, bodyMat);
      featherPlume.position.set(sideMult * (0.04 + f * 0.01), -0.15 - f * 0.02, -0.2 - f * 0.08);
      featherPlume.castShadow = true;
      wingPivot.add(featherPlume);
    }

    return wingPivot;
  }

  const leftWing = buildWing(true);
  const rightWing = buildWing(false);
  bodyGroup.add(leftWing, rightWing);

  // --- 4. Tail Feathers (Curved Fan Shape) ---
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.18, -0.55);
  bodyGroup.add(tailGroup);

  // 5 Majestic tail feathers
  for (let i = -2; i <= 2; i++) {
    const tGeom = new THREE.BoxGeometry(0.04, 0.45, 0.12);
    const tMesh = new THREE.Mesh(tGeom, bodyMat);
    tMesh.position.set(i * 0.05, 0.2 - Math.abs(i) * 0.04, -Math.abs(i) * 0.03);
    tMesh.rotation.x = -0.6 - Math.abs(i) * 0.1;
    tMesh.rotation.y = i * 0.15;
    tMesh.rotation.z = -i * 0.12;
    tMesh.castShadow = true;
    tailGroup.add(tMesh);
  }

  // --- 5. Realistic Bird Legs & Claws ---
  function buildLeg(isLeft: boolean): { legGroup: THREE.Group; footGroup: THREE.Group } {
    const legGroup = new THREE.Group();
    const sideMult = isLeft ? -1 : 1;
    legGroup.position.set(sideMult * 0.2, -0.25, -0.05);

    // Thigh (Feathered upper leg)
    const thighGeom = new THREE.ConeGeometry(0.12, 0.28, 16);
    thighGeom.rotateX(Math.PI);
    const thighMesh = new THREE.Mesh(thighGeom, bodyMat);
    thighMesh.position.set(0, 0.05, 0);
    thighMesh.castShadow = true;
    legGroup.add(thighMesh);

    // Shin (Scaly shank)
    const shinGeom = new THREE.CylinderGeometry(0.03, 0.025, 0.32, 12);
    const shinMesh = new THREE.Mesh(shinGeom, legMat);
    shinMesh.position.set(0, -0.16, 0.02);
    shinMesh.rotation.x = -0.15;
    shinMesh.castShadow = true;
    legGroup.add(shinMesh);

    // Foot Group (Pivot at ankle)
    const footGroup = new THREE.Group();
    footGroup.position.set(0, -0.32, 0.05);
    legGroup.add(footGroup);

    // 3 Front Toes + Talons
    [-0.35, 0, 0.35].forEach((angle) => {
      const toeGeom = new THREE.CylinderGeometry(0.018, 0.012, 0.18, 8);
      toeGeom.rotateX(Math.PI / 2);
      const toeMesh = new THREE.Mesh(toeGeom, legMat);
      toeMesh.position.set(Math.sin(angle) * 0.08, 0, Math.cos(angle) * 0.08);
      toeMesh.rotation.y = angle;
      toeMesh.castShadow = true;
      footGroup.add(toeMesh);

      // Claw
      const clawGeom = new THREE.ConeGeometry(0.012, 0.05, 6);
      clawGeom.rotateX(Math.PI / 2 + 0.3);
      const clawMesh = new THREE.Mesh(clawGeom, clawMat);
      clawMesh.position.set(Math.sin(angle) * 0.16, -0.01, Math.cos(angle) * 0.16);
      clawMesh.rotation.y = angle;
      footGroup.add(clawMesh);
    });

    // 1 Back Toe (Spur/Hallux)
    const backToeGeom = new THREE.CylinderGeometry(0.015, 0.01, 0.1, 8);
    backToeGeom.rotateX(Math.PI / 2);
    const backToeMesh = new THREE.Mesh(backToeGeom, legMat);
    backToeMesh.position.set(0, 0, -0.05);
    backToeMesh.rotation.x = -0.3;
    footGroup.add(backToeMesh);

    return { legGroup, footGroup };
  }

  const leftLegData = buildLeg(true);
  const rightLegData = buildLeg(false);
  bodyGroup.add(leftLegData.legGroup, rightLegData.legGroup);

  return {
    group: rootGroup,
    body: bodyGroup,
    head: headGroup,
    hatGroup,
    costumeGroup,
    neckwearGroup,
    currentHat: hat,
    currentCostume: costume,
    currentNeckwear: neckwear,
    leftWing: leftWing,
    rightWing: rightWing,
    leftLeg: leftLegData.legGroup,
    rightLeg: rightLegData.legGroup,
    leftFoot: leftLegData.footGroup,
    rightFoot: rightLegData.footGroup,
    tail: tailGroup,
    comb: combMesh,
    wattle: wattleLeft,
    beak: beakGroup,
    leftEye: leftEyeSclera,
    rightEye: rightEyeSclera,
    materials: {
      body: bodyMat,
      comb: combMat,
      beak: beakMat,
      legs: legMat,
      feathers: bodyMat,
      eye: eyeScleraMat,
      pupil: pupilMat,
    },
  };
}

// Dynamically attach or switch hat on an existing chicken rig
export function setChickenHat(rig: ChickenRig, hat: ChickenHat) {
  rig.currentHat = hat;
  // Clear old hat meshes
  while (rig.hatGroup.children.length > 0) {
    rig.hatGroup.remove(rig.hatGroup.children[0]);
  }

  if (hat !== 'none') {
    const hatMesh = createHatModel(hat);
    if (hatMesh) {
      rig.hatGroup.add(hatMesh);
    }
  }

  // Adjust comb size if a full-dome hat is worn
  if (['space_helmet', 'viking', 'beanie', 'tophat', 'chef', 'engineer', 'aviator', 'graduate'].includes(hat)) {
    rig.comb.scale.set(0.6, 0.4, 0.6);
    rig.comb.position.set(0, 0.32, 0.06);
  } else {
    rig.comb.scale.set(1, 1, 1);
    rig.comb.position.set(0, 0.42, 0.06);
  }
}

// Dynamically attach or switch costume on an existing chicken rig
export function setChickenCostume(rig: ChickenRig, costume: ChickenCostume) {
  rig.currentCostume = costume;
  while (rig.costumeGroup.children.length > 0) {
    rig.costumeGroup.remove(rig.costumeGroup.children[0]);
  }

  if (costume !== 'none') {
    const costumeMesh = createCostumeModel(costume);
    if (costumeMesh) {
      rig.costumeGroup.add(costumeMesh);
    }
  }
}

// Dynamically attach or switch neckwear on an existing chicken rig
export function setChickenNeckwear(rig: ChickenRig, neckwear: ChickenNeckwear) {
  rig.currentNeckwear = neckwear;
  while (rig.neckwearGroup.children.length > 0) {
    rig.neckwearGroup.remove(rig.neckwearGroup.children[0]);
  }

  if (neckwear !== 'none') {
    const neckwearMesh = createNeckwearModel(neckwear);
    if (neckwearMesh) {
      rig.neckwearGroup.add(neckwearMesh);
    }
  }
}

// Dynamically update full outfit (skin, hat, costume, neckwear)
export function setChickenOutfit(
  rig: ChickenRig,
  options: {
    hat?: ChickenHat;
    costume?: ChickenCostume;
    neckwear?: ChickenNeckwear;
  }
) {
  if (options.hat !== undefined) setChickenHat(rig, options.hat);
  if (options.costume !== undefined) setChickenCostume(rig, options.costume);
  if (options.neckwear !== undefined) setChickenNeckwear(rig, options.neckwear);
}


// Chicken animation update loop
export function animateChicken(
  rig: ChickenRig,
  state: {
    isMoving: boolean;
    isGrounded: boolean;
    isFlapping: boolean;
    isSprinting: boolean;
    velocity: { x: number; y: number; z: number };
    time: number;
  }
) {
  const t = state.time;
  const speed = Math.sqrt(state.velocity.x ** 2 + state.velocity.z ** 2);
  const runCycle = t * (state.isSprinting ? 22 : 14);

  if (state.isFlapping) {
    // Intense realistic wing flapping!
    const flapAngle = Math.sin(t * 36) * 1.05 + 0.35;
    rig.leftWing.rotation.z = flapAngle;
    rig.rightWing.rotation.z = -flapAngle;
    rig.leftWing.rotation.x = 0.35;
    rig.rightWing.rotation.x = 0.35;

    if (state.isGrounded) {
      // Flapping on the ground (standing or running)!
      const groundFlapSquat = Math.abs(Math.sin(t * 18)) * 0.08;
      rig.body.position.y = 0.65 + groundFlapSquat;
      rig.body.rotation.x = 0.15; // Proud puffed-chest forward lean
      rig.head.position.z = 0.52 + Math.sin(t * 24) * 0.06;
      rig.head.position.y = 0.48;
      rig.tail.rotation.y = Math.sin(t * 28) * 0.25;
      rig.tail.rotation.x = -0.3;

      if (state.isMoving && speed > 0.05) {
        const legSwing = Math.sin(runCycle) * (state.isSprinting ? 0.9 : 0.6);
        rig.leftLeg.rotation.x = legSwing;
        rig.rightLeg.rotation.x = -legSwing;
        rig.leftFoot.rotation.x = Math.max(-0.4, -legSwing * 0.8);
        rig.rightFoot.rotation.x = Math.max(-0.4, legSwing * 0.8);
      } else {
        rig.leftLeg.rotation.x = THREE.MathUtils.lerp(rig.leftLeg.rotation.x, -0.1, 0.2);
        rig.rightLeg.rotation.x = THREE.MathUtils.lerp(rig.rightLeg.rotation.x, -0.1, 0.2);
        rig.leftFoot.rotation.x = THREE.MathUtils.lerp(rig.leftFoot.rotation.x, 0.1, 0.2);
        rig.rightFoot.rotation.x = THREE.MathUtils.lerp(rig.rightFoot.rotation.x, 0.1, 0.2);
      }
    } else {
      // Mid-air flight legs tucked up
      rig.leftLeg.rotation.x = THREE.MathUtils.lerp(rig.leftLeg.rotation.x, -0.6, 0.2);
      rig.rightLeg.rotation.x = THREE.MathUtils.lerp(rig.rightLeg.rotation.x, -0.6, 0.2);
      rig.leftFoot.rotation.x = THREE.MathUtils.lerp(rig.leftFoot.rotation.x, 0.8, 0.2);
      rig.rightFoot.rotation.x = THREE.MathUtils.lerp(rig.rightFoot.rotation.x, 0.8, 0.2);

      // Head thrust forward in flight
      rig.head.position.z = THREE.MathUtils.lerp(rig.head.position.z, 0.58, 0.2);
      rig.head.rotation.x = THREE.MathUtils.lerp(rig.head.rotation.x, -0.2, 0.2);

      // Tail tilted back
      rig.tail.rotation.x = THREE.MathUtils.lerp(rig.tail.rotation.x, -0.2, 0.2);
    }
  } else if (!state.isGrounded) {
    // Mid-air falling / jumping
    const jumpSpread = 0.5;
    rig.leftWing.rotation.z = THREE.MathUtils.lerp(rig.leftWing.rotation.z, jumpSpread, 0.15);
    rig.rightWing.rotation.z = THREE.MathUtils.lerp(rig.rightWing.rotation.z, -jumpSpread, 0.15);

    rig.leftLeg.rotation.x = THREE.MathUtils.lerp(rig.leftLeg.rotation.x, -0.4, 0.15);
    rig.rightLeg.rotation.x = THREE.MathUtils.lerp(rig.rightLeg.rotation.x, 0.2, 0.15);
  } else if (state.isMoving && speed > 0.05) {
    // Walking / Running on ground
    const legSwing = Math.sin(runCycle) * (state.isSprinting ? 0.9 : 0.6);
    rig.leftLeg.rotation.x = legSwing;
    rig.rightLeg.rotation.x = -legSwing;

    // Foot ankle compensation
    rig.leftFoot.rotation.x = Math.max(-0.4, -legSwing * 0.8);
    rig.rightFoot.rotation.x = Math.max(-0.4, legSwing * 0.8);

    // Realistic Chicken Head Bobbing (Iconic forward-backward thrust per step!)
    const headBob = Math.sin(runCycle * 2);
    rig.head.position.z = 0.48 + headBob * 0.08;
    rig.head.position.y = 0.45 + Math.abs(Math.sin(runCycle)) * 0.05;

    // Body slight roll & pitch bob
    rig.body.rotation.z = Math.sin(runCycle) * 0.08;
    rig.body.position.y = 0.65 + Math.abs(Math.sin(runCycle)) * 0.06;
    rig.body.rotation.x = state.isSprinting ? 0.25 : 0.1; // Lean forward when sprinting

    // Wings slight running bounce
    rig.leftWing.rotation.z = 0.08 + Math.abs(Math.sin(runCycle)) * 0.15;
    rig.rightWing.rotation.z = -0.08 - Math.abs(Math.sin(runCycle)) * 0.15;

    // Tail waggle
    rig.tail.rotation.y = Math.sin(runCycle) * 0.2;
  } else {
    // Idle stance - gentle breathing and occasional ground peck
    const breathe = Math.sin(t * 3) * 0.02;
    rig.body.position.y = THREE.MathUtils.lerp(rig.body.position.y, 0.65 + breathe, 0.1);
    rig.body.rotation.x = THREE.MathUtils.lerp(rig.body.rotation.x, 0, 0.1);
    rig.body.rotation.z = THREE.MathUtils.lerp(rig.body.rotation.z, 0, 0.1);

    rig.leftLeg.rotation.x = THREE.MathUtils.lerp(rig.leftLeg.rotation.x, 0, 0.1);
    rig.rightLeg.rotation.x = THREE.MathUtils.lerp(rig.rightLeg.rotation.x, 0, 0.1);
    rig.leftFoot.rotation.x = THREE.MathUtils.lerp(rig.leftFoot.rotation.x, 0, 0.1);
    rig.rightFoot.rotation.x = THREE.MathUtils.lerp(rig.rightFoot.rotation.x, 0, 0.1);

    rig.leftWing.rotation.z = THREE.MathUtils.lerp(rig.leftWing.rotation.z, 0, 0.1);
    rig.rightWing.rotation.z = THREE.MathUtils.lerp(rig.rightWing.rotation.z, 0, 0.1);

    // Idle head glance
    const idleLook = Math.sin(t * 1.2) * 0.1;
    rig.head.rotation.y = idleLook;
    rig.head.position.z = 0.48;
    rig.head.position.y = 0.45 + breathe * 0.5;

    rig.tail.rotation.y = Math.sin(t * 4) * 0.08;
  }

  // Comb and wattle natural jiggle
  rig.comb.rotation.z = Math.sin(t * 8) * 0.06;
}
