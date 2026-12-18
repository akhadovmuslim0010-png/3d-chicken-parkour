import * as THREE from 'three';

// Texture caches to prevent recreating textures
const textureCache: { [key: string]: THREE.CanvasTexture } = {};
const bumpCache: { [key: string]: THREE.CanvasTexture } = {};
const roughnessCache: { [key: string]: THREE.CanvasTexture } = {};

export interface PlatformMaterialProfile {
  metalness: number;
  roughness: number;
  bumpScale: number;
  clearcoat: number;
  clearcoatRoughness: number;
  emissive?: string;
  emissiveIntensity?: number;
  trimColor: string;
  trimMetalness: number;
  trimRoughness: number;
  accentColor: string;
}

export function getPlatformMaterialProfile(textureType: string = 'wood', platType: string = 'normal'): PlatformMaterialProfile {
  const t = textureType;
  if (platType === 'bounce' || t === 'bouncePad') {
    return {
      metalness: 0.25,
      roughness: 0.35,
      bumpScale: 0.04,
      clearcoat: 0.65,
      clearcoatRoughness: 0.18,
      emissive: '#991b1b',
      emissiveIntensity: 0.18,
      trimColor: '#cbd5e1',
      trimMetalness: 0.9,
      trimRoughness: 0.2,
      accentColor: '#facc15',
    };
  }
  if (platType === 'ice' || platType === 'iceSlideRamp' || t === 'iceCrystal' || t === 'glacialFrost' || t === 'prismGlass' || t === 'crystal' || t === 'crystalAmethyst' || t === 'celestialDiamond') {
    return {
      metalness: 0.12,
      roughness: 0.14,
      bumpScale: 0.035,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      emissive: '#0284c7',
      emissiveIntensity: 0.14,
      trimColor: '#bae6fd',
      trimMetalness: 0.3,
      trimRoughness: 0.15,
      accentColor: '#38bdf8',
    };
  }
  if (
    t === 'metal' || t === 'steampunkBrass' || t === 'steampunkGear' || t === 'omegaPlating' ||
    t === 'rocketPlating' || t === 'cannonPlating' || t === 'conveyorBelt' || platType === 'speedBoost' ||
    platType === 'conveyor' || platType === 'rotatingCylinder' || platType === 'hyperCannon' || platType === 'rocketBooster'
  ) {
    return {
      metalness: 0.78,
      roughness: 0.28,
      bumpScale: 0.05,
      clearcoat: 0.35,
      clearcoatRoughness: 0.25,
      trimColor: '#334155',
      trimMetalness: 0.92,
      trimRoughness: 0.22,
      accentColor: '#f59e0b',
    };
  }
  if (
    t === 'cyberGrid' || t === 'neonPlank' || t === 'cyberMatrixTexture' || t === 'cyberpunkNeon' ||
    t === 'neonCircuit' || t === 'lightningGrid' || t === 'glitchCyber' || t === 'quantumMatrix' ||
    t === 'hologram' || t === 'plasmaEnergy' || t === 'hyperionPlasma' || t === 'singularityFlux' ||
    platType === 'disappearing' || platType === 'lightningDashPad' || platType === 'phaseAccelerator' || platType === 'magneticRail'
  ) {
    return {
      metalness: 0.65,
      roughness: 0.24,
      bumpScale: 0.04,
      clearcoat: 0.75,
      clearcoatRoughness: 0.12,
      emissive: '#0891b2',
      emissiveIntensity: 0.22,
      trimColor: '#1e293b',
      trimMetalness: 0.88,
      trimRoughness: 0.2,
      accentColor: '#38bdf8',
    };
  }
  if (t === 'goldenNest' || t === 'goldRune' || t === 'celestialGold' || t === 'valhallaGold' || t === 'titanGold' || t === 'multiverseCrown' || t === 'ultimateGod' || platType === 'finish' || platType === 'superFeatherPad') {
    return {
      metalness: 0.82,
      roughness: 0.22,
      bumpScale: 0.045,
      clearcoat: 0.6,
      clearcoatRoughness: 0.15,
      emissive: '#b45309',
      emissiveIntensity: 0.15,
      trimColor: '#fbbf24',
      trimMetalness: 0.95,
      trimRoughness: 0.16,
      accentColor: '#fef08a',
    };
  }
  if (t === 'lavaStone' || t === 'magmaCore' || t === 'magmaInferno' || t === 'solarPlasma' || t === 'dragonFire' || t === 'solarCorona' || t === 'supernovaFlare' || platType === 'magmaGeyser') {
    return {
      metalness: 0.2,
      roughness: 0.68,
      bumpScale: 0.075,
      clearcoat: 0.1,
      clearcoatRoughness: 0.5,
      emissive: '#c2410c',
      emissiveIntensity: 0.28,
      trimColor: '#292524',
      trimMetalness: 0.45,
      trimRoughness: 0.55,
      accentColor: '#f97316',
    };
  }
  if (t === 'stone' || t === 'ancientStone' || t === 'sandstone' || t === 'stormStone' || t === 'eclipseObsidian' || t === 'olympusMarble' || t === 'atlantisCoral') {
    return {
      metalness: 0.08,
      roughness: t === 'olympusMarble' ? 0.32 : 0.78,
      bumpScale: 0.065,
      clearcoat: t === 'olympusMarble' ? 0.45 : 0.0,
      clearcoatRoughness: 0.25,
      trimColor: t === 'olympusMarble' ? '#eab308' : '#475569',
      trimMetalness: t === 'olympusMarble' ? 0.85 : 0.2,
      trimRoughness: t === 'olympusMarble' ? 0.25 : 0.75,
      accentColor: '#facc15',
    };
  }
  if (t === 'hay' || t === 'grass' || t === 'toxicSlime' || t === 'toxicBio' || t === 'emeraldDragon') {
    return {
      metalness: 0.04,
      roughness: 0.82,
      bumpScale: 0.055,
      clearcoat: t === 'toxicSlime' ? 0.7 : 0.0,
      clearcoatRoughness: 0.15,
      trimColor: t === 'hay' ? '#92400e' : '#3f6212',
      trimMetalness: 0.1,
      trimRoughness: 0.78,
      accentColor: '#84cc16',
    };
  }
  // Default (wood / organic / cosmos)
  return {
    metalness: 0.12,
    roughness: 0.65,
    bumpScale: 0.055,
    clearcoat: 0.08,
    clearcoatRoughness: 0.45,
    trimColor: t === 'wood' ? '#5c3a1b' : '#475569',
    trimMetalness: t === 'wood' ? 0.25 : 0.5,
    trimRoughness: t === 'wood' ? 0.6 : 0.45,
    accentColor: '#f59e0b',
  };
}

function buildDerivedSurfaceMaps(type: string, sourceCanvas: HTMLCanvasElement) {
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;
  const srcCtx = sourceCanvas.getContext('2d')!;
  const srcData = srcCtx.getImageData(0, 0, w, h).data;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bumpCtx = bumpCanvas.getContext('2d')!;
  const bumpImg = bumpCtx.createImageData(w, h);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const roughCtx = roughCanvas.getContext('2d')!;
  const roughImg = roughCtx.createImageData(w, h);

  for (let i = 0; i < w * h; i++) {
    const idx = i * 4;
    const r = srcData[idx];
    const g = srcData[idx + 1];
    const b = srcData[idx + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

    // Emphasize local contrast for heightmap
    const heightVal = Math.max(0, Math.min(255, (lum - 128) * 1.35 + 128));
    bumpImg.data[idx] = heightVal;
    bumpImg.data[idx + 1] = heightVal;
    bumpImg.data[idx + 2] = heightVal;
    bumpImg.data[idx + 3] = 255;

    // Darker recessed areas are rougher, raised highlights smoother
    const roughVal = Math.max(70, Math.min(245, 225 - heightVal * 0.45));
    roughImg.data[idx] = roughVal;
    roughImg.data[idx + 1] = roughVal;
    roughImg.data[idx + 2] = roughVal;
    roughImg.data[idx + 3] = 255;
  }

  bumpCtx.putImageData(bumpImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.anisotropy = 4;
  bumpCache[type] = bumpTex;

  const roughTex = new THREE.CanvasTexture(roughCanvas);
  roughTex.wrapS = THREE.RepeatWrapping;
  roughTex.wrapT = THREE.RepeatWrapping;
  roughTex.anisotropy = 4;
  roughnessCache[type] = roughTex;
}

export function getPlatformBumpTexture(type: string): THREE.CanvasTexture {
  if (!bumpCache[type]) {
    getPlatformTexture(type);
  }
  return bumpCache[type];
}

export function getPlatformRoughnessTexture(type: string): THREE.CanvasTexture {
  if (!roughnessCache[type]) {
    getPlatformTexture(type);
  }
  return roughnessCache[type];
}

export function getPlatformTexture(type: string): THREE.CanvasTexture {
  if (textureCache[type]) return textureCache[type];

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  switch (type) {
    case 'wood': {
      // Wood plank planks with realistic grain and nails
      ctx.fillStyle = '#8b5a2b';
      ctx.fillRect(0, 0, 512, 512);

      // Planks
      for (let i = 0; i < 4; i++) {
        const y = i * 128;
        ctx.fillStyle = i % 2 === 0 ? '#7c4f24' : '#966333';
        ctx.fillRect(0, y, 512, 124);

        // Wood grain
        ctx.strokeStyle = 'rgba(60, 30, 10, 0.25)';
        ctx.lineWidth = 2;
        for (let g = 0; g < 15; g++) {
          ctx.beginPath();
          const gy = y + 10 + g * 8;
          ctx.moveTo(0, gy);
          ctx.bezierCurveTo(150, gy + Math.sin(g) * 10, 350, gy - Math.cos(g) * 10, 512, gy);
          ctx.stroke();
        }

        // Nails
        ctx.fillStyle = '#333333';
        ctx.beginPath();
        ctx.arc(30, y + 64, 4, 0, Math.PI * 2);
        ctx.arc(482, y + 64, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'hay': {
      // Packed golden straw / hay bale
      ctx.fillStyle = '#d97706';
      ctx.fillRect(0, 0, 512, 512);

      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 600; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        const len = 30 + Math.random() * 40;
        const angle = (Math.random() - 0.5) * 0.4;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
        ctx.stroke();
      }

      // Tie ropes around bale
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(0, 160);
      ctx.lineTo(512, 160);
      ctx.moveTo(0, 350);
      ctx.lineTo(512, 350);
      ctx.stroke();
      break;
    }

    case 'stone': {
      // Mossy stone brick texture
      ctx.fillStyle = '#64748b';
      ctx.fillRect(0, 0, 512, 512);

      for (let row = 0; row < 8; row++) {
        const y = row * 64;
        const shift = (row % 2) * 64;
        for (let col = 0; col < 6; col++) {
          const x = col * 128 - shift;
          ctx.fillStyle = (row + col) % 2 === 0 ? '#475569' : '#334155';
          ctx.fillRect(x + 4, y + 4, 120, 56);

          // Moss spots
          if (Math.random() > 0.5) {
            ctx.fillStyle = 'rgba(74, 222, 128, 0.4)';
            ctx.beginPath();
            ctx.arc(x + 30 + Math.random() * 60, y + 30, 12, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      break;
    }

    case 'bouncePad': {
      // High-detail rubberized trampoline target pad with brushed metallic ring & chevrons
      const bgGrad = ctx.createRadialGradient(256, 256, 20, 256, 256, 360);
      bgGrad.addColorStop(0, '#ef4444');
      bgGrad.addColorStop(0.7, '#b91c1c');
      bgGrad.addColorStop(1, '#7f1d1d');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 512, 512);

      // Outer brushed grip pattern
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 3;
      for (let r = 40; r <= 240; r += 20) {
        ctx.beginPath();
        ctx.arc(256, 256, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(256, 256, 190, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(256, 256, 125, 0, Math.PI * 2);
      ctx.stroke();

      // Center sculpted triple chevron arrow
      ctx.fillStyle = '#fef08a';
      for (let c = 0; c < 3; c++) {
        const cy = 220 + c * 36;
        ctx.beginPath();
        ctx.moveTo(256, cy - 34);
        ctx.lineTo(312, cy + 6);
        ctx.lineTo(290, cy + 6);
        ctx.lineTo(256, cy - 18);
        ctx.lineTo(222, cy + 6);
        ctx.lineTo(200, cy + 6);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'lavaStone': {
      // Obsidian rock with fiery cracks
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(0, 0, 512, 512);

      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 6;
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 15;

      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        let curX = Math.random() * 512;
        let curY = 0;
        ctx.moveTo(curX, curY);
        while (curY < 512) {
          curX += (Math.random() - 0.5) * 80;
          curY += 40 + Math.random() * 40;
          ctx.lineTo(curX, curY);
        }
        ctx.stroke();
      }
      break;
    }

    case 'iceCrystal': {
      // Glacial blue ice with internal crystal refraction
      const grad = ctx.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, '#38bdf8');
      grad.addColorStop(0.5, '#0284c7');
      grad.addColorStop(1, '#bae6fd');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      // Ice facets / crystal fractures
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 24; i++) {
        ctx.beginPath();
        const x1 = Math.random() * 512;
        const y1 = Math.random() * 512;
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1 + (Math.random() - 0.5) * 160, y1 + (Math.random() - 0.5) * 160);
        ctx.stroke();
      }

      // Frosted ice sparkles
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 150; i++) {
        ctx.beginPath();
        ctx.arc(Math.random() * 512, Math.random() * 512, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'sandstone': {
      // Ancient desert weathered sandstone bricks
      ctx.fillStyle = '#d97706';
      ctx.fillRect(0, 0, 512, 512);

      for (let row = 0; row < 6; row++) {
        const y = row * 85;
        const shift = (row % 2) * 60;
        for (let col = 0; col < 5; col++) {
          const x = col * 128 - shift;
          ctx.fillStyle = (row + col) % 2 === 0 ? '#b45309' : '#ca8a04';
          ctx.fillRect(x + 4, y + 4, 120, 77);

          // Sand grain stippling
          ctx.fillStyle = 'rgba(254, 240, 138, 0.15)';
          for (let s = 0; s < 40; s++) {
            ctx.fillRect(x + Math.random() * 115 + 6, y + Math.random() * 70 + 6, 2, 2);
          }
        }
      }
      break;
    }

    case 'ancientStone': {
      // Ancient temple stone with golden mystical hieroglyph lines
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, 0, 512, 512);

      ctx.fillStyle = '#334155';
      ctx.fillRect(16, 16, 480, 480);

      // Gold inlay engravings
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.strokeRect(32, 32, 448, 448);
      ctx.strokeRect(64, 64, 384, 384);

      // Ancient diamond rune
      ctx.beginPath();
      ctx.moveTo(256, 128);
      ctx.lineTo(384, 256);
      ctx.lineTo(256, 384);
      ctx.lineTo(128, 256);
      ctx.closePath();
      ctx.stroke();
      break;
    }

    case 'cyberGrid': {
      // High-tech dark carbon plate with electric neon laser grid
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, 512, 512);

      // Grid lines
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 2;
      for (let i = 0; i <= 512; i += 64) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 512);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(512, i);
        ctx.stroke();
      }

      // Neon node junctions
      ctx.fillStyle = '#ec4899';
      for (let x = 0; x <= 512; x += 64) {
        for (let y = 0; y <= 512; y += 64) {
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }

    case 'neonPlank': {
      // Glowing synthwave platform
      const grad = ctx.createLinearGradient(0, 0, 512, 0);
      grad.addColorStop(0, '#4338ca');
      grad.addColorStop(0.5, '#7e22ce');
      grad.addColorStop(1, '#a21caf');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 10, 492, 492);
      break;
    }

    case 'metal': {
      // Industrial brushed metal with bolt rivets
      ctx.fillStyle = '#64748b';
      ctx.fillRect(0, 0, 512, 512);

      for (let i = 0; i < 512; i += 4) {
        ctx.fillStyle = i % 8 === 0 ? '#475569' : '#94a3b8';
        ctx.fillRect(0, i, 512, 2);
      }

      // Corner rivets
      ctx.fillStyle = '#1e293b';
      [24, 488].forEach((rx) => {
        [24, 488].forEach((ry) => {
          ctx.beginPath();
          ctx.arc(rx, ry, 8, 0, Math.PI * 2);
          ctx.fill();
        });
      });
      break;
    }

    case 'cosmic': {
      // Deep space nebula with star clusters and celestial aura
      const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 300);
      grad.addColorStop(0, '#581c87');
      grad.addColorStop(0.5, '#1e1b4b');
      grad.addColorStop(1, '#020617');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      // Starfield particles
      for (let i = 0; i < 200; i++) {
        const sx = Math.random() * 512;
        const sy = Math.random() * 512;
        const sr = Math.random() * 2.5 + 0.5;
        ctx.fillStyle = Math.random() > 0.3 ? '#e0e7ff' : '#38bdf8';
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Constellation grid
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.35)';
      ctx.lineWidth = 1.5;
      for (let c = 0; c < 12; c++) {
        ctx.beginPath();
        ctx.moveTo(Math.random() * 512, Math.random() * 512);
        ctx.lineTo(Math.random() * 512, Math.random() * 512);
        ctx.stroke();
      }
      break;
    }

    case 'crystal': {
      // Amethyst purple crystal prism
      const grad = ctx.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, '#701a75');
      grad.addColorStop(0.5, '#c026d3');
      grad.addColorStop(1, '#e879f9');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      // Gem facets
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 3;
      for (let f = 0; f < 18; f++) {
        ctx.beginPath();
        ctx.moveTo(Math.random() * 512, Math.random() * 512);
        ctx.lineTo(Math.random() * 512, Math.random() * 512);
        ctx.lineTo(Math.random() * 512, Math.random() * 512);
        ctx.closePath();
        ctx.stroke();
      }
      break;
    }

    case 'magmaCore': {
      // Pulsing magma molten rock with burning core
      ctx.fillStyle = '#450a0a';
      ctx.fillRect(0, 0, 512, 512);

      // Lava channels
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 10;
      ctx.shadowColor = '#e11d48';
      ctx.shadowBlur = 20;

      for (let m = 0; m < 6; m++) {
        ctx.beginPath();
        ctx.moveTo(m * 90, 0);
        ctx.bezierCurveTo(200 + m * 20, 150, 100 + m * 40, 350, 512, m * 90);
        ctx.stroke();
      }

      ctx.fillStyle = '#fef08a';
      for (let s = 0; s < 40; s++) {
        ctx.beginPath();
        ctx.arc(Math.random() * 512, Math.random() * 512, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'portal': {
      // Quantum warp portal swirl
      const grad = ctx.createRadialGradient(256, 256, 10, 256, 256, 250);
      grad.addColorStop(0, '#38bdf8');
      grad.addColorStop(0.4, '#6366f1');
      grad.addColorStop(0.8, '#a855f7');
      grad.addColorStop(1, '#09090b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      for (let r = 20; r < 240; r += 35) {
        ctx.beginPath();
        ctx.arc(256, 256, r, 0, Math.PI * 1.6);
        ctx.stroke();
      }
      break;
    }

    case 'switchActive': {
      // Active green neon circuit pad
      ctx.fillStyle = '#064e3b';
      ctx.fillRect(0, 0, 512, 512);

      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 6;
      ctx.strokeRect(20, 20, 472, 472);

      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 72px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⚡ AKTİV ⚡', 256, 256);
      break;
    }

    case 'switchInactive': {
      // Inactive orange pressure plate
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(0, 0, 512, 512);

      // Warning hazard stripes
      ctx.fillStyle = '#f59e0b';
      for (let s = -200; s < 700; s += 80) {
        ctx.beginPath();
        ctx.moveTo(s, 0);
        ctx.lineTo(s + 40, 0);
        ctx.lineTo(s - 60, 512);
        ctx.lineTo(s - 100, 512);
        ctx.fill();
      }

      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 10;
      ctx.strokeRect(30, 30, 452, 452);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 56px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🔴 DÜYMƏ', 256, 256);
      break;
    }

    case 'hologram': {
      // Semi-transparent hologram wireframe
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
      ctx.fillRect(0, 0, 512, 512);

      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 2;
      for (let y = 0; y < 512; y += 16) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(512, y);
        ctx.stroke();
      }

      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 8;
      ctx.strokeRect(16, 16, 480, 480);
      break;
    }

    case 'goldRune': {
      // Sacred Celestial Gold Runes on obsidian
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 512, 512);

      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 5;
      ctx.strokeRect(30, 30, 452, 452);

      // Ancient mystical octagram
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI * 2) / 8;
        const rad = i % 2 === 0 ? 180 : 80;
        const px = 256 + Math.cos(ang) * rad;
        const py = 256 + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      break;
    }

    case 'toxicSlime': {
      // Radioactive neon green biohazard sludge
      ctx.fillStyle = '#14532d';
      ctx.fillRect(0, 0, 512, 512);

      ctx.fillStyle = '#4ade80';
      for (let b = 0; b < 25; b++) {
        ctx.beginPath();
        ctx.arc(Math.random() * 512, Math.random() * 512, 12 + Math.random() * 28, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = '#a3e635';
      ctx.lineWidth = 6;
      ctx.strokeRect(20, 20, 472, 472);
      break;
    }

    case 'conveyorBelt': {
      // Mechanical high-speed industrial conveyor arrows
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, 512, 512);

      // Warning hazard borders
      ctx.fillStyle = '#eab308';
      ctx.fillRect(0, 0, 32, 512);
      ctx.fillRect(480, 0, 32, 512);

      // Conveyor Rollers & Arrow chevrons pointing forward
      ctx.strokeStyle = '#38bdf8';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let y = 60; y < 500; y += 100) {
        ctx.beginPath();
        ctx.moveTo(100, y + 40);
        ctx.lineTo(256, y - 20);
        ctx.lineTo(412, y + 40);
        ctx.stroke();
      }
      break;
    }

    case 'quantumMatrix': {
      // Subatomic quantum grid with glowing flux particles
      const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 280);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(0.6, '#312e81');
      grad.addColorStop(1, '#020617');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      // Quantum circuit lines
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 3;
      for (let i = 40; i < 512; i += 60) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 512);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(512, i);
        ctx.stroke();
      }

      // Energy nodes
      for (let x = 40; x < 512; x += 120) {
        for (let y = 40; y < 512; y += 120) {
          ctx.fillStyle = '#a855f7';
          ctx.beginPath();
          ctx.arc(x, y, 8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }

    case 'solarPlasma': {
      // Radiant coronal solar flares
      const grad = ctx.createRadialGradient(256, 256, 10, 256, 256, 260);
      grad.addColorStop(0, '#fef08a');
      grad.addColorStop(0.3, '#f97316');
      grad.addColorStop(0.7, '#ea580c');
      grad.addColorStop(1, '#7c2d12');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      // Sun flares
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.6)';
      ctx.lineWidth = 6;
      for (let f = 0; f < 12; f++) {
        const ang = (f * Math.PI * 2) / 12;
        ctx.beginPath();
        ctx.moveTo(256, 256);
        ctx.lineTo(256 + Math.cos(ang) * 240, 256 + Math.sin(ang) * 240);
        ctx.stroke();
      }
      break;
    }

    case 'toxicBio': {
      // Bioluminescent toxic jungle moss
      ctx.fillStyle = '#052e16';
      ctx.fillRect(0, 0, 512, 512);

      // Neon spore rings
      for (let s = 0; s < 30; s++) {
        const sx = Math.random() * 512;
        const sy = Math.random() * 512;
        const sr = 10 + Math.random() * 25;
        const grad = ctx.createRadialGradient(sx, sy, 2, sx, sy, sr);
        grad.addColorStop(0, '#86efac');
        grad.addColorStop(0.6, '#22c55e');
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 4;
      ctx.strokeRect(16, 16, 480, 480);
      break;
    }

    case 'celestialGold': {
      // Hyper-dimensional prismatic gold
      const grad = ctx.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, '#fef08a');
      grad.addColorStop(0.25, '#fbbf24');
      grad.addColorStop(0.5, '#e0e7ff');
      grad.addColorStop(0.75, '#f59e0b');
      grad.addColorStop(1, '#d97706');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = 4;
      for (let d = 0; d < 512; d += 80) {
        ctx.beginPath();
        ctx.moveTo(d, 0);
        ctx.lineTo(512, 512 - d);
        ctx.stroke();
      }
      break;
    }

    case 'stormStone': {
      // Lightning charged basalt
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(0, 0, 512, 512);

      // Lightning bolts
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#60a5fa';
      ctx.shadowBlur = 12;

      for (let b = 0; b < 6; b++) {
        let cx = Math.random() * 400 + 50;
        let cy = 0;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        while (cy < 512) {
          cx += (Math.random() - 0.5) * 60;
          cy += 40 + Math.random() * 40;
          ctx.lineTo(cx, cy);
        }
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
      break;
    }

    case 'cyberMatrixTexture': {
      ctx.fillStyle = '#052e16';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2;
      for (let i = 0; i < 512; i += 32) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 512);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(512, i);
        ctx.stroke();
      }
      ctx.fillStyle = '#86efac';
      for (let d = 0; d < 60; d++) {
        ctx.fillRect(Math.floor(Math.random() * 16) * 32 + 8, Math.floor(Math.random() * 16) * 32 + 8, 16, 16);
      }
      break;
    }

    case 'abyssalVoidTexture': {
      const grad = ctx.createRadialGradient(256, 256, 10, 256, 256, 280);
      grad.addColorStop(0, '#3b0764');
      grad.addColorStop(0.5, '#1e1b4b');
      grad.addColorStop(1, '#020617');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = '#c084fc';
      for (let s = 0; s < 120; s++) {
        ctx.beginPath();
        ctx.arc(Math.random() * 512, Math.random() * 512, Math.random() * 2.5 + 1, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'prismGlass': {
      const grad = ctx.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, '#ec4899');
      grad.addColorStop(0.25, '#a855f7');
      grad.addColorStop(0.5, '#3b82f6');
      grad.addColorStop(0.75, '#10b981');
      grad.addColorStop(1, '#f59e0b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 3;
      for (let p = 0; p < 512; p += 64) {
        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p + 120, 512);
        ctx.stroke();
      }
      break;
    }

    case 'steampunkBrass': {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 6;
      ctx.strokeRect(20, 20, 472, 472);
      ctx.fillStyle = '#b45309';
      for (let r = 30; r < 500; r += 60) {
        ctx.beginPath();
        ctx.arc(r, 20, 6, 0, Math.PI * 2);
        ctx.arc(r, 492, 6, 0, Math.PI * 2);
        ctx.arc(20, r, 6, 0, Math.PI * 2);
        ctx.arc(492, r, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'plasmaEnergy': {
      const grad = ctx.createRadialGradient(256, 256, 10, 256, 256, 270);
      grad.addColorStop(0, '#f0abfc');
      grad.addColorStop(0.4, '#c026d3');
      grad.addColorStop(0.8, '#4c1d95');
      grad.addColorStop(1, '#0f172a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 5;
      for (let e = 0; e < 8; e++) {
        ctx.beginPath();
        ctx.arc(256, 256, 30 + e * 28, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'nebulaMist': {
      const grad = ctx.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, '#065f46');
      grad.addColorStop(0.3, '#0e7490');
      grad.addColorStop(0.7, '#4338ca');
      grad.addColorStop(1, '#581c87');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);
      for (let n = 0; n < 40; n++) {
        const nx = Math.random() * 512;
        const ny = Math.random() * 512;
        const nr = 20 + Math.random() * 40;
        const ngrad = ctx.createRadialGradient(nx, ny, 2, nx, ny, nr);
        ngrad.addColorStop(0, 'rgba(167, 243, 208, 0.4)');
        ngrad.addColorStop(1, 'transparent');
        ctx.fillStyle = ngrad;
        ctx.beginPath();
        ctx.arc(nx, ny, nr, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'glacialFrost': {
      ctx.fillStyle = '#082f49';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 3;
      for (let f = 0; f < 10; f++) {
        let fx = Math.random() * 512;
        let fy = Math.random() * 512;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        for (let seg = 0; seg < 4; seg++) {
          fx += (Math.random() - 0.5) * 120;
          fy += (Math.random() - 0.5) * 120;
          ctx.lineTo(fx, fy);
        }
        ctx.stroke();
      }
      break;
    }

    case 'omegaPlating': {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 4;
      for (let y = 30; y < 500; y += 80) {
        for (let x = 30; x < 500; x += 80) {
          ctx.strokeRect(x, y, 65, 65);
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(x + 5, y + 5, 55, 55);
        }
      }
      break;
    }

    case 'auroraGlow': {
      // Shimmering northern lights / cyan-emerald-violet atmospheric gradient
      const grad = ctx.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, '#064e3b');
      grad.addColorStop(0.35, '#0d9488');
      grad.addColorStop(0.7, '#0284c7');
      grad.addColorStop(1, '#6366f1');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      // Aurora curtain waves
      ctx.strokeStyle = 'rgba(167, 243, 208, 0.4)';
      ctx.lineWidth = 6;
      for (let w = 0; w < 6; w++) {
        ctx.beginPath();
        ctx.moveTo(0, 80 * w);
        ctx.bezierCurveTo(150, 80 * w + 60, 350, 80 * w - 40, 512, 80 * w + 30);
        ctx.stroke();
      }

      ctx.strokeStyle = '#6ee7b7';
      ctx.lineWidth = 4;
      ctx.strokeRect(12, 12, 488, 488);
      break;
    }

    case 'cyberpunkNeon': {
      // Cyber metropolis dark carbon with electric magenta & cyan grid
      ctx.fillStyle = '#030712';
      ctx.fillRect(0, 0, 512, 512);

      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2;
      for (let i = 0; i <= 512; i += 32) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 512);
        ctx.stroke();
      }

      ctx.strokeStyle = '#06b6d4';
      for (let i = 0; i <= 512; i += 64) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(512, i);
        ctx.stroke();
      }

      ctx.fillStyle = '#ec4899';
      ctx.font = 'bold 36px monospace';
      ctx.fillText('NEO-CITY', 40, 260);
      break;
    }

    case 'atlantisCoral': {
      // Deep aquatic turquoise with luminescent coral patterns
      const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 280);
      grad.addColorStop(0, '#0e7490');
      grad.addColorStop(0.5, '#155e75');
      grad.addColorStop(1, '#082f49');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      // Bioluminescent polyps
      for (let c = 0; c < 40; c++) {
        const cx = Math.random() * 512;
        const cy = Math.random() * 512;
        const cr = 6 + Math.random() * 14;
        ctx.fillStyle = Math.random() > 0.4 ? '#38bdf8' : '#34d399';
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 5;
      ctx.strokeRect(16, 16, 480, 480);
      break;
    }

    case 'eclipseObsidian': {
      // Pitch black celestial obsidian with glowing gold solar corona ring
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, 512, 512);

      const grad = ctx.createRadialGradient(256, 256, 120, 256, 256, 220);
      grad.addColorStop(0, '#000000');
      grad.addColorStop(0.7, '#ea580c');
      grad.addColorStop(1, '#facc15');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(256, 256, 210, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(256, 256, 135, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'emeraldDragon': {
      // Emerald scales and dragon gold runes
      ctx.fillStyle = '#064e3b';
      ctx.fillRect(0, 0, 512, 512);

      for (let r = 0; r < 8; r++) {
        const y = r * 64;
        const off = (r % 2) * 32;
        for (let c = -1; c < 10; c++) {
          const x = c * 64 + off;
          ctx.fillStyle = (r + c) % 2 === 0 ? '#047857' : '#059669';
          ctx.beginPath();
          ctx.arc(x + 32, y + 32, 28, 0, Math.PI);
          ctx.fill();
        }
      }

      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 4;
      ctx.strokeRect(16, 16, 480, 480);
      break;
    }

    case 'steampunkGear': {
      // Heavy bronze plate with rotating cog gears
      ctx.fillStyle = '#78350f';
      ctx.fillRect(0, 0, 512, 512);

      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(256, 256, 160, 0, Math.PI * 2);
      ctx.stroke();

      for (let g = 0; g < 12; g++) {
        const ang = (g * Math.PI * 2) / 12;
        const gx = 256 + Math.cos(ang) * 160;
        const gy = 256 + Math.sin(ang) * 160;
        ctx.fillStyle = '#b45309';
        ctx.fillRect(gx - 12, gy - 12, 24, 24);
      }
      break;
    }

    case 'eventHorizon': {
      // Singularity vortex with gravitational lensing streaks
      const grad = ctx.createRadialGradient(256, 256, 10, 256, 256, 250);
      grad.addColorStop(0, '#000000');
      grad.addColorStop(0.4, '#3b0764');
      grad.addColorStop(0.8, '#7c3aed');
      grad.addColorStop(1, '#c084fc');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      ctx.strokeStyle = '#e9d5ff';
      ctx.lineWidth = 3;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(256, 256, 50 + i * 40, 0, Math.PI * 1.5);
        ctx.stroke();
      }
      break;
    }

    case 'valhallaGold': {
      // Divine Nordic gold marble and celestial runes
      const grad = ctx.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, '#fef08a');
      grad.addColorStop(0.5, '#f59e0b');
      grad.addColorStop(1, '#b45309');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      for (let v = 0; v < 4; v++) {
        ctx.strokeRect(30 + v * 30, 30 + v * 30, 452 - v * 60, 452 - v * 60);
      }
      break;
    }

    case 'singularityFlux': {
      // High frequency quantum flux matrix
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, 512, 512);

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      for (let i = 20; i < 500; i += 40) {
        ctx.beginPath();
        ctx.moveTo(256, 256);
        ctx.lineTo(Math.random() * 512, Math.random() * 512);
        ctx.stroke();
      }
      break;
    }

    case 'cosmicGenesis': {
      // Supreme Multiverse Creation Core - Rainbow iridescent cosmic radiance
      const grad = ctx.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, '#f43f5e');
      grad.addColorStop(0.2, '#f59e0b');
      grad.addColorStop(0.4, '#10b981');
      grad.addColorStop(0.6, '#06b6d4');
      grad.addColorStop(0.8, '#8b5cf6');
      grad.addColorStop(1, '#ec4899');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6;
      ctx.strokeRect(16, 16, 480, 480);
      break;
    }

    case 'rocketPlating': {
      // NASA style rocket booster heat shield with exhaust nozzle arrows
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, 512, 512);

      ctx.fillStyle = '#ef4444';
      ctx.fillRect(0, 0, 32, 512);
      ctx.fillRect(480, 0, 32, 512);

      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(256, 256, 160, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 54px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🚀 THRUST', 256, 256);
      break;
    }

    case 'thunderStorm': {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        let x = 60 + i * 70;
        let y = 10;
        ctx.moveTo(x, y);
        while (y < 500) {
          x += (Math.random() - 0.5) * 60;
          y += 50 + Math.random() * 40;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      break;
    }

    case 'crystalAmethyst': {
      const grad = ctx.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, '#581c87');
      grad.addColorStop(0.5, '#7e22ce');
      grad.addColorStop(1, '#a855f7');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#e9d5ff';
      ctx.lineWidth = 3;
      for (let i = 0; i < 16; i++) {
        ctx.beginPath();
        ctx.moveTo(Math.random() * 512, Math.random() * 512);
        ctx.lineTo(Math.random() * 512, Math.random() * 512);
        ctx.stroke();
      }
      break;
    }

    case 'magmaInferno': {
      ctx.fillStyle = '#450a0a';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 6;
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.arc(256, 256, 30 + i * 30, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#f97316';
      ctx.fillRect(200, 200, 112, 112);
      break;
    }

    case 'neonCircuit': {
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 3;
      for (let i = 40; i < 500; i += 60) {
        ctx.strokeRect(i, 40, 40, 432);
        ctx.strokeRect(40, i, 432, 40);
      }
      ctx.fillStyle = '#a855f7';
      for (let i = 50; i < 500; i += 60) {
        ctx.beginPath();
        ctx.arc(i + 20, 256, 8, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'timeNexus': {
      const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 260);
      grad.addColorStop(0, '#fef08a');
      grad.addColorStop(0.5, '#ca8a04');
      grad.addColorStop(1, '#422006');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(256, 256, 180, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'phantomCosmos': {
      const grad = ctx.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, '#1e1b4b');
      grad.addColorStop(0.5, '#4338ca');
      grad.addColorStop(1, '#818cf8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 150; i++) {
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
      }
      break;
    }

    case 'titanGold': {
      ctx.fillStyle = '#b45309';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 8;
      ctx.strokeRect(20, 20, 472, 472);
      ctx.strokeRect(60, 60, 392, 392);
      break;
    }

    case 'deepAbyss': {
      ctx.fillStyle = '#030712';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 5;
      ctx.strokeRect(16, 16, 480, 480);
      ctx.fillStyle = '#06b6d4';
      ctx.beginPath();
      ctx.arc(256, 256, 90, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'supernovaFlare': {
      const grad = ctx.createRadialGradient(256, 256, 10, 256, 256, 260);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.3, '#fde047');
      grad.addColorStop(0.7, '#ea580c');
      grad.addColorStop(1, '#7f1d1d');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);
      break;
    }

    case 'celestialDiamond': {
      const grad = ctx.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, '#cffafe');
      grad.addColorStop(0.5, '#a5f3fc');
      grad.addColorStop(1, '#38bdf8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6;
      ctx.strokeRect(20, 20, 472, 472);
      break;
    }

    case 'hyperionPlasma': {
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#ec4899';
      ctx.lineWidth = 5;
      for (let i = 0; i < 8; i++) {
        ctx.strokeRect(30 + i * 25, 30 + i * 25, 452 - i * 50, 452 - i * 50);
      }
      break;
    }

    case 'shadowVoid': {
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#71717a';
      ctx.lineWidth = 4;
      ctx.strokeRect(16, 16, 480, 480);
      break;
    }

    case 'solarCorona': {
      const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 260);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.4, '#f59e0b');
      grad.addColorStop(1, '#b45309');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);
      break;
    }

    case 'wormholePortal': {
      const grad = ctx.createRadialGradient(256, 256, 10, 256, 256, 260);
      grad.addColorStop(0, '#000000');
      grad.addColorStop(0.4, '#4c1d95');
      grad.addColorStop(0.8, '#8b5cf6');
      grad.addColorStop(1, '#ddd6fe');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);
      break;
    }

    case 'glitchCyber': {
      ctx.fillStyle = '#030712';
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = '#22c55e';
      for (let i = 0; i < 40; i++) {
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 40 + Math.random() * 60, 6);
      }
      ctx.fillStyle = '#ef4444';
      for (let i = 0; i < 30; i++) {
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 30 + Math.random() * 50, 4);
      }
      break;
    }

    case 'dragonFire': {
      ctx.fillStyle = '#450a0a';
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(256, 256, 150, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(256, 256, 90, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'olympusMarble': {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 4;
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * 64);
        ctx.bezierCurveTo(150, i * 64 + 30, 350, i * 64 - 30, 512, i * 64);
        ctx.stroke();
      }
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 5;
      ctx.strokeRect(16, 16, 480, 480);
      break;
    }

    case 'darkMatter': {
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#9333ea';
      ctx.lineWidth = 3;
      for (let i = 0; i < 50; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        ctx.strokeRect(x, y, 16, 16);
      }
      break;
    }

    case 'multiverseCrown': {
      const grad = ctx.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, '#f59e0b');
      grad.addColorStop(0.33, '#ec4899');
      grad.addColorStop(0.66, '#8b5cf6');
      grad.addColorStop(1, '#06b6d4');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 8;
      ctx.strokeRect(16, 16, 480, 480);
      break;
    }

    case 'omegaEternity': {
      const grad = ctx.createRadialGradient(256, 256, 10, 256, 256, 260);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.3, '#38bdf8');
      grad.addColorStop(0.7, '#6366f1');
      grad.addColorStop(1, '#0f172a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6;
      ctx.strokeRect(20, 20, 472, 472);
      break;
    }

    case 'ultimateGod': {
      const grad = ctx.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, '#fef08a');
      grad.addColorStop(0.25, '#fbbf24');
      grad.addColorStop(0.5, '#f43f5e');
      grad.addColorStop(0.75, '#8b5cf6');
      grad.addColorStop(1, '#38bdf8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 10;
      ctx.strokeRect(16, 16, 480, 480);
      // Sacred geometric crest
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(256, 256, 140, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(256 + Math.cos(a) * 60, 256 + Math.sin(a) * 60);
        ctx.lineTo(256 + Math.cos(a) * 140, 256 + Math.sin(a) * 140);
        ctx.stroke();
      }
      break;
    }

    case 'cannonPlating': {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 12;
      ctx.strokeRect(16, 16, 480, 480);
      // Caution stripes
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(256, 256, 155, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.arc(256, 256, 125, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fca5a5';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(256, 256, 75, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'lightningGrid': {
      ctx.fillStyle = '#090f1e';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 5;
      ctx.strokeRect(20, 20, 472, 472);
      // Electric circuit chevrons
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 10;
      for (let row = 0; row < 3; row++) {
        const y = 150 + row * 95;
        ctx.beginPath();
        ctx.moveTo(146, y + 40);
        ctx.lineTo(256, y - 20);
        ctx.lineTo(366, y + 40);
        ctx.stroke();
      }
      break;
    }

    default: {
      // Lush meadow grass with clover & soil variation
      const gGrad = ctx.createLinearGradient(0, 0, 512, 512);
      gGrad.addColorStop(0, '#22c55e');
      gGrad.addColorStop(1, '#15803d');
      ctx.fillStyle = gGrad;
      ctx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 2400; i++) {
        ctx.fillStyle = i % 3 === 0 ? 'rgba(74, 222, 128, 0.35)' : 'rgba(20, 83, 45, 0.3)';
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 7);
      }
      break;
    }
  }

  // Synthesize pixel-aligned bump & roughness maps before adding edge AO vignette
  buildDerivedSurfaceMaps(type, canvas);

  // Subtle architectural edge ambient occlusion & panel bevel highlight
  const edgeGrad = ctx.createRadialGradient(256, 256, 150, 256, 256, 362);
  edgeGrad.addColorStop(0, 'rgba(255,255,255,0.03)');
  edgeGrad.addColorStop(0.75, 'rgba(0,0,0,0.0)');
  edgeGrad.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 508);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  textureCache[type] = texture;
  return texture;
}

// Create Sky Dome
export function createSkyDome(topColor: string, bottomColor: string): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const gradient = ctx.createLinearGradient(0, 0, 0, 512);
  gradient.addColorStop(0, topColor);
  gradient.addColorStop(0.65, bottomColor);
  gradient.addColorStop(1, '#ffffff');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 512);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const skyGeom = new THREE.SphereGeometry(280, 40, 32);
  const skyMat = new THREE.MeshBasicMaterial({
    map: texture,
    side: THREE.BackSide,
  });

  return new THREE.Mesh(skyGeom, skyMat);
}

// Create High-Detail 3D Golden Corn Collectible (sculpted cob + staggered kernels + layered husks)
export function createCornMesh(): THREE.Group {
  const cornGroup = new THREE.Group();
  cornGroup.name = 'CornCollectible';

  // Sculpted tapered cob silhouette via LatheGeometry
  const cobProfile: THREE.Vector2[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const y = (t - 0.5) * 0.78;
    const r = Math.sin(t * Math.PI) * 0.19 * (1 - t * 0.18) + 0.03;
    cobProfile.push(new THREE.Vector2(r, y));
  }
  const cobGeom = new THREE.LatheGeometry(cobProfile, 18);
  const cobMat = new THREE.MeshPhysicalMaterial({
    color: '#fbbf24',
    roughness: 0.25,
    metalness: 0.15,
    clearcoat: 0.7,
    clearcoatRoughness: 0.15,
    emissive: '#d97706',
    emissiveIntensity: 0.22,
  });
  const cobMesh = new THREE.Mesh(cobGeom, cobMat);
  cobMesh.castShadow = true;
  cornGroup.add(cobMesh);

  // Staggered glossy 3D kernels around the cob
  const kernelGeom = new THREE.SphereGeometry(0.052, 8, 8);
  kernelGeom.scale(1, 0.85, 0.9);
  const kernelMat = new THREE.MeshPhysicalMaterial({
    color: '#fde047',
    roughness: 0.18,
    metalness: 0.2,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
    emissive: '#eab308',
    emissiveIntensity: 0.25,
  });

  const rows = 6;
  const cols = 8;
  const kernelInst = new THREE.InstancedMesh(kernelGeom, kernelMat, rows * cols);
  const dummy = new THREE.Object3D();
  let kIdx = 0;
  for (let r = 0; r < rows; r++) {
    const t = (r + 1.2) / (rows + 1.4);
    const y = (t - 0.5) * 0.72;
    const ringR = Math.sin(t * Math.PI) * 0.175 * (1 - t * 0.15) + 0.025;
    const angleShift = (r % 2) * (Math.PI / cols);
    for (let c = 0; c < cols; c++) {
      const a = (c / cols) * Math.PI * 2 + angleShift;
      dummy.position.set(Math.cos(a) * ringR, y, Math.sin(a) * ringR);
      dummy.rotation.set(0, -a, 0);
      dummy.scale.setScalar(0.85 + Math.sin(t * Math.PI) * 0.25);
      dummy.updateMatrix();
      kernelInst.setMatrixAt(kIdx++, dummy.matrix);
    }
  }
  kernelInst.instanceMatrix.needsUpdate = true;
  cornGroup.add(kernelInst);

  // Golden silk tassel tuft on tip
  const silkMat = new THREE.MeshStandardMaterial({ color: '#fef08a', roughness: 0.6 });
  const silkGeom = new THREE.ConeGeometry(0.05, 0.16, 7);
  const silkMesh = new THREE.Mesh(silkGeom, silkMat);
  silkMesh.position.y = 0.44;
  cornGroup.add(silkMesh);

  // Layered curved green husk leaves wrapping the base
  const huskShape = new THREE.Shape();
  huskShape.moveTo(0, 0);
  huskShape.quadraticCurveTo(0.11, 0.16, 0.05, 0.42);
  huskShape.quadraticCurveTo(0, 0.48, -0.05, 0.42);
  huskShape.quadraticCurveTo(-0.11, 0.16, 0, 0);

  const huskGeom = new THREE.ExtrudeGeometry(huskShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  huskGeom.translate(0, 0, -0.009);

  const huskMat = new THREE.MeshStandardMaterial({
    color: '#22c55e',
    roughness: 0.45,
    metalness: 0.05,
  });

  for (let i = 0; i < 4; i++) {
    const leafPivot = new THREE.Group();
    leafPivot.position.y = -0.34;
    leafPivot.rotation.y = (i * Math.PI) / 2 + 0.3;
    const leaf = new THREE.Mesh(huskGeom, huskMat);
    leaf.position.set(0, 0, 0.11);
    leaf.rotation.x = 0.42;
    leaf.castShadow = true;
    leafPivot.add(leaf);
    cornGroup.add(leafPivot);
  }

  // Subtle orbiting sparkle halo ring (solid polished metal ring instead of wireframe)
  const haloGeom = new THREE.TorusGeometry(0.36, 0.022, 10, 28);
  haloGeom.rotateX(Math.PI / 2.6);
  const haloMat = new THREE.MeshStandardMaterial({
    color: '#fef08a',
    emissive: '#facc15',
    emissiveIntensity: 0.9,
    metalness: 0.9,
    roughness: 0.15,
    transparent: true,
    opacity: 0.75,
  });
  const haloMesh = new THREE.Mesh(haloGeom, haloMat);
  cornGroup.add(haloMesh);

  return cornGroup;
}

// Create High-Detail Checkpoint Nest with Glowing Crystal Eggs & Lantern Flagpost
export function createCheckpointMesh(reached: boolean = false): THREE.Group {
  const nestGroup = new THREE.Group();
  nestGroup.name = 'CheckpointNest';

  const hayTex = getPlatformTexture('hay');
  const hayBump = getPlatformBumpTexture('hay');
  const woodTex = getPlatformTexture('wood');

  // Stone base plinth ring
  const plinthGeom = new THREE.CylinderGeometry(1.22, 1.32, 0.16, 24);
  const plinthMat = new THREE.MeshStandardMaterial({
    color: reached ? '#14532d' : '#475569',
    roughness: 0.7,
    metalness: 0.25,
  });
  const plinth = new THREE.Mesh(plinthGeom, plinthMat);
  plinth.position.y = -0.14;
  plinth.receiveShadow = true;
  nestGroup.add(plinth);

  // Woven twig rim torus + bowl
  const rimGeom = new THREE.TorusGeometry(1.02, 0.2, 12, 28);
  rimGeom.rotateX(Math.PI / 2);
  const twigMat = new THREE.MeshStandardMaterial({
    color: '#854d0e',
    map: woodTex,
    bumpMap: getPlatformBumpTexture('wood'),
    bumpScale: 0.05,
    roughness: 0.88,
  });
  const rimMesh = new THREE.Mesh(rimGeom, twigMat);
  rimMesh.position.y = 0.08;
  rimMesh.castShadow = true;
  rimMesh.receiveShadow = true;
  nestGroup.add(rimMesh);

  // Interlaced twig accents around perimeter
  const twigSegGeom = new THREE.CylinderGeometry(0.045, 0.035, 0.65, 6);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const twig = new THREE.Mesh(twigSegGeom, twigMat);
    twig.position.set(Math.cos(a) * 1.05, 0.14, Math.sin(a) * 1.05);
    twig.rotation.z = Math.PI / 2 - 0.18;
    twig.rotation.y = -a + 0.5;
    twig.castShadow = true;
    nestGroup.add(twig);
  }

  // Soft straw cushion bed
  const strawGeom = new THREE.SphereGeometry(0.95, 20, 10);
  strawGeom.scale(1, 0.22, 1);
  const strawMat = new THREE.MeshStandardMaterial({
    color: '#eab308',
    map: hayTex,
    bumpMap: hayBump,
    bumpScale: 0.04,
    roughness: 0.82,
  });
  const strawMesh = new THREE.Mesh(strawGeom, strawMat);
  strawMesh.position.y = 0.04;
  strawMesh.receiveShadow = true;
  nestGroup.add(strawMesh);

  // 3 Sculpted Glossy Porcelain/Crystal Eggs (Lathe profile)
  const eggColor = reached ? '#22c55e' : '#f59e0b';
  const eggMat = new THREE.MeshPhysicalMaterial({
    color: eggColor,
    roughness: 0.12,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    emissive: eggColor,
    emissiveIntensity: reached ? 0.55 : 0.18,
  });

  const eggProfile: THREE.Vector2[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const y = (t - 0.5) * 0.52;
    const r = Math.sin(t * Math.PI) * 0.19 * (1.12 - t * 0.3);
    eggProfile.push(new THREE.Vector2(Math.max(0.001, r), y));
  }
  const eggGeom = new THREE.LatheGeometry(eggProfile, 18);

  const eggConfigs = [
    { pos: [0, 0.26, 0], rot: [0.05, 0, -0.05], s: 1.1 },
    { pos: [-0.32, 0.22, 0.22], rot: [0.18, 0.4, 0.12], s: 0.92 },
    { pos: [0.32, 0.22, -0.18], rot: [-0.15, -0.3, -0.16], s: 0.95 },
  ];

  eggConfigs.forEach((cfg) => {
    const eggMesh = new THREE.Mesh(eggGeom, eggMat);
    eggMesh.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    eggMesh.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
    eggMesh.scale.setScalar(cfg.s);
    eggMesh.castShadow = true;
    nestGroup.add(eggMesh);
  });

  // Ornate Iron Lantern & Flagpost
  const metalMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.88, roughness: 0.25 });
  const poleBase = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.25, 10), metalMat);
  poleBase.position.set(0.95, 0.12, 0);
  nestGroup.add(poleBase);

  const poleMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.3, 10), metalMat);
  poleMesh.position.set(0.95, 1.25, 0);
  poleMesh.castShadow = true;
  nestGroup.add(poleMesh);

  // Glowing beacon finial sphere on top of pole
  const finialMat = new THREE.MeshStandardMaterial({
    color: reached ? '#4ade80' : '#fbbf24',
    emissive: reached ? '#22c55e' : '#f59e0b',
    emissiveIntensity: reached ? 0.95 : 0.45,
    roughness: 0.15,
    metalness: 0.2,
  });
  const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 1), finialMat);
  finial.position.set(0.95, 2.48, 0);
  nestGroup.add(finial);

  // Sculpted Pennant Flag Banner (tapered ribbon geometry)
  const flagShape = new THREE.Shape();
  flagShape.moveTo(0, 0.24);
  flagShape.lineTo(0.85, 0.12);
  flagShape.lineTo(0.65, 0);
  flagShape.lineTo(0.85, -0.12);
  flagShape.lineTo(0, -0.24);
  flagShape.closePath();

  const flagGeom = new THREE.ExtrudeGeometry(flagShape, {
    depth: 0.025,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  const flagMat = new THREE.MeshStandardMaterial({
    color: reached ? '#10b981' : '#f59e0b',
    emissive: reached ? '#059669' : '#d97706',
    emissiveIntensity: reached ? 0.4 : 0.12,
    roughness: 0.45,
    metalness: 0.15,
  });
  const flagMesh = new THREE.Mesh(flagGeom, flagMat);
  flagMesh.position.set(0.97, 2.05, -0.012);
  flagMesh.castShadow = true;
  nestGroup.add(flagMesh);

  return nestGroup;
}

// Create Grand Sculpted Golden Finish Portal & Crowned Trophy Egg
export function createFinishMesh(): THREE.Group {
  const finishGroup = new THREE.Group();
  finishGroup.name = 'FinishPlatform';

  const goldMat = new THREE.MeshPhysicalMaterial({
    color: '#fbbf24',
    metalness: 0.9,
    roughness: 0.18,
    clearcoat: 0.65,
    clearcoatRoughness: 0.12,
    emissive: '#b45309',
    emissiveIntensity: 0.2,
  });

  const marbleMat = new THREE.MeshPhysicalMaterial({
    color: '#f8fafc',
    map: getPlatformTexture('olympusMarble'),
    bumpMap: getPlatformBumpTexture('olympusMarble'),
    bumpScale: 0.03,
    roughness: 0.28,
    metalness: 0.1,
    clearcoat: 0.5,
  });

  const rubyMat = new THREE.MeshPhysicalMaterial({
    color: '#ef4444',
    metalness: 0.15,
    roughness: 0.08,
    clearcoat: 1.0,
    emissive: '#dc2626',
    emissiveIntensity: 0.45,
  });

  // Stepped marble & gold sanctuary dais
  const daisLower = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.85, 0.2, 24), marbleMat);
  daisLower.position.y = 0.1;
  daisLower.receiveShadow = true;
  const daisUpper = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.35, 0.18, 24), goldMat);
  daisUpper.position.y = 0.26;
  daisUpper.receiveShadow = true;
  finishGroup.add(daisLower, daisUpper);

  // Fluted classical columns via Lathe profile
  const colProfile = [
    new THREE.Vector2(0.46, 0),
    new THREE.Vector2(0.46, 0.35),
    new THREE.Vector2(0.32, 0.5),
    new THREE.Vector2(0.27, 2.0),
    new THREE.Vector2(0.25, 3.45),
    new THREE.Vector2(0.38, 3.65),
    new THREE.Vector2(0.48, 3.85),
    new THREE.Vector2(0.48, 4.05),
    new THREE.Vector2(0.01, 4.05),
  ];
  const colGeom = new THREE.LatheGeometry(colProfile, 16);

  [-2.05, 2.05].forEach((xPos) => {
    const pillar = new THREE.Mesh(colGeom, marbleMat);
    pillar.position.set(xPos, 0.2, 0);
    pillar.castShadow = true;
    pillar.receiveShadow = true;

    const ringBase = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.06, 10, 20), goldMat);
    ringBase.rotation.x = Math.PI / 2;
    ringBase.position.set(xPos, 0.58, 0);

    const ringCap = ringBase.clone();
    ringCap.position.set(xPos, 3.8, 0);

    // Column crown orb
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 16), goldMat);
    orb.position.set(xPos, 4.45, 0);
    orb.castShadow = true;

    finishGroup.add(pillar, ringBase, ringCap, orb);
  });

  // Curved Triumphal Arch Lintel (Half-Torus + Keystones)
  const archGeom = new THREE.TorusGeometry(2.05, 0.22, 14, 32, Math.PI);
  const archMesh = new THREE.Mesh(archGeom, goldMat);
  archMesh.position.set(0, 4.15, 0);
  archMesh.castShadow = true;
  finishGroup.add(archMesh);

  // Keystone emblem at arch apex
  const keystone = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.72, 0.52), marbleMat);
  keystone.position.set(0, 6.2, 0);
  keystone.castShadow = true;
  const gemCrest = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), rubyMat);
  gemCrest.position.set(0, 6.2, 0.28);
  finishGroup.add(keystone, gemCrest);

  // Giant Sculpted Golden Trophy Egg in center (Lathe profile)
  const eggProfile: THREE.Vector2[] = [];
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const y = (t - 0.5) * 1.95;
    const r = Math.sin(t * Math.PI) * 0.74 * (1.12 - t * 0.28);
    eggProfile.push(new THREE.Vector2(Math.max(0.001, r), y));
  }
  const trophyEggGeom = new THREE.LatheGeometry(eggProfile, 28);
  const trophyEggMat = new THREE.MeshPhysicalMaterial({
    color: '#facc15',
    metalness: 0.92,
    roughness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    emissive: '#eab308',
    emissiveIntensity: 0.35,
  });
  const trophyEgg = new THREE.Mesh(trophyEggGeom, trophyEggMat);
  trophyEgg.position.set(0, 2.25, 0);
  trophyEgg.name = 'TrophyEgg';
  trophyEgg.castShadow = true;

  // Sculpted Royal Crown mounted onto TrophyEgg so it rotates with it
  const crownBand = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.32, 0.22, 16), goldMat);
  crownBand.position.y = 0.98;
  trophyEgg.add(crownBand);

  const velvetCap = new THREE.Mesh(new THREE.SphereGeometry(0.31, 14, 12, 0, Math.PI * 2, 0, Math.PI / 2), rubyMat);
  velvetCap.position.y = 1.04;
  trophyEgg.add(velvetCap);

  const spikeGeom = new THREE.ConeGeometry(0.08, 0.24, 6);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const spike = new THREE.Mesh(spikeGeom, goldMat);
    spike.position.set(Math.cos(a) * 0.34, 1.16, Math.sin(a) * 0.34);
    trophyEgg.add(spike);
  }
  finishGroup.add(trophyEgg);

  // Dual Gyroscopic Energy Halo Rings
  const ringGeom = new THREE.TorusGeometry(1.58, 0.055, 12, 40);
  const ringMat = new THREE.MeshStandardMaterial({
    color: '#fef08a',
    emissive: '#facc15',
    emissiveIntensity: 1.1,
    metalness: 0.85,
    roughness: 0.15,
  });
  const ringMesh = new THREE.Mesh(ringGeom, ringMat);
  ringMesh.position.set(0, 2.25, 0);
  ringMesh.name = 'FinishRing';
  finishGroup.add(ringMesh);

  return finishGroup;
}
