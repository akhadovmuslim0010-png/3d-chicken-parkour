import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ChickenSkin, ChickenHat, ChickenCostume, ChickenNeckwear } from '../types';
import { createRealisticChicken, animateChicken, ChickenRig, setChickenOutfit } from '../game/chickenModel';
import { RotateCcw, ZoomIn, ZoomOut, Sparkles } from 'lucide-react';

interface ChickenPreview3DProps {
  skin: ChickenSkin;
  hat?: ChickenHat;
  costume?: ChickenCostume;
  neckwear?: ChickenNeckwear;
  className?: string;
}

export const ChickenPreview3D: React.FC<ChickenPreview3DProps> = ({
  skin,
  hat = 'none',
  costume = 'none',
  neckwear = 'none',
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [viewMode, setViewMode] = useState<'full' | 'head' | 'body'>('full');

  const rigRef = useRef<ChickenRig | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const angleRef = useRef<number>(0.3);
  const isDraggingRef = useRef(false);
  const prevMouseXRef = useRef(0);
  const targetCamYRef = useRef(0.4);
  const targetCamDistRef = useRef(2.6);
  const currentCamDistRef = useRef(2.6);
  const currentCamYRef = useRef(0.4);

  // Initialize Three.js scene for 3D chicken inspection
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 320;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.4, 2.6);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    container.appendChild(renderer.domElement);

    // Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.2);
    keyLight.position.set(3, 4, 3);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.bias = -0.001;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 1.2);
    fillLight.position.set(-3, 2, -2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xfef08a, 1.6);
    rimLight.position.set(0, 3, -3);
    scene.add(rimLight);

    // Soft Studio Pedestal Platform
    const pedestalGeo = new THREE.CylinderGeometry(0.9, 1.05, 0.12, 36);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.4,
      metalness: 0.6,
    });
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.y = -0.56;
    pedestal.receiveShadow = true;
    scene.add(pedestal);

    // Subtle Glow Ring on Pedestal
    const ringGeo = new THREE.RingGeometry(0.85, 0.92, 36);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.6,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -0.495;
    scene.add(ring);

    // Create Initial Chicken
    const rig = createRealisticChicken(skin, (hat || 'none') as ChickenHat, (costume || 'none') as ChickenCostume, (neckwear || 'none') as ChickenNeckwear);
    rig.group.position.set(0, -0.48, 0);
    scene.add(rig.group);
    rigRef.current = rig;

    // Handle Window/Container Resize
    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    // Animation Loop
    let time = 0;
    const animate = () => {
      time += 0.02;
      animFrameRef.current = requestAnimationFrame(animate);

      if (autoRotate && !isDraggingRef.current) {
        angleRef.current += 0.008;
      }

      if (rigRef.current) {
        rigRef.current.group.rotation.y = angleRef.current;

        // Smooth idle animation
        animateChicken(rigRef.current, {
          isMoving: false,
          isGrounded: true,
          isFlapping: false,
          isSprinting: false,
          velocity: { x: 0, y: 0, z: 0 },
          time,
        });
      }

      // Smooth camera transition for view modes
      currentCamDistRef.current += (targetCamDistRef.current - currentCamDistRef.current) * 0.1;
      currentCamYRef.current += (targetCamYRef.current - currentCamYRef.current) * 0.1;

      camera.position.set(0, currentCamYRef.current, currentCamDistRef.current);
      camera.lookAt(0, currentCamYRef.current * 0.5 - 0.1, 0);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', handleResize);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  // Update chicken model when skin, hat, costume, or neckwear change
  useEffect(() => {
    if (!sceneRef.current) return;

    if (rigRef.current) {
      const curRot = rigRef.current.group.rotation.y;
      sceneRef.current.remove(rigRef.current.group);
      const newRig = createRealisticChicken(skin, (hat || 'none') as ChickenHat, (costume || 'none') as ChickenCostume, (neckwear || 'none') as ChickenNeckwear);
      newRig.group.position.set(0, -0.48, 0);
      newRig.group.rotation.y = curRot;
      sceneRef.current.add(newRig.group);
      rigRef.current = newRig;
    }
  }, [skin, hat, costume, neckwear]);

  // Adjust camera targets based on viewMode
  useEffect(() => {
    if (viewMode === 'full') {
      targetCamDistRef.current = 2.6;
      targetCamYRef.current = 0.4;
    } else if (viewMode === 'head') {
      targetCamDistRef.current = 1.4;
      targetCamYRef.current = 0.48;
    } else if (viewMode === 'body') {
      targetCamDistRef.current = 1.6;
      targetCamYRef.current = 0.05;
    }
  }, [viewMode]);

  // Mouse & Touch Dragging for 360° inspection
  const handlePointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true;
    prevMouseXRef.current = e.clientX;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const deltaX = e.clientX - prevMouseXRef.current;
    prevMouseXRef.current = e.clientX;
    angleRef.current += deltaX * 0.012;
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    isDraggingRef.current = false;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}
  };

  return (
    <div
      className={`relative flex flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border border-amber-500/30 overflow-hidden shadow-2xl select-none ${className}`}
    >
      {/* 3D Canvas Viewport */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="w-full h-full min-h-[260px] cursor-grab active:cursor-grabbing relative flex items-center justify-center"
      />

      {/* Interactive Controls Overlay */}
      <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
        <button
          type="button"
          onClick={() => setAutoRotate(!autoRotate)}
          title="Avtomatik fırlanma"
          className={`p-2 rounded-xl border backdrop-blur-md transition-all shadow-md text-xs font-bold flex items-center gap-1 ${
            autoRotate
              ? 'bg-amber-500/20 border-amber-400 text-amber-300'
              : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-white'
          }`}
        >
          <RotateCcw className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} />
        </button>
      </div>

      {/* View Presets (Full, Head, Body) */}
      <div className="absolute bottom-3 inset-x-3 flex items-center justify-between pointer-events-none z-10">
        <div className="px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-800 text-[11px] font-bold text-slate-400 backdrop-blur-md">
          🖱️ Fırlatmaq üçün çəkin
        </div>

        <div className="flex items-center gap-1 pointer-events-auto bg-slate-950/80 p-1 rounded-xl border border-slate-800 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setViewMode('full')}
            className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors ${
              viewMode === 'full' ? 'bg-amber-400 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Bütün
          </button>
          <button
            type="button"
            onClick={() => setViewMode('head')}
            className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors ${
              viewMode === 'head' ? 'bg-amber-400 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Papaq
          </button>
          <button
            type="button"
            onClick={() => setViewMode('body')}
            className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors ${
              viewMode === 'body' ? 'bg-amber-400 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Kostyum
          </button>
        </div>
      </div>
    </div>
  );
};
