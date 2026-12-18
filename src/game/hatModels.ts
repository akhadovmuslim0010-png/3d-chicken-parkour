import * as THREE from 'three';
import { ChickenHat } from '../types';

// Helper to create leather/fabric procedural texture
function createLeatherTexture(baseColor: string, secondaryColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = secondaryColor;
  for (let i = 0; i < 600; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = Math.random() * 2.5 + 0.5;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  return texture;
}

// Helper for woven straw texture (Sombrero)
function createStrawTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#d97706';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 2;
  for (let y = 0; y < 256; y += 8) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 1.5;
  for (let x = 0; x < 256; x += 12) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

// Helper for knitted wool texture (Beanie)
function createKnitTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 3;
  for (let y = 0; y < 256; y += 10) {
    for (let x = 0; x < 256; x += 12) {
      ctx.beginPath();
      ctx.arc(x + 6, y + 5, 4, 0, Math.PI);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

// Helper for tweed / plaid texture (Detective Deerstalker)
function createTweedTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#78716c';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#44403c';
  ctx.lineWidth = 4;
  for (let x = 0; x < 256; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y < 256; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 1.5;
  for (let x = 12; x < 256; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

export function createHatModel(hatType: ChickenHat): THREE.Group | null {
  if (hatType === 'none') return null;

  const hatGroup = new THREE.Group();
  hatGroup.name = `Hat_${hatType}`;

  switch (hatType) {
    case 'crown': {
      // Royal Golden Crown with Rubies and Sapphires
      const goldMat = new THREE.MeshStandardMaterial({
        color: '#fbbf24',
        metalness: 0.95,
        roughness: 0.15,
      });
      const rubyMat = new THREE.MeshStandardMaterial({
        color: '#dc2626',
        metalness: 0.2,
        roughness: 0.1,
        emissive: '#7f1d1d',
        emissiveIntensity: 0.3,
      });
      const sapphireMat = new THREE.MeshStandardMaterial({
        color: '#2563eb',
        metalness: 0.2,
        roughness: 0.1,
        emissive: '#1e3a8a',
        emissiveIntensity: 0.3,
      });
      const cushionMat = new THREE.MeshStandardMaterial({
        color: '#991b1b',
        roughness: 0.8,
      });

      // Crown Ring Base
      const ringGeom = new THREE.CylinderGeometry(0.24, 0.22, 0.08, 24);
      const ringMesh = new THREE.Mesh(ringGeom, goldMat);
      ringMesh.castShadow = true;
      hatGroup.add(ringMesh);

      // Velvet Cushion inside crown
      const cushionGeom = new THREE.SphereGeometry(0.2, 16, 12);
      cushionGeom.scale(1, 0.6, 1);
      const cushionMesh = new THREE.Mesh(cushionGeom, cushionMat);
      cushionMesh.position.set(0, 0.03, 0);
      hatGroup.add(cushionMesh);

      // 6 Pointed Golden Spikes + Jewels
      const numProngs = 6;
      for (let i = 0; i < numProngs; i++) {
        const angle = (i / numProngs) * Math.PI * 2;
        const px = Math.cos(angle) * 0.23;
        const pz = Math.sin(angle) * 0.23;

        // Spike Cone
        const spikeGeom = new THREE.ConeGeometry(0.045, 0.14, 8);
        const spikeMesh = new THREE.Mesh(spikeGeom, goldMat);
        spikeMesh.position.set(px, 0.1, pz);
        spikeMesh.castShadow = true;
        hatGroup.add(spikeMesh);

        // Gold sphere on peak
        const ballGeom = new THREE.SphereGeometry(0.022, 12, 12);
        const ballMesh = new THREE.Mesh(ballGeom, goldMat);
        ballMesh.position.set(px, 0.17, pz);
        hatGroup.add(ballMesh);

        // Gemstone on the band
        const gemGeom = new THREE.SphereGeometry(0.024, 8, 8);
        const gemMesh = new THREE.Mesh(gemGeom, i % 2 === 0 ? rubyMat : sapphireMat);
        gemMesh.position.set(Math.cos(angle) * 0.24, 0, Math.sin(angle) * 0.24);
        hatGroup.add(gemMesh);
      }

      hatGroup.position.set(0, 0.32, 0.05);
      hatGroup.rotation.x = -0.1;
      break;
    }

    case 'cowboy': {
      // Leather Cowboy Hat
      const leatherTex = createLeatherTexture('#78350f', '#451a03');
      const leatherMat = new THREE.MeshStandardMaterial({
        color: '#92400e',
        map: leatherTex,
        roughness: 0.55,
      });
      const bandMat = new THREE.MeshStandardMaterial({
        color: '#1c1917',
        roughness: 0.6,
      });
      const buckleMat = new THREE.MeshStandardMaterial({
        color: '#e2e8f0',
        metalness: 0.9,
        roughness: 0.2,
      });

      // Pinched Crown
      const crownGeom = new THREE.CylinderGeometry(0.18, 0.22, 0.22, 20);
      crownGeom.scale(0.85, 1, 1.15);
      const crownMesh = new THREE.Mesh(crownGeom, leatherMat);
      crownMesh.position.set(0, 0.11, 0);
      crownMesh.castShadow = true;
      hatGroup.add(crownMesh);

      // Top Crease (Dent)
      const dentGeom = new THREE.SphereGeometry(0.16, 16, 12);
      dentGeom.scale(0.5, 0.4, 1.2);
      const dentMesh = new THREE.Mesh(dentGeom, leatherMat);
      dentMesh.position.set(0, 0.21, 0);
      hatGroup.add(dentMesh);

      // Wide Curled Brim
      const brimGeom = new THREE.CylinderGeometry(0.48, 0.48, 0.02, 32);
      brimGeom.scale(0.8, 1, 1.25);
      const brimMesh = new THREE.Mesh(brimGeom, leatherMat);
      brimMesh.position.set(0, 0.01, 0);
      brimMesh.rotation.z = 0.06; // slight tilt
      brimMesh.castShadow = true;
      hatGroup.add(brimMesh);

      // Hat Band
      const bandGeom = new THREE.CylinderGeometry(0.225, 0.225, 0.035, 20);
      bandGeom.scale(0.86, 1, 1.16);
      const bandMesh = new THREE.Mesh(bandGeom, bandMat);
      bandMesh.position.set(0, 0.02, 0);
      hatGroup.add(bandMesh);

      // Silver Buckle
      const buckleGeom = new THREE.BoxGeometry(0.04, 0.04, 0.02);
      const buckleMesh = new THREE.Mesh(buckleGeom, buckleMat);
      buckleMesh.position.set(0, 0.02, 0.26);
      hatGroup.add(buckleMesh);

      hatGroup.position.set(0, 0.28, 0.05);
      hatGroup.rotation.x = -0.15;
      break;
    }

    case 'viking': {
      // Viking Horned Iron Helmet
      const ironMat = new THREE.MeshStandardMaterial({
        color: '#475569',
        metalness: 0.85,
        roughness: 0.35,
      });
      const goldTrimMat = new THREE.MeshStandardMaterial({
        color: '#d97706',
        metalness: 0.8,
        roughness: 0.25,
      });
      const hornMat = new THREE.MeshStandardMaterial({
        color: '#fef08a',
        roughness: 0.4,
      });

      // Helmet Skull Dome
      const domeGeom = new THREE.SphereGeometry(0.28, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2);
      const domeMesh = new THREE.Mesh(domeGeom, ironMat);
      domeMesh.castShadow = true;
      hatGroup.add(domeMesh);

      // Brow Band Rim
      const rimGeom = new THREE.CylinderGeometry(0.29, 0.29, 0.05, 24);
      const rimMesh = new THREE.Mesh(rimGeom, goldTrimMat);
      rimMesh.position.set(0, 0, 0);
      hatGroup.add(rimMesh);

      // Cross Band over top
      const crossGeom = new THREE.TorusGeometry(0.28, 0.02, 8, 24, Math.PI);
      const crossMesh1 = new THREE.Mesh(crossGeom, goldTrimMat);
      crossMesh1.rotation.x = -Math.PI / 2;
      hatGroup.add(crossMesh1);

      // Left & Right Curved Horns
      [-1, 1].forEach((side) => {
        const hornGroup = new THREE.Group();
        hornGroup.position.set(side * 0.24, 0.08, 0);

        // Socket
        const sockGeom = new THREE.CylinderGeometry(0.06, 0.07, 0.04, 12);
        const sockMesh = new THREE.Mesh(sockGeom, goldTrimMat);
        sockMesh.rotation.z = side * (Math.PI / 3);
        hornGroup.add(sockMesh);

        // Curved Horn Body
        const curvePoints = [
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(side * 0.12, 0.14, 0.04),
          new THREE.Vector3(side * 0.22, 0.28, -0.04),
          new THREE.Vector3(side * 0.18, 0.42, -0.08),
        ];
        const curve = new THREE.CatmullRomCurve3(curvePoints);
        const hornGeom = new THREE.TubeGeometry(curve, 20, 0.045, 10, false);
        const hornMesh = new THREE.Mesh(hornGeom, hornMat);
        hornMesh.castShadow = true;
        hornGroup.add(hornMesh);

        hatGroup.add(hornGroup);
      });

      hatGroup.position.set(0, 0.22, 0.06);
      hatGroup.rotation.x = -0.1;
      break;
    }

    case 'chef': {
      // Classic White Toque Blanche Chef Hat
      const chefMat = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        roughness: 0.9,
      });

      // Bottom Head Band
      const bandGeom = new THREE.CylinderGeometry(0.24, 0.24, 0.14, 24);
      const bandMesh = new THREE.Mesh(bandGeom, chefMat);
      bandMesh.position.set(0, 0.07, 0);
      bandMesh.castShadow = true;
      hatGroup.add(bandMesh);

      // Pleated Top Poof
      const poofGeom = new THREE.CylinderGeometry(0.38, 0.24, 0.32, 24);
      const poofMesh = new THREE.Mesh(poofGeom, chefMat);
      poofMesh.position.set(0, 0.28, 0);
      poofMesh.castShadow = true;
      hatGroup.add(poofMesh);

      // Top Dome Cap
      const topDomeGeom = new THREE.SphereGeometry(0.38, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2);
      const topDomeMesh = new THREE.Mesh(topDomeGeom, chefMat);
      topDomeMesh.position.set(0, 0.44, 0);
      hatGroup.add(topDomeMesh);

      hatGroup.position.set(0, 0.22, 0.04);
      hatGroup.rotation.x = -0.15;
      break;
    }

    case 'wizard': {
      // Mystical Wizard Cone Hat
      const wizardMat = new THREE.MeshStandardMaterial({
        color: '#1e1b4b',
        roughness: 0.6,
      });
      const starGoldMat = new THREE.MeshStandardMaterial({
        color: '#facc15',
        metalness: 0.8,
        roughness: 0.2,
        emissive: '#ca8a04',
        emissiveIntensity: 0.25,
      });

      // Wide Tilted Brim
      const brimGeom = new THREE.CylinderGeometry(0.48, 0.48, 0.02, 32);
      const brimMesh = new THREE.Mesh(brimGeom, wizardMat);
      brimMesh.castShadow = true;
      hatGroup.add(brimMesh);

      // Gold Band
      const bandGeom = new THREE.CylinderGeometry(0.24, 0.24, 0.04, 24);
      const bandMesh = new THREE.Mesh(bandGeom, starGoldMat);
      bandMesh.position.set(0, 0.03, 0);
      hatGroup.add(bandMesh);

      // Curved Tall Pointy Cone
      const coneCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.02, 0),
        new THREE.Vector3(0, 0.25, -0.02),
        new THREE.Vector3(0.04, 0.5, -0.1),
        new THREE.Vector3(0.12, 0.68, -0.22),
      ]);
      const coneGeom = new THREE.TubeGeometry(coneCurve, 24, 0.22, 16, false);
      // Scale radius along tube
      const coneMesh = new THREE.Mesh(
        new THREE.ConeGeometry(0.23, 0.65, 20),
        wizardMat
      );
      coneMesh.position.set(0.04, 0.32, -0.06);
      coneMesh.rotation.x = -0.2;
      coneMesh.rotation.z = -0.1;
      coneMesh.castShadow = true;
      hatGroup.add(coneMesh);

      // Star / Moon ornament on band
      const starGeom = new THREE.SphereGeometry(0.03, 8, 8);
      const starMesh = new THREE.Mesh(starGeom, starGoldMat);
      starMesh.position.set(0, 0.03, 0.25);
      hatGroup.add(starMesh);

      hatGroup.position.set(0, 0.28, 0.05);
      hatGroup.rotation.x = -0.15;
      break;
    }

    case 'tophat': {
      // Victorian Gentleman Silk Top Hat
      const silkMat = new THREE.MeshStandardMaterial({
        color: '#09090b',
        roughness: 0.35,
        metalness: 0.1,
      });
      const ribbonMat = new THREE.MeshStandardMaterial({
        color: '#dc2626',
        roughness: 0.4,
        metalness: 0.2,
      });
      const buckleMat = new THREE.MeshStandardMaterial({
        color: '#facc15',
        metalness: 0.9,
        roughness: 0.1,
      });

      // Brim
      const brimGeom = new THREE.CylinderGeometry(0.42, 0.42, 0.02, 32);
      brimGeom.scale(0.9, 1, 1.1);
      const brimMesh = new THREE.Mesh(brimGeom, silkMat);
      brimMesh.castShadow = true;
      hatGroup.add(brimMesh);

      // Cylinder Crown
      const cylinderGeom = new THREE.CylinderGeometry(0.26, 0.24, 0.42, 24);
      cylinderGeom.scale(0.9, 1, 1.1);
      const cylinderMesh = new THREE.Mesh(cylinderGeom, silkMat);
      cylinderMesh.position.set(0, 0.21, 0);
      cylinderMesh.castShadow = true;
      hatGroup.add(cylinderMesh);

      // Satin Crimson Ribbon
      const ribbonGeom = new THREE.CylinderGeometry(0.245, 0.242, 0.07, 24);
      ribbonGeom.scale(0.91, 1, 1.11);
      const ribbonMesh = new THREE.Mesh(ribbonGeom, ribbonMat);
      ribbonMesh.position.set(0, 0.04, 0);
      hatGroup.add(ribbonMesh);

      // Golden Pin
      const pinGeom = new THREE.BoxGeometry(0.04, 0.04, 0.02);
      const pinMesh = new THREE.Mesh(pinGeom, buckleMat);
      pinMesh.position.set(0, 0.04, 0.27);
      hatGroup.add(pinMesh);

      hatGroup.position.set(0, 0.28, 0.05);
      hatGroup.rotation.x = -0.15;
      break;
    }

    case 'pirate': {
      // Tricorn Pirate Captain Hat
      const pirateMat = new THREE.MeshStandardMaterial({
        color: '#18181b',
        roughness: 0.6,
      });
      const goldTrimMat = new THREE.MeshStandardMaterial({
        color: '#fbbf24',
        metalness: 0.8,
        roughness: 0.3,
      });
      const skullMat = new THREE.MeshStandardMaterial({
        color: '#f8fafc',
        roughness: 0.2,
      });

      // Center Dome
      const crownGeom = new THREE.CylinderGeometry(0.22, 0.25, 0.16, 20);
      const crownMesh = new THREE.Mesh(crownGeom, pirateMat);
      crownMesh.position.set(0, 0.08, 0);
      crownMesh.castShadow = true;
      hatGroup.add(crownMesh);

      // 3 Folded Upturned Brims (Tricorn)
      const angles = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3];
      angles.forEach((ang) => {
        const flapGeom = new THREE.BoxGeometry(0.35, 0.18, 0.03);
        const flapMesh = new THREE.Mesh(flapGeom, pirateMat);
        flapMesh.position.set(Math.sin(ang) * 0.24, 0.12, Math.cos(ang) * 0.24);
        flapMesh.rotation.y = ang;
        flapMesh.rotation.x = 0.45;
        flapMesh.castShadow = true;
        hatGroup.add(flapMesh);

        // Gold Trim along edge
        const trimGeom = new THREE.BoxGeometry(0.36, 0.03, 0.035);
        const trimMesh = new THREE.Mesh(trimGeom, goldTrimMat);
        trimMesh.position.set(Math.sin(ang) * 0.25, 0.2, Math.cos(ang) * 0.25);
        trimMesh.rotation.y = ang;
        trimMesh.rotation.x = 0.45;
        hatGroup.add(trimMesh);
      });

      // Skull emblem on front
      const skullGeom = new THREE.SphereGeometry(0.04, 12, 12);
      const skullMesh = new THREE.Mesh(skullGeom, skullMat);
      skullMesh.position.set(0, 0.14, 0.28);
      hatGroup.add(skullMesh);

      hatGroup.position.set(0, 0.26, 0.05);
      hatGroup.rotation.x = -0.15;
      break;
    }

    case 'beanie': {
      // Knitted Winter Beanie with Fluffy Pom-Pom
      const knitTex = createKnitTexture();
      const knitMat = new THREE.MeshStandardMaterial({
        color: '#ef4444',
        map: knitTex,
        roughness: 0.85,
      });
      const cuffMat = new THREE.MeshStandardMaterial({
        color: '#f8fafc',
        roughness: 0.9,
      });
      const pomMat = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        roughness: 0.95,
      });

      // Beanie Folded White Cuff
      const cuffGeom = new THREE.TorusGeometry(0.26, 0.05, 12, 24);
      cuffGeom.scale(0.9, 1, 1.05);
      const cuffMesh = new THREE.Mesh(cuffGeom, cuffMat);
      cuffMesh.rotation.x = Math.PI / 2;
      cuffMesh.position.set(0, 0.02, 0);
      hatGroup.add(cuffMesh);

      // Red Knitted Cap Dome
      const domeGeom = new THREE.SphereGeometry(0.27, 24, 16, 0, Math.PI * 2, 0, Math.PI / 1.7);
      domeGeom.scale(0.9, 1.15, 1.05);
      const domeMesh = new THREE.Mesh(domeGeom, knitMat);
      domeMesh.castShadow = true;
      hatGroup.add(domeMesh);

      // Pom-Pom on Top
      const pomGeom = new THREE.SphereGeometry(0.09, 16, 16);
      const pomMesh = new THREE.Mesh(pomGeom, pomMat);
      pomMesh.position.set(0, 0.32, -0.02);
      pomMesh.castShadow = true;
      hatGroup.add(pomMesh);

      hatGroup.position.set(0, 0.22, 0.04);
      hatGroup.rotation.x = -0.12;
      break;
    }

    case 'cap': {
      // Baseball Snapback Cap
      const capMat = new THREE.MeshStandardMaterial({
        color: '#2563eb',
        roughness: 0.65,
      });
      const visorMat = new THREE.MeshStandardMaterial({
        color: '#f59e0b',
        roughness: 0.5,
      });
      const buttonMat = new THREE.MeshStandardMaterial({
        color: '#f8fafc',
        roughness: 0.3,
      });

      // Cap Dome
      const domeGeom = new THREE.SphereGeometry(0.27, 20, 16, 0, Math.PI * 2, 0, Math.PI / 1.8);
      domeGeom.scale(0.9, 0.95, 1.05);
      const domeMesh = new THREE.Mesh(domeGeom, capMat);
      domeMesh.castShadow = true;
      hatGroup.add(domeMesh);

      // Front Visor / Peak
      const visorGeom = new THREE.CylinderGeometry(0.34, 0.34, 0.025, 20, 1, false, 0, Math.PI * 0.6);
      const visorMesh = new THREE.Mesh(visorGeom, visorMat);
      visorMesh.position.set(0, 0.02, 0.16);
      visorMesh.rotation.y = -Math.PI * 0.3;
      visorMesh.rotation.x = 0.2;
      visorMesh.castShadow = true;
      hatGroup.add(visorMesh);

      // Top Button
      const buttonGeom = new THREE.SphereGeometry(0.03, 12, 12);
      const buttonMesh = new THREE.Mesh(buttonGeom, buttonMat);
      buttonMesh.position.set(0, 0.25, 0);
      hatGroup.add(buttonMesh);

      hatGroup.position.set(0, 0.23, 0.04);
      hatGroup.rotation.x = -0.15;
      break;
    }

    case 'party': {
      // Colorful Party Hat
      const partyMat = new THREE.MeshStandardMaterial({
        color: '#ec4899',
        roughness: 0.4,
      });
      const tinselMat = new THREE.MeshStandardMaterial({
        color: '#facc15',
        metalness: 0.8,
        roughness: 0.2,
      });

      // Striped Cone
      const coneGeom = new THREE.ConeGeometry(0.2, 0.48, 20);
      const coneMesh = new THREE.Mesh(coneGeom, partyMat);
      coneMesh.position.set(0, 0.24, 0);
      coneMesh.castShadow = true;
      hatGroup.add(coneMesh);

      // Tinsel Fringe at Top
      const tinselGeom = new THREE.SphereGeometry(0.06, 12, 12);
      const tinselMesh = new THREE.Mesh(tinselGeom, tinselMat);
      tinselMesh.position.set(0, 0.49, 0);
      hatGroup.add(tinselMesh);

      // Base Rim Trim
      const rimGeom = new THREE.TorusGeometry(0.2, 0.02, 8, 20);
      const rimMesh = new THREE.Mesh(rimGeom, tinselMat);
      rimMesh.rotation.x = Math.PI / 2;
      hatGroup.add(rimMesh);

      hatGroup.position.set(0, 0.28, 0.05);
      hatGroup.rotation.x = -0.12;
      break;
    }

    case 'space_helmet': {
      // Astronaut Visor Bubble Helmet
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: '#06b6d4',
        transparent: true,
        opacity: 0.45,
        roughness: 0.1,
        metalness: 0.1,
        transmission: 0.8,
        ior: 1.4,
      });
      const metalMat = new THREE.MeshStandardMaterial({
        color: '#e2e8f0',
        metalness: 0.9,
        roughness: 0.25,
      });
      const visorGoldMat = new THREE.MeshStandardMaterial({
        color: '#f59e0b',
        metalness: 0.95,
        roughness: 0.15,
        transparent: true,
        opacity: 0.7,
      });

      // Clear Bubble Sphere
      const bubbleGeom = new THREE.SphereGeometry(0.38, 24, 20);
      const bubbleMesh = new THREE.Mesh(bubbleGeom, glassMat);
      bubbleMesh.position.set(0, 0.12, 0.06);
      hatGroup.add(bubbleMesh);

      // Gold Tint Front Visor Strip
      const visorGeom = new THREE.SphereGeometry(0.385, 20, 16, 0, Math.PI, 0, Math.PI / 2.2);
      const visorMesh = new THREE.Mesh(visorGeom, visorGoldMat);
      visorMesh.position.set(0, 0.12, 0.06);
      visorMesh.rotation.x = 0.3;
      hatGroup.add(visorMesh);

      // Collar Metal Ring
      const collarGeom = new THREE.TorusGeometry(0.32, 0.04, 12, 24);
      const collarMesh = new THREE.Mesh(collarGeom, metalMat);
      collarMesh.rotation.x = Math.PI / 2;
      collarMesh.position.set(0, -0.12, 0.05);
      hatGroup.add(collarMesh);

      // Side Radio Comm Module
      [-1, 1].forEach((side) => {
        const commGeom = new THREE.CylinderGeometry(0.05, 0.05, 0.08, 12);
        const commMesh = new THREE.Mesh(commGeom, metalMat);
        commMesh.position.set(side * 0.36, 0.12, 0.06);
        commMesh.rotation.z = Math.PI / 2;
        hatGroup.add(commMesh);
      });

      hatGroup.position.set(0, 0.18, 0.02);
      break;
    }

    case 'ninja_headband': {
      // Shinobi Forehead Bandana with Metal Plate & Flowing Ribbon Tails
      const clothMat = new THREE.MeshStandardMaterial({
        color: '#b91c1c',
        roughness: 0.7,
      });
      const plateMat = new THREE.MeshStandardMaterial({
        color: '#94a3b8',
        metalness: 0.95,
        roughness: 0.2,
      });

      // Headband Ring
      const bandGeom = new THREE.TorusGeometry(0.28, 0.035, 12, 24);
      bandGeom.scale(0.88, 1, 1.02);
      const bandMesh = new THREE.Mesh(bandGeom, clothMat);
      bandMesh.rotation.x = Math.PI / 2 - 0.15;
      bandMesh.position.set(0, 0.08, 0.06);
      hatGroup.add(bandMesh);

      // Curved Engraved Forehead Metal Plate
      const plateGeom = new THREE.CylinderGeometry(0.29, 0.29, 0.08, 16, 1, true, -0.4, 0.8);
      const plateMesh = new THREE.Mesh(plateGeom, plateMat);
      plateMesh.position.set(0, 0.08, 0.06);
      plateMesh.rotation.x = 0.15;
      hatGroup.add(plateMesh);

      // Back Ribbon Tails (trailing in the wind)
      const tail1Geom = new THREE.BoxGeometry(0.05, 0.32, 0.015);
      const tail1Mesh = new THREE.Mesh(tail1Geom, clothMat);
      tail1Mesh.position.set(-0.04, -0.05, -0.28);
      tail1Mesh.rotation.x = -0.5;
      tail1Mesh.rotation.z = 0.15;
      hatGroup.add(tail1Mesh);

      const tail2Geom = new THREE.BoxGeometry(0.045, 0.38, 0.015);
      const tail2Mesh = new THREE.Mesh(tail2Geom, clothMat);
      tail2Mesh.position.set(0.04, -0.08, -0.3);
      tail2Mesh.rotation.x = -0.6;
      tail2Mesh.rotation.z = -0.2;
      hatGroup.add(tail2Mesh);

      hatGroup.position.set(0, 0.18, 0.04);
      break;
    }

    case 'sombrero': {
      // Mexican Straw Sombrero with Festive Zigzag Patterns
      const strawTex = createStrawTexture();
      const strawMat = new THREE.MeshStandardMaterial({
        color: '#f59e0b',
        map: strawTex,
        roughness: 0.75,
      });
      const serapeMat = new THREE.MeshStandardMaterial({
        color: '#ef4444',
        roughness: 0.6,
      });

      // Wide Curled Brim
      const brimGeom = new THREE.CylinderGeometry(0.55, 0.52, 0.03, 32);
      const brimMesh = new THREE.Mesh(brimGeom, strawMat);
      brimMesh.castShadow = true;
      hatGroup.add(brimMesh);

      // Curled Edge Ring
      const rimGeom = new THREE.TorusGeometry(0.54, 0.025, 8, 32);
      const rimMesh = new THREE.Mesh(rimGeom, serapeMat);
      rimMesh.rotation.x = Math.PI / 2;
      rimMesh.position.set(0, 0.02, 0);
      hatGroup.add(rimMesh);

      // Pointed Straw Crown
      const crownGeom = new THREE.ConeGeometry(0.24, 0.34, 20);
      const crownMesh = new THREE.Mesh(crownGeom, strawMat);
      crownMesh.position.set(0, 0.17, 0);
      crownMesh.castShadow = true;
      hatGroup.add(crownMesh);

      // Festive Color Band
      const bandGeom = new THREE.CylinderGeometry(0.245, 0.245, 0.05, 20);
      const bandMesh = new THREE.Mesh(bandGeom, serapeMat);
      bandMesh.position.set(0, 0.03, 0);
      hatGroup.add(bandMesh);

      hatGroup.position.set(0, 0.28, 0.05);
      hatGroup.rotation.x = -0.15;
      break;
    }

    case 'detective': {
      // Sherlock Holmes Deerstalker Tweed Hat
      const tweedTex = createTweedTexture();
      const tweedMat = new THREE.MeshStandardMaterial({
        color: '#a8a29e',
        map: tweedTex,
        roughness: 0.8,
      });
      const ribbonMat = new THREE.MeshStandardMaterial({
        color: '#44403c',
        roughness: 0.6,
      });

      // Tweed Dome Cap
      const domeGeom = new THREE.SphereGeometry(0.28, 20, 16, 0, Math.PI * 2, 0, Math.PI / 1.7);
      domeGeom.scale(0.88, 0.95, 1.15);
      const domeMesh = new THREE.Mesh(domeGeom, tweedMat);
      domeMesh.castShadow = true;
      hatGroup.add(domeMesh);

      // Front Visor
      const frontVisorGeom = new THREE.CylinderGeometry(0.34, 0.34, 0.02, 20, 1, false, 0, Math.PI * 0.5);
      const frontVisor = new THREE.Mesh(frontVisorGeom, tweedMat);
      frontVisor.position.set(0, 0.02, 0.16);
      frontVisor.rotation.y = -Math.PI * 0.25;
      frontVisor.rotation.x = 0.22;
      hatGroup.add(frontVisor);

      // Rear Visor
      const rearVisor = new THREE.Mesh(frontVisorGeom, tweedMat);
      rearVisor.position.set(0, 0.02, -0.16);
      rearVisor.rotation.y = Math.PI * 0.75;
      rearVisor.rotation.x = 0.22;
      hatGroup.add(rearVisor);

      // Tied Ear Flap Bow on Top
      const bowGeom = new THREE.BoxGeometry(0.08, 0.04, 0.04);
      const bowMesh = new THREE.Mesh(bowGeom, ribbonMat);
      bowMesh.position.set(0, 0.26, 0);
      hatGroup.add(bowMesh);

      hatGroup.position.set(0, 0.24, 0.04);
      hatGroup.rotation.x = -0.12;
      break;
    }

    case 'engineer': {
      // Ultra Realistic Construction / Engineer Hard Hat (Sarı Mühəndis Kaskası)
      const helmetMat = new THREE.MeshStandardMaterial({
        color: '#facc15', // High-visibility safety yellow
        roughness: 0.25,
        metalness: 0.1,
      });
      const rimMat = new THREE.MeshStandardMaterial({
        color: '#eab308',
        roughness: 0.3,
      });
      const reflectStripeMat = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        roughness: 0.15,
        metalness: 0.4,
        emissive: '#fef08a',
        emissiveIntensity: 0.25,
      });
      const lampMat = new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        roughness: 0.1,
        metalness: 0.8,
        emissive: '#0284c7',
        emissiveIntensity: 0.5,
      });

      // Protective Dome Shell
      const helmetDomeGeom = new THREE.SphereGeometry(0.3, 24, 20, 0, Math.PI * 2, 0, Math.PI / 1.75);
      helmetDomeGeom.scale(0.9, 1.0, 1.15);
      const helmetDome = new THREE.Mesh(helmetDomeGeom, helmetMat);
      helmetDome.castShadow = true;
      hatGroup.add(helmetDome);

      // Center Reinforcing Ridge
      const ridgeGeom = new THREE.BoxGeometry(0.06, 0.12, 0.52);
      const ridgeMesh = new THREE.Mesh(ridgeGeom, helmetMat);
      ridgeMesh.position.set(0, 0.22, 0);
      hatGroup.add(ridgeMesh);

      // Wide Safety Brim
      const brimGeom = new THREE.CylinderGeometry(0.38, 0.38, 0.025, 24);
      brimGeom.scale(0.9, 1, 1.15);
      const brimMesh = new THREE.Mesh(brimGeom, rimMat);
      brimMesh.position.set(0, 0.02, 0);
      brimMesh.castShadow = true;
      hatGroup.add(brimMesh);

      // Front Safety Shade Extended Visor
      const frontVisorGeom = new THREE.CylinderGeometry(0.38, 0.38, 0.025, 24, 1, false, 0, Math.PI * 0.6);
      const frontVisor = new THREE.Mesh(frontVisorGeom, rimMat);
      frontVisor.position.set(0, 0.02, 0.12);
      frontVisor.rotation.y = -Math.PI * 0.3;
      frontVisor.rotation.x = 0.1;
      hatGroup.add(frontVisor);

      // Reflective Safety Tape
      const tapeGeom = new THREE.CylinderGeometry(0.31, 0.31, 0.035, 24);
      tapeGeom.scale(0.9, 1, 1.15);
      const tapeMesh = new THREE.Mesh(tapeGeom, reflectStripeMat);
      tapeMesh.position.set(0, 0.08, 0);
      hatGroup.add(tapeMesh);

      // Mining / Engineer Headlamp Mount
      const lampHolderGeom = new THREE.BoxGeometry(0.09, 0.06, 0.05);
      const lampHolder = new THREE.Mesh(lampHolderGeom, new THREE.MeshStandardMaterial({ color: '#1e293b' }));
      lampHolder.position.set(0, 0.14, 0.3);
      const lampGeom = new THREE.CylinderGeometry(0.035, 0.035, 0.03, 16);
      lampGeom.rotateX(Math.PI / 2);
      const lampMesh = new THREE.Mesh(lampGeom, lampMat);
      lampMesh.position.set(0, 0.14, 0.33);
      hatGroup.add(lampHolder, lampMesh);

      hatGroup.position.set(0, 0.24, 0.04);
      hatGroup.rotation.x = -0.12;
      break;
    }

    case 'aviator': {
      // Vintage Pilot Leather Helmet with Brass Goggles
      const leatherTex = createLeatherTexture('#78350f', '#451a03');
      const leatherMat = new THREE.MeshStandardMaterial({
        color: '#78350f',
        map: leatherTex,
        roughness: 0.7,
      });
      const goggleFrameMat = new THREE.MeshStandardMaterial({
        color: '#d97706',
        metalness: 0.85,
        roughness: 0.2,
      });
      const goggleLensMat = new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        metalness: 0.3,
        roughness: 0.1,
        transparent: true,
        opacity: 0.8,
      });

      // Leather Aviator Cap Dome
      const aviatorCapGeom = new THREE.SphereGeometry(0.29, 20, 16, 0, Math.PI * 2, 0, Math.PI / 1.7);
      aviatorCapGeom.scale(0.9, 0.95, 1.1);
      const aviatorCap = new THREE.Mesh(aviatorCapGeom, leatherMat);
      aviatorCap.castShadow = true;
      hatGroup.add(aviatorCap);

      // Side Ear Flaps
      const flapGeom = new THREE.BoxGeometry(0.04, 0.22, 0.16);
      const leftFlap = new THREE.Mesh(flapGeom, leatherMat);
      leftFlap.position.set(-0.25, -0.05, 0);
      leftFlap.rotation.z = 0.15;
      const rightFlap = new THREE.Mesh(flapGeom, leatherMat);
      rightFlap.position.set(0.25, -0.05, 0);
      rightFlap.rotation.z = -0.15;
      hatGroup.add(leftFlap, rightFlap);

      // Goggle Strap
      const strapGeom = new THREE.CylinderGeometry(0.3, 0.3, 0.04, 20);
      const strapMesh = new THREE.Mesh(strapGeom, new THREE.MeshStandardMaterial({ color: '#1c1917' }));
      strapMesh.position.set(0, 0.15, 0);
      hatGroup.add(strapMesh);

      // Left Goggle Ring & Lens
      const goggleRingGeom = new THREE.TorusGeometry(0.07, 0.02, 12, 20);
      const leftGoggleRing = new THREE.Mesh(goggleRingGeom, goggleFrameMat);
      leftGoggleRing.position.set(-0.1, 0.15, 0.26);
      const leftLensGeom = new THREE.CircleGeometry(0.065, 16);
      const leftLens = new THREE.Mesh(leftLensGeom, goggleLensMat);
      leftLens.position.set(-0.1, 0.15, 0.26);
      hatGroup.add(leftGoggleRing, leftLens);

      // Right Goggle Ring & Lens
      const rightGoggleRing = new THREE.Mesh(goggleRingGeom, goggleFrameMat);
      rightGoggleRing.position.set(0.1, 0.15, 0.26);
      const rightLens = new THREE.Mesh(leftLensGeom, goggleLensMat);
      rightLens.position.set(0.1, 0.15, 0.26);
      hatGroup.add(rightGoggleRing, rightLens);

      hatGroup.position.set(0, 0.24, 0.04);
      hatGroup.rotation.x = -0.12;
      break;
    }

    case 'graduate': {
      // Academic Mortarboard Graduation Cap
      const blackFabricMat = new THREE.MeshStandardMaterial({
        color: '#09090b',
        roughness: 0.6,
      });
      const goldTasselMat = new THREE.MeshStandardMaterial({
        color: '#fbbf24',
        metalness: 0.7,
        roughness: 0.3,
      });

      // Skull Base Cap
      const capBaseGeom = new THREE.CylinderGeometry(0.24, 0.26, 0.14, 20);
      const capBase = new THREE.Mesh(capBaseGeom, blackFabricMat);
      hatGroup.add(capBase);

      // Flat Diamond Board
      const boardGeom = new THREE.BoxGeometry(0.56, 0.025, 0.56);
      const boardMesh = new THREE.Mesh(boardGeom, blackFabricMat);
      boardMesh.position.set(0, 0.1, 0);
      boardMesh.rotation.y = Math.PI / 4;
      boardMesh.castShadow = true;
      hatGroup.add(boardMesh);

      // Center Button
      const btnGeom = new THREE.SphereGeometry(0.03, 12, 12);
      const btnMesh = new THREE.Mesh(btnGeom, goldTasselMat);
      btnMesh.position.set(0, 0.12, 0);
      hatGroup.add(btnMesh);

      // Hanging Golden Tassel
      const tasselCordGeom = new THREE.CylinderGeometry(0.008, 0.008, 0.26, 8);
      const tasselCord = new THREE.Mesh(tasselCordGeom, goldTasselMat);
      tasselCord.position.set(0.16, 0.02, 0.16);
      tasselCord.rotation.z = -0.5;
      const tasselTuftGeom = new THREE.ConeGeometry(0.03, 0.1, 12);
      const tasselTuft = new THREE.Mesh(tasselTuftGeom, goldTasselMat);
      tasselTuft.position.set(0.25, -0.1, 0.25);
      hatGroup.add(tasselCord, tasselTuft);

      hatGroup.position.set(0, 0.28, 0.05);
      hatGroup.rotation.x = -0.15;
      break;
    }

    case 'beret': {
      // French Artist Classic Beret
      const beretMat = new THREE.MeshStandardMaterial({
        color: '#be123c', // Rich Artist Carmine Red
        roughness: 0.7,
      });

      const beretGeom = new THREE.SphereGeometry(0.34, 24, 16);
      beretGeom.scale(1.1, 0.35, 1.1);
      const beretMesh = new THREE.Mesh(beretGeom, beretMat);
      beretMesh.castShadow = true;
      hatGroup.add(beretMesh);

      // Stalk on top
      const stalkGeom = new THREE.CylinderGeometry(0.015, 0.015, 0.05, 8);
      const stalkMesh = new THREE.Mesh(stalkGeom, beretMat);
      stalkMesh.position.set(0, 0.13, 0);
      hatGroup.add(stalkMesh);

      hatGroup.position.set(0, 0.28, 0.04);
      hatGroup.rotation.z = -0.25; // Stylish slant
      hatGroup.rotation.x = -0.1;
      break;
    }

    case 'fedora': {
      // Classic Gangster / Jazz Fedora Hat
      const feltMat = new THREE.MeshStandardMaterial({
        color: '#1e293b', // Midnight slate felt
        roughness: 0.65,
      });
      const bandMat = new THREE.MeshStandardMaterial({
        color: '#dc2626', // Crimson silk band
        roughness: 0.4,
      });

      // Creased Crown
      const fedoraCrownGeom = new THREE.CylinderGeometry(0.2, 0.24, 0.24, 20);
      fedoraCrownGeom.scale(0.85, 1, 1.1);
      const fedoraCrown = new THREE.Mesh(fedoraCrownGeom, feltMat);
      fedoraCrown.position.set(0, 0.12, 0);
      fedoraCrown.castShadow = true;
      hatGroup.add(fedoraCrown);

      // Brim with curved back
      const brimGeom = new THREE.CylinderGeometry(0.42, 0.42, 0.02, 24);
      brimGeom.scale(0.9, 1, 1.15);
      const brimMesh = new THREE.Mesh(brimGeom, feltMat);
      brimMesh.castShadow = true;
      hatGroup.add(brimMesh);

      // Hat Band
      const bandGeom = new THREE.CylinderGeometry(0.242, 0.242, 0.04, 20);
      bandGeom.scale(0.85, 1, 1.1);
      const bandMesh = new THREE.Mesh(bandGeom, bandMat);
      bandMesh.position.set(0, 0.04, 0);
      hatGroup.add(bandMesh);

      hatGroup.position.set(0, 0.26, 0.04);
      hatGroup.rotation.x = -0.12;
      break;
    }
  }

  return hatGroup;
}
