import * as THREE from 'three';
import { ChickenCostume, ChickenNeckwear } from '../types';

// Procedural texture helpers
function createFloralHawaiiTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0284c7'; // Tropical ocean blue
  ctx.fillRect(0, 0, 256, 256);

  // Hibiscus flowers and palm leaves
  const colors = ['#f43f5e', '#fbbf24', '#ffffff', '#10b981'];
  for (let i = 0; i < 40; i++) {
    const cx = Math.random() * 256;
    const cy = Math.random() * 256;
    const col = colors[i % colors.length];
    ctx.fillStyle = col;
    for (let p = 0; p < 5; p++) {
      const angle = (p * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.ellipse(
        cx + Math.cos(angle) * 10,
        cy + Math.sin(angle) * 10,
        8,
        5,
        angle,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  return texture;
}

// -------------------------------------------------------------
// COSTUME MODEL BUILDER
// -------------------------------------------------------------
export function createCostumeModel(costume: ChickenCostume): THREE.Group | null {
  if (costume === 'none') return null;

  const costumeGroup = new THREE.Group();
  costumeGroup.name = `Costume_${costume}`;

  switch (costume) {
    case 'tuxedo': {
      // Formal Tuxedo Suit Jacket & White Shirt Front
      const blackFabricMat = new THREE.MeshStandardMaterial({
        color: '#09090b',
        roughness: 0.5,
      });
      const whiteShirtMat = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        roughness: 0.3,
      });
      const satinLapelMat = new THREE.MeshStandardMaterial({
        color: '#18181b',
        roughness: 0.2,
        metalness: 0.3,
      });
      const goldButtonMat = new THREE.MeshStandardMaterial({
        color: '#fbbf24',
        metalness: 0.8,
        roughness: 0.2,
      });

      // Jacket Body Wrap
      const jacketGeom = new THREE.SphereGeometry(0.56, 24, 20);
      jacketGeom.scale(0.86, 0.96, 1.22);
      const jacketMesh = new THREE.Mesh(jacketGeom, blackFabricMat);
      jacketMesh.castShadow = true;
      costumeGroup.add(jacketMesh);

      // White Shirt Chest Triangle
      const shirtGeom = new THREE.CylinderGeometry(0.28, 0.35, 0.45, 16, 1, false, 0, Math.PI * 0.7);
      shirtGeom.rotateY(-Math.PI * 0.35);
      const shirtMesh = new THREE.Mesh(shirtGeom, whiteShirtMat);
      shirtMesh.position.set(0, 0.05, 0.38);
      costumeGroup.add(shirtMesh);

      // Left & Right Satin Lapels
      const lapelGeom = new THREE.BoxGeometry(0.08, 0.42, 0.04);
      const leftLapel = new THREE.Mesh(lapelGeom, satinLapelMat);
      leftLapel.position.set(-0.16, 0.05, 0.45);
      leftLapel.rotation.z = -0.3;
      leftLapel.rotation.y = 0.25;

      const rightLapel = new THREE.Mesh(lapelGeom, satinLapelMat);
      rightLapel.position.set(0.16, 0.05, 0.45);
      rightLapel.rotation.z = 0.3;
      rightLapel.rotation.y = -0.25;
      costumeGroup.add(leftLapel, rightLapel);

      // Gold Buttons
      for (let i = 0; i < 2; i++) {
        const btnGeom = new THREE.CylinderGeometry(0.02, 0.02, 0.02, 12);
        btnGeom.rotateX(Math.PI / 2);
        const btn = new THREE.Mesh(btnGeom, goldButtonMat);
        btn.position.set(0, -0.1 - i * 0.12, 0.53);
        costumeGroup.add(btn);
      }
      break;
    }

    case 'engineer_vest': {
      // High-Visibility Construction / Engineer Safety Vest
      const hiVisOrangeMat = new THREE.MeshStandardMaterial({
        color: '#f97316', // Safety bright orange
        roughness: 0.4,
      });
      const retroReflectiveMat = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        roughness: 0.15,
        metalness: 0.5,
        emissive: '#fef08a',
        emissiveIntensity: 0.4,
      });

      // Vest Body Shell
      const vestGeom = new THREE.SphereGeometry(0.565, 24, 20);
      vestGeom.scale(0.86, 0.95, 1.2);
      const vestMesh = new THREE.Mesh(vestGeom, hiVisOrangeMat);
      vestMesh.castShadow = true;
      costumeGroup.add(vestMesh);

      // Upper Reflective Horizontal Stripe
      const topStripeGeom = new THREE.CylinderGeometry(0.5, 0.5, 0.05, 24);
      topStripeGeom.scale(0.88, 1, 1.2);
      const topStripe = new THREE.Mesh(topStripeGeom, retroReflectiveMat);
      topStripe.position.set(0, 0.1, 0);
      costumeGroup.add(topStripe);

      // Lower Reflective Horizontal Stripe
      const bottomStripe = new THREE.Mesh(topStripeGeom, retroReflectiveMat);
      bottomStripe.position.set(0, -0.12, 0);
      costumeGroup.add(bottomStripe);

      // Front Vertical Shoulder Straps
      const strapGeom = new THREE.BoxGeometry(0.06, 0.45, 0.03);
      const leftStrap = new THREE.Mesh(strapGeom, retroReflectiveMat);
      leftStrap.position.set(-0.18, 0.02, 0.45);
      leftStrap.rotation.y = 0.25;

      const rightStrap = new THREE.Mesh(strapGeom, retroReflectiveMat);
      rightStrap.position.set(0.18, 0.02, 0.45);
      rightStrap.rotation.y = -0.25;
      costumeGroup.add(leftStrap, rightStrap);
      break;
    }

    case 'superhero_cape': {
      // Majestic Flowing Superhero Cape
      const capeMat = new THREE.MeshStandardMaterial({
        color: '#dc2626', // Hero Red
        roughness: 0.4,
        side: THREE.DoubleSide,
      });
      const goldEmblemMat = new THREE.MeshStandardMaterial({
        color: '#fbbf24',
        metalness: 0.8,
        roughness: 0.2,
      });

      // Flowing curved cape sheet
      const capeShape = new THREE.Shape();
      capeShape.moveTo(-0.25, 0.2);
      capeShape.lineTo(0.25, 0.2);
      capeShape.lineTo(0.45, -0.75);
      capeShape.quadraticCurveTo(0, -0.85, -0.45, -0.75);
      capeShape.lineTo(-0.25, 0.2);

      const capeGeom = new THREE.ShapeGeometry(capeShape);
      const capeMesh = new THREE.Mesh(capeGeom, capeMat);
      capeMesh.position.set(0, 0.25, -0.45);
      capeMesh.rotation.x = -0.35; // Flowing back
      capeMesh.castShadow = true;
      costumeGroup.add(capeMesh);

      // Gold Clasp on Shoulders
      const claspGeom = new THREE.TorusGeometry(0.18, 0.025, 8, 20, Math.PI);
      const clasp = new THREE.Mesh(claspGeom, goldEmblemMat);
      clasp.position.set(0, 0.35, 0.15);
      clasp.rotation.x = Math.PI / 2;
      costumeGroup.add(clasp);
      break;
    }

    case 'lab_coat': {
      // White Scientist / Doctor Lab Coat
      const coatMat = new THREE.MeshStandardMaterial({
        color: '#f8fafc',
        roughness: 0.5,
      });
      const penMat = new THREE.MeshStandardMaterial({
        color: '#0284c7',
        roughness: 0.2,
      });

      const coatGeom = new THREE.SphereGeometry(0.56, 24, 20);
      coatGeom.scale(0.86, 0.98, 1.23);
      const coatMesh = new THREE.Mesh(coatGeom, coatMat);
      coatMesh.castShadow = true;
      costumeGroup.add(coatMesh);

      // Breast Pocket
      const pocketGeom = new THREE.BoxGeometry(0.12, 0.1, 0.02);
      const pocket = new THREE.Mesh(pocketGeom, coatMat);
      pocket.position.set(-0.22, 0.08, 0.44);
      pocket.rotation.y = 0.3;

      // Pen inside pocket
      const penGeom = new THREE.CylinderGeometry(0.01, 0.01, 0.08, 8);
      const pen = new THREE.Mesh(penGeom, penMat);
      pen.position.set(-0.22, 0.12, 0.45);
      costumeGroup.add(pocket, pen);
      break;
    }

    case 'leather_jacket': {
      // Badass Biker Black Leather Jacket with Silver Zipper
      const leatherMat = new THREE.MeshStandardMaterial({
        color: '#18181b',
        roughness: 0.35,
        metalness: 0.1,
      });
      const chromeMat = new THREE.MeshStandardMaterial({
        color: '#e2e8f0',
        metalness: 0.9,
        roughness: 0.15,
      });

      const jacketGeom = new THREE.SphereGeometry(0.565, 24, 20);
      jacketGeom.scale(0.86, 0.96, 1.22);
      const jacketMesh = new THREE.Mesh(jacketGeom, leatherMat);
      jacketMesh.castShadow = true;
      costumeGroup.add(jacketMesh);

      // Asymmetric Silver Zipper
      const zipperGeom = new THREE.BoxGeometry(0.025, 0.48, 0.02);
      const zipper = new THREE.Mesh(zipperGeom, chromeMat);
      zipper.position.set(-0.06, 0.02, 0.52);
      zipper.rotation.z = -0.15;
      costumeGroup.add(zipper);

      // Studded Collar Points
      for (let i = -1; i <= 1; i += 2) {
        const studGeom = new THREE.ConeGeometry(0.02, 0.03, 8);
        studGeom.rotateX(Math.PI / 2);
        const stud = new THREE.Mesh(studGeom, chromeMat);
        stud.position.set(i * 0.22, 0.18, 0.42);
        costumeGroup.add(stud);
      }
      break;
    }

    case 'hawaiian_shirt': {
      // Tropical Hawaiian Resort Floral Vacation Shirt
      const hawaiiTex = createFloralHawaiiTexture();
      const shirtMat = new THREE.MeshStandardMaterial({
        map: hawaiiTex,
        roughness: 0.6,
      });

      const shirtGeom = new THREE.SphereGeometry(0.56, 24, 20);
      shirtGeom.scale(0.86, 0.96, 1.22);
      const shirtMesh = new THREE.Mesh(shirtGeom, shirtMat);
      shirtMesh.castShadow = true;
      costumeGroup.add(shirtMesh);

      // Open Collar Lapels
      const collarMat = new THREE.MeshStandardMaterial({ color: '#fef08a' });
      const collarGeom = new THREE.BoxGeometry(0.12, 0.18, 0.03);
      const leftC = new THREE.Mesh(collarGeom, collarMat);
      leftC.position.set(-0.16, 0.2, 0.44);
      leftC.rotation.z = -0.4;
      const rightC = new THREE.Mesh(collarGeom, collarMat);
      rightC.position.set(0.16, 0.2, 0.44);
      rightC.rotation.z = 0.4;
      costumeGroup.add(leftC, rightC);
      break;
    }

    case 'royal_mantle': {
      // Royal Emperor Velvet Cape with Ermine White Fur Border
      const velvetMat = new THREE.MeshStandardMaterial({
        color: '#7e22ce', // Imperial Purple
        roughness: 0.5,
      });
      const ermineFurMat = new THREE.MeshStandardMaterial({
        color: '#f8fafc',
        roughness: 0.8,
      });
      const goldTrimMat = new THREE.MeshStandardMaterial({
        color: '#fbbf24',
        metalness: 0.85,
        roughness: 0.2,
      });

      const mantleGeom = new THREE.SphereGeometry(0.57, 24, 20);
      mantleGeom.scale(0.86, 0.98, 1.23);
      const mantleMesh = new THREE.Mesh(mantleGeom, velvetMat);
      mantleMesh.castShadow = true;
      costumeGroup.add(mantleMesh);

      // Thick Fur Neck Collar
      const furCollarGeom = new THREE.TorusGeometry(0.3, 0.08, 12, 24);
      const furCollar = new THREE.Mesh(furCollarGeom, ermineFurMat);
      furCollar.position.set(0, 0.28, 0.12);
      furCollar.rotation.x = Math.PI / 2.3;
      costumeGroup.add(furCollar);

      // Gold Brocade Trim Rim
      const goldTrimGeom = new THREE.TorusGeometry(0.5, 0.02, 8, 32);
      goldTrimGeom.scale(0.86, 1, 1.22);
      const goldTrim = new THREE.Mesh(goldTrimGeom, goldTrimMat);
      goldTrim.position.set(0, -0.22, 0);
      goldTrim.rotation.x = Math.PI / 2;
      costumeGroup.add(goldTrim);
      break;
    }

    case 'wizard_robe': {
      // Mystical Wizard Robe with Gold Rune Trim
      const robeMat = new THREE.MeshStandardMaterial({
        color: '#312e81', // Mystic indigo
        roughness: 0.45,
      });
      const starGlowMat = new THREE.MeshStandardMaterial({
        color: '#facc15',
        emissive: '#eab308',
        emissiveIntensity: 0.6,
        roughness: 0.2,
      });

      const robeGeom = new THREE.SphereGeometry(0.565, 24, 20);
      robeGeom.scale(0.86, 0.98, 1.22);
      const robeMesh = new THREE.Mesh(robeGeom, robeMat);
      costumeGroup.add(robeMesh);

      // Glowing golden stars on robe
      for (let i = 0; i < 8; i++) {
        const starGeom = new THREE.OctahedronGeometry(0.04, 0);
        const star = new THREE.Mesh(starGeom, starGlowMat);
        const angle = (i * Math.PI * 2) / 8;
        star.position.set(Math.cos(angle) * 0.38, (i % 3) * 0.15 - 0.1, Math.sin(angle) * 0.48);
        costumeGroup.add(star);
      }
      break;
    }

    case 'armor_plate': {
      // Knight's Heavy Steel Plate Armor & Rivets
      const steelMat = new THREE.MeshStandardMaterial({
        color: '#94a3b8',
        metalness: 0.9,
        roughness: 0.2,
      });
      const goldRivetMat = new THREE.MeshStandardMaterial({
        color: '#f59e0b',
        metalness: 0.8,
        roughness: 0.3,
      });

      // Front Breastplate
      const plateGeom = new THREE.CylinderGeometry(0.38, 0.45, 0.5, 20, 1, false, 0, Math.PI * 0.8);
      plateGeom.rotateY(-Math.PI * 0.4);
      const plateMesh = new THREE.Mesh(plateGeom, steelMat);
      plateMesh.position.set(0, 0, 0.32);
      plateMesh.castShadow = true;
      costumeGroup.add(plateMesh);

      // Armor Ridge
      const ridgeGeom = new THREE.BoxGeometry(0.04, 0.45, 0.04);
      const ridge = new THREE.Mesh(ridgeGeom, goldRivetMat);
      ridge.position.set(0, 0, 0.53);
      costumeGroup.add(ridge);
      break;
    }
  }

  return costumeGroup;
}

// -------------------------------------------------------------
// NECKWEAR MODEL BUILDER (Ties and Bowties removed)
// -------------------------------------------------------------
export function createNeckwearModel(_neckwear?: ChickenNeckwear): THREE.Group | null {
  return null;
}
