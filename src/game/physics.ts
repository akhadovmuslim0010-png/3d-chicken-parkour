import * as THREE from 'three';
import { LevelData, PlatformDef, CollectibleDef, HazardDef, CheckpointDef } from '../types';

export interface PlayerPhysicsState {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  rotationY: number;
  isGrounded: boolean;
  isFlapping: boolean;
  isSprinting: boolean;
  flapsRemaining: number;
  maxFlaps: number;
  lastGroundedTime: number;
  groundFlapTimer?: number;
  lastPushTime?: number;
  lastTeleportTime?: number;
  lastBounceTime?: number;
  lastBouncePlatId?: string;
  crumblingStates: { [platformId: string]: { timer: number; fell: boolean; originalY: number } };
  activeSwitches: { [switchId: string]: boolean };
  timedGateTimers?: { [gateId: string]: number };
  activeMovingPlatformId: string | null;
}

export const GRAVITY = -23;
export const GLIDE_GRAVITY = -4.5; // Soft gentle glide flutter
export const JUMP_FORCE = 7.8;
export const FLAP_LIFT_FORCE = 5.2;
export const BOUNCE_FORCE = 20.0;
export const WALK_SPEED = 8.0;
export const SPRINT_SPEED = 13.5;
export const AIR_CONTROL = 0.96;

export function updatePhysics(
  player: PlayerPhysicsState,
  input: {
    moveForward: number;
    moveRight: number;
    jump: boolean;
    jumpHeld: boolean;
    flap?: boolean;
    sprint: boolean;
    cameraAngle: number;
  },
  level: LevelData,
  delta: number,
  time: number,
  callbacks: {
    onCollectCorn: (corn: CollectibleDef) => void;
    onReachCheckpoint: (cp: CheckpointDef) => void;
    onBounce: () => void;
    onFlap: () => void;
    onHazardHit?: () => void;
    onHazardPush?: (hazard: HazardDef, pushVector: THREE.Vector3) => void;
    onTeleport?: (targetPos: THREE.Vector3) => void;
    onSwitchToggle?: (switchId: string, targetId?: string) => void;
    onMagneticLaunch?: (impulse: THREE.Vector3) => void;
    onFinish: () => void;
  }
): { isDead: boolean; isCompleted: boolean } {
  // Cap delta time to prevent tunneling
  const dt = Math.min(delta, 0.05);

  // Update Timed Gates countdown
  if (player.timedGateTimers) {
    for (const [targetId, remaining] of Object.entries(player.timedGateTimers)) {
      if (remaining > 0) {
        player.timedGateTimers[targetId] = remaining - dt;
        if (player.timedGateTimers[targetId] <= 0) {
          player.activeSwitches[targetId] = false;
        }
      }
    }
  }

  // 1. Calculate Input Direction in Camera Space
  const moveVec = new THREE.Vector3(0, 0, 0);
  const isMoving = input.moveForward !== 0 || input.moveRight !== 0;
  if (isMoving) {
    // W (forward=1) -> 0; S (forward=-1) -> Math.PI; D (right=1) -> -Math.PI/2; A (right=-1) -> +Math.PI/2
    const inputAngle = Math.atan2(-input.moveRight, input.moveForward);
    const targetAngle = input.cameraAngle + inputAngle;

    const currentSpeed = (input.sprint ? SPRINT_SPEED : WALK_SPEED) * (player.isGrounded ? 1.0 : AIR_CONTROL);
    moveVec.x = Math.sin(targetAngle) * currentSpeed;
    moveVec.z = Math.cos(targetAngle) * currentSpeed;

    // Smooth chicken orientation towards movement direction
    const currentRot = player.rotationY;
    const diff = THREE.MathUtils.euclideanModulo(targetAngle - currentRot + Math.PI, Math.PI * 2) - Math.PI;
    player.rotationY = currentRot + diff * 14 * dt;
  }

  // 2. Horizontal Velocity Interpolation (Ground friction & air drift)
  const accelRate = player.isGrounded ? 16 : 8.5;
  player.velocity.x = THREE.MathUtils.lerp(player.velocity.x, moveVec.x, accelRate * dt);
  player.velocity.z = THREE.MathUtils.lerp(player.velocity.z, moveVec.z, accelRate * dt);

  // 3. Jump & Flap Mechanics with Coyote Time and Aerodynamic Surge
  player.isFlapping = false;

  // Handle active wing flap animation timer
  if (player.groundFlapTimer && player.groundFlapTimer > 0) {
    player.groundFlapTimer -= dt;
    player.isFlapping = true;
  }

  // Coyote time check (0.2s after walking off an edge)
  const isWithinCoyoteTime = (time - (player.lastGroundedTime || 0)) < 0.20;

  if (input.jump) {
    if (player.isGrounded || (isWithinCoyoteTime && player.velocity.y <= 0.5)) {
      // Full energetic wing-flapping takeoff right from the spot on the ground!
      player.velocity.y = JUMP_FORCE;
      player.isGrounded = false;
      player.isFlapping = true;
      player.groundFlapTimer = 0.55;
      player.flapsRemaining = player.maxFlaps;
      player.activeMovingPlatformId = null;
      player.lastGroundedTime = -100; // Consume coyote time

      if (isMoving) {
        player.velocity.x += THREE.MathUtils.clamp(moveVec.x * 0.35, -3.0, 3.0);
        player.velocity.z += THREE.MathUtils.clamp(moveVec.z * 0.35, -3.0, 3.0);
      }

      callbacks.onFlap();
    } else if (player.flapsRemaining > 0) {
      // Mid-air wing flap with aerodynamic boost!
      player.velocity.y = FLAP_LIFT_FORCE;
      player.flapsRemaining -= 1;
      player.isFlapping = true;
      player.groundFlapTimer = 0.50;
      player.activeMovingPlatformId = null;

      // Add forward momentum boost in facing or movement direction for long jumps
      if (isMoving) {
        player.velocity.x += THREE.MathUtils.clamp(moveVec.x * 0.45, -3.5, 3.5);
        player.velocity.z += THREE.MathUtils.clamp(moveVec.z * 0.45, -3.5, 3.5);
      } else {
        player.velocity.x += Math.sin(player.rotationY) * 2.2;
        player.velocity.z += Math.cos(player.rotationY) * 2.2;
      }

      callbacks.onFlap();
    }
  }

  // Mid-air gliding flutter (hold jump to descend slowly like a parachute chicken!)
  if (!player.isGrounded && input.jumpHeld && player.velocity.y < 0) {
    player.isFlapping = true;
    player.velocity.y = THREE.MathUtils.lerp(player.velocity.y, -1.8, 8 * dt);
  } else {
    // Standard gravity
    player.velocity.y += GRAVITY * dt;
  }

  // Terminal velocity cap
  player.velocity.y = Math.max(player.velocity.y, -28);

  // 4. Moving Platform Updates & Carrier Delta
  const platformOffsets: { [id: string]: THREE.Vector3 } = {};
  for (const plat of level.platforms) {
    if (plat.type === 'moving' && plat.moveOffset && plat.moveSpeed) {
      const prevCycle = (Math.sin((time - dt) * plat.moveSpeed) + 1) / 2;
      const currCycle = (Math.sin(time * plat.moveSpeed) + 1) / 2;

      const currOffset = new THREE.Vector3(
        plat.moveOffset[0] * currCycle,
        plat.moveOffset[1] * currCycle,
        plat.moveOffset[2] * currCycle
      );
      const deltaOffset = new THREE.Vector3(
        plat.moveOffset[0] * (currCycle - prevCycle),
        plat.moveOffset[1] * (currCycle - prevCycle),
        plat.moveOffset[2] * (currCycle - prevCycle)
      );

      platformOffsets[plat.id] = currOffset;

      // If chicken is standing on this moving platform, carry the chicken with the platform!
      if (player.activeMovingPlatformId === plat.id && player.isGrounded) {
        player.position.add(deltaOffset);
      }
    }
  }

  // 5. Integrate Position
  const chickenRadius = 0.60; // More forgiving horizontal edge detection
  const chickenHeight = 1.1;

  const nextPos = player.position.clone().add(player.velocity.clone().multiplyScalar(dt));

  let wasGrounded = false;
  let launchedThisFrame = false;
  let standingMovingPlatformId: string | null = null;

  const prevY = player.position.y;
  const midX = (player.position.x + nextPos.x) * 0.5;
  const midY = (prevY + nextPos.y) * 0.5;
  const midZ = (player.position.z + nextPos.z) * 0.5;

  // 6. Platform Collisions
  for (const plat of level.platforms) {
    const platOffset = platformOffsets[plat.id];
    const platPosX = plat.position[0] + (platOffset ? platOffset.x : 0);
    const platPosY = plat.position[1] + (platOffset ? platOffset.y : 0);
    const platPosZ = plat.position[2] + (platOffset ? platOffset.z : 0);

    // Check if platform is currently hidden by switch condition
    if (plat.hidden && !player.activeSwitches?.[plat.id]) {
      continue;
    }

    // Check disappearing platform state (active / inactive blink)
    if (plat.type === 'disappearing') {
      const period = plat.blinkPeriod || 3.0;
      const offset = plat.blinkOffset || 0;
      const phase = (time + offset) % period;
      const isPlatformSolid = phase < period * 0.65; // Extended solid window for easier crossing
      if (!isPlatformSolid) {
        continue;
      }
    }

    // Check crumbling platform state
    if (plat.type === 'crumbling') {
      if (!player.crumblingStates[plat.id]) {
        player.crumblingStates[plat.id] = { timer: 0, fell: false, originalY: plat.position[1] };
      }
      const crState = player.crumblingStates[plat.id];
      if (crState.timer > 0) {
        crState.timer += dt;
        const delay = Math.max(plat.crumbleDelay || 1.2, 1.8); // Minimum 1.8s for relaxed crossing
        if (crState.timer > delay) {
          crState.fell = true;
        }
      }
      if (crState.fell) {
        // Platform has fallen down, ignore collision
        continue;
      }
    }

    const isLaunchPad =
      plat.type === 'bounce' ||
      plat.type === 'hyperCannon' ||
      plat.type === 'chronoRewindPad' ||
      plat.type === 'energyShieldBumper' ||
      plat.type === 'rocketBooster' ||
      plat.type === 'superFeatherPad' ||
      plat.type === 'magneticRail';

    // Give bounce/launch pads slightly more generous horizontal forgiveness
    const padExtraRadius = isLaunchPad ? 0.20 : 0;
    const minX = platPosX - plat.size[0] / 2 - chickenRadius - padExtraRadius;
    const maxX = platPosX + plat.size[0] / 2 + chickenRadius + padExtraRadius;
    const minZ = platPosZ - plat.size[2] / 2 - chickenRadius - padExtraRadius;
    const maxZ = platPosZ + plat.size[2] / 2 + chickenRadius + padExtraRadius;
    const platTop = platPosY + plat.size[1] / 2;
    const platBottom = platPosY - plat.size[1] / 2;

    // Check AABB overlap in X and Z (using either nextPos or midPos to prevent fast-move tunneling)
    const inXZ =
      (nextPos.x >= minX && nextPos.x <= maxX && nextPos.z >= minZ && nextPos.z <= maxZ) ||
      (midX >= minX && midX <= maxX && midZ >= minZ && midZ <= maxZ);

    if (inXZ) {
      // Gravity Lift / Anti-Gravity updraft column
      if (plat.type === 'gravityLift') {
        const liftHeight = plat.size[1] + 14;
        if (player.position.y >= platBottom && player.position.y <= platTop + liftHeight) {
          player.velocity.y = Math.min(player.velocity.y + 36 * dt, 15.5);
          player.flapsRemaining = player.maxFlaps;
          player.isFlapping = true;
        }
        continue;
      }

      // Super Glide / Thermal Flight Zone
      if (plat.type === 'superGlide') {
        const zoneHeight = plat.size[1] + 16;
        if (player.position.y >= platBottom - 2 && player.position.y <= platTop + zoneHeight) {
          player.velocity.y = Math.max(player.velocity.y + 14 * dt, -1.8);
          player.velocity.z = Math.min(player.velocity.z + 14 * dt, 17.5);
          player.flapsRemaining = player.maxFlaps;
          player.isFlapping = true;
        }
        continue;
      }

      // Anti-Gravity Cosmic Floater Zone (Moon Gravity / High jumps)
      if (plat.type === 'antiGravZone') {
        const zoneHeight = plat.size[1] + 18;
        if (player.position.y >= platBottom - 1 && player.position.y <= platTop + zoneHeight) {
          player.velocity.y = Math.min(player.velocity.y + 18 * dt, 11.5);
          player.flapsRemaining = player.maxFlaps;
          player.isFlapping = true;
        }
        continue;
      }

      // Mid-Air Jump Booster Ring (Launches chicken like a cannon)
      if (plat.type === 'jumpBoosterRing') {
        const hitDist = plat.size[0] * 0.9 + chickenRadius;
        const d1 = Math.hypot(player.position.x - platPosX, player.position.y - platPosY, player.position.z - platPosZ);
        const d2 = Math.hypot(nextPos.x - platPosX, nextPos.y - platPosY, nextPos.z - platPosZ);
        const canTrigger = !(player.lastBouncePlatId === plat.id && time - (player.lastBounceTime || 0) < 0.25);
        if (canTrigger && (d1 < hitDist || d2 < hitDist)) {
          player.lastBouncePlatId = plat.id;
          player.lastBounceTime = time;
          const impulse = new THREE.Vector3(...(plat.magneticImpulse || [0, 9, 30]));
          player.velocity.copy(impulse);
          wasGrounded = false;
          launchedThisFrame = true;
          callbacks.onMagneticLaunch?.(impulse);
        }
        continue;
      }

      // Phase Accelerator (Hyper-dimensional warp catapult)
      if (plat.type === 'phaseAccelerator') {
        const hitDist = plat.size[0] * 0.95 + chickenRadius;
        const d1 = Math.hypot(player.position.x - platPosX, player.position.y - platPosY, player.position.z - platPosZ);
        const d2 = Math.hypot(nextPos.x - platPosX, nextPos.y - platPosY, nextPos.z - platPosZ);
        const canTrigger = !(player.lastBouncePlatId === plat.id && time - (player.lastBounceTime || 0) < 0.25);
        if (canTrigger && (d1 < hitDist || d2 < hitDist)) {
          player.lastBouncePlatId = plat.id;
          player.lastBounceTime = time;
          const impulse = new THREE.Vector3(...(plat.magneticImpulse || [0, 12, 34]));
          player.velocity.copy(impulse);
          player.flapsRemaining = player.maxFlaps;
          wasGrounded = false;
          launchedThisFrame = true;
          callbacks.onMagneticLaunch?.(impulse);
        }
        continue;
      }

      // Black Hole Slingshot Core (Gravitational vortex catapult)
      if (plat.type === 'blackHoleSling') {
        const hitDist = plat.size[0] * 1.05 + chickenRadius;
        const d1 = Math.hypot(player.position.x - platPosX, player.position.y - platPosY, player.position.z - platPosZ);
        const d2 = Math.hypot(nextPos.x - platPosX, nextPos.y - platPosY, nextPos.z - platPosZ);
        const canTrigger = !(player.lastBouncePlatId === plat.id && time - (player.lastBounceTime || 0) < 0.25);
        if (canTrigger && (d1 < hitDist || d2 < hitDist)) {
          player.lastBouncePlatId = plat.id;
          player.lastBounceTime = time;
          const impulse = new THREE.Vector3(...(plat.slingshotVelocity || [0, 14, 34]));
          player.velocity.copy(impulse);
          player.flapsRemaining = player.maxFlaps + 2;
          wasGrounded = false;
          launchedThisFrame = true;
          callbacks.onMagneticLaunch?.(impulse);
        }
        continue;
      }

      // Magma Geyser (Pulsing high-pressure thermal lift column)
      if (plat.type === 'magmaGeyser') {
        const zoneHeight = plat.size[1] + 18;
        if (player.position.y >= platBottom - 1 && player.position.y <= platTop + zoneHeight) {
          player.velocity.y = Math.min(player.velocity.y + (plat.geyserLift || 30) * dt, 18.0);
          player.flapsRemaining = player.maxFlaps;
          player.isFlapping = true;
        }
        continue;
      }

      // Gravity Inverter (Floating anti-gravity field)
      if (plat.type === 'gravityInverter') {
        const zoneHeight = plat.size[1] + 16;
        if (player.position.y >= platBottom - 1 && player.position.y <= platTop + zoneHeight) {
          player.velocity.y = Math.min(player.velocity.y + 24 * dt, 14.0);
          player.flapsRemaining = player.maxFlaps;
          player.isFlapping = true;
        }
        continue;
      }

      // Wind Tunnel (Constant directional gust)
      if (plat.type === 'windTunnel') {
        const zoneHeight = plat.size[1] + 14;
        if (player.position.y >= platBottom - 1 && player.position.y <= platTop + zoneHeight) {
          const wv = plat.windVector || [0, 6, 8];
          player.velocity.x += wv[0] * dt;
          player.velocity.y += wv[1] * dt;
          player.velocity.z += wv[2] * dt;
        }
        continue;
      }

      // Dedicated reliable contact check for Bounce & Launch Pads (handles fast falls, side entries, and flaps!)
      if (isLaunchPad) {
        const sweptDownOntoPad = prevY >= platTop - 0.75 && nextPos.y <= platTop + 0.45;
        const bodyIntersectsPad = nextPos.y >= platBottom - 0.35 && nextPos.y <= platTop + 0.45 && prevY >= platBottom - 0.65;
        const canBounceOnPad = !(player.lastBouncePlatId === plat.id && time - (player.lastBounceTime || 0) < 0.16);

        if (canBounceOnPad && (sweptDownOntoPad || bodyIntersectsPad)) {
          player.lastBouncePlatId = plat.id;
          player.lastBounceTime = time;
          player.lastGroundedTime = -100;
          nextPos.y = Math.max(nextPos.y, platTop + 0.08);
          player.flapsRemaining = player.maxFlaps;
          wasGrounded = false;
          launchedThisFrame = true;
          standingMovingPlatformId = null;

          if (plat.type === 'bounce') {
            player.velocity.y = BOUNCE_FORCE;
            callbacks.onBounce();
          } else if (plat.type === 'hyperCannon') {
            const launch = new THREE.Vector3(...(plat.cannonLaunchImpulse || [0, 16, 36]));
            player.velocity.copy(launch);
            player.flapsRemaining = player.maxFlaps + 2;
            callbacks.onMagneticLaunch?.(launch);
          } else if (plat.type === 'chronoRewindPad') {
            player.flapsRemaining = 8;
            player.velocity.y = 10.5;
            callbacks.onBounce();
          } else if (plat.type === 'energyShieldBumper') {
            const shieldImp = new THREE.Vector3(...(plat.shieldImpulse || [0, 15, 28]));
            player.velocity.copy(shieldImp);
            callbacks.onBounce();
          } else if (plat.type === 'rocketBooster') {
            const thrust = new THREE.Vector3(...(plat.rocketThrust || [0, 16, 32]));
            player.velocity.copy(thrust);
            player.flapsRemaining = player.maxFlaps + 2;
            callbacks.onBounce();
          } else if (plat.type === 'superFeatherPad') {
            player.flapsRemaining = 6;
            player.velocity.y = 11.5;
            callbacks.onBounce();
          } else if (plat.type === 'magneticRail') {
            const impulse = new THREE.Vector3(...(plat.magneticImpulse || [0, 10, 26]));
            player.velocity.copy(impulse);
            callbacks.onMagneticLaunch?.(impulse);
          }
          continue;
        }
      }

      // Landing on top of solid platform (only if a bounce/launch pad didn't already launch us this frame)
      const topTolerance = plat.type === 'moving' ? 0.65 : 0.50;
      if (!launchedThisFrame && prevY >= platTop - topTolerance && nextPos.y <= platTop + 0.35) {
        nextPos.y = platTop;
        player.velocity.y = 0;
        wasGrounded = true;
        player.lastGroundedTime = time;

        // Reset flaps on landing
        player.flapsRemaining = player.maxFlaps;

        if (plat.type === 'lightningDashPad') {
          player.velocity.z = Math.max(player.velocity.z + (plat.dashVelocity || 24), 32);
          player.flapsRemaining = player.maxFlaps + 1;
          callbacks.onBounce();
        } else if (plat.type === 'iceSlideRamp') {
          player.velocity.z = Math.max(player.velocity.z + 18, 22);
        } else if (plat.type === 'speedBoost') {
          player.velocity.z += 15;
        } else if (plat.type === 'rotatingCylinder') {
          const roll = (plat.rollSpeed || 2.4);
          nextPos.x += roll * dt;
        } else if (plat.type === 'conveyor') {
          const cvX = plat.conveyorVelocity?.[0] ?? 0;
          const cvZ = plat.conveyorVelocity?.[2] ?? 8;
          nextPos.x += cvX * dt;
          nextPos.z += cvZ * dt;
        } else if (plat.type === 'teleport' && plat.teleportTarget) {
          const canTeleport = !player.lastTeleportTime || time - player.lastTeleportTime > 1.0;
          if (canTeleport) {
            player.lastTeleportTime = time;
            const target = new THREE.Vector3(...plat.teleportTarget);
            nextPos.copy(target);
            player.position.copy(target);
            player.velocity.set(0, 4, 0);
            callbacks.onTeleport?.(target);
          }
        } else if (plat.type === 'switch') {
          if (!player.activeSwitches) player.activeSwitches = {};
          if (!player.activeSwitches[plat.id]) {
            player.activeSwitches[plat.id] = true;
            if (plat.switchTargetId) {
              player.activeSwitches[plat.switchTargetId] = true;
            }
            callbacks.onSwitchToggle?.(plat.id, plat.switchTargetId);
          }
        } else if (plat.type === 'timedGate') {
          if (!player.activeSwitches) player.activeSwitches = {};
          if (!player.timedGateTimers) player.timedGateTimers = {};
          if (plat.switchTargetId) {
            player.activeSwitches[plat.switchTargetId] = true;
            // Generous gate duration (minimum 9 seconds) so player has ample time
            player.timedGateTimers[plat.switchTargetId] = Math.max(plat.gateDuration || 6.0, 9.0);
            callbacks.onSwitchToggle?.(plat.id, plat.switchTargetId);
          }
        } else if (plat.type === 'finish') {
          callbacks.onFinish();
        } else if (plat.type === 'crumbling') {
          // Trigger crumble timer if not already triggered
          if (player.crumblingStates[plat.id].timer === 0) {
            player.crumblingStates[plat.id].timer = 0.001;
          }
        } else if (plat.type === 'moving') {
          standingMovingPlatformId = plat.id;
        }
      }
      // Hitting ceiling / platform underside (never clamp downward if a launch pad just launched us)
      else if (!launchedThisFrame && prevY + chickenHeight <= platBottom + 0.1 && nextPos.y + chickenHeight >= platBottom) {
        nextPos.y = platBottom - chickenHeight;
        player.velocity.y = Math.min(0, player.velocity.y);
      }
    }
  }

  player.isGrounded = wasGrounded;
  player.activeMovingPlatformId = wasGrounded ? standingMovingPlatformId : null;
  player.position.copy(nextPos);

  // 7. Checkpoint Safe Zones & Hazard Collisions (Hazards push the chicken instead of killing)
  // Check if player is near any checkpoint (Safe Zone)
  let isInSafeCheckpointZone = false;
  for (const cp of level.checkpoints) {
    const cpPos = new THREE.Vector3(...cp.position);
    if (player.position.distanceTo(cpPos) < 4.0) {
      isInSafeCheckpointZone = true;
      break;
    }
  }

  // Handle Hazard Collisions (Knockback & Push instead of death)
  if (!isInSafeCheckpointZone) {
    const now = time;
    const canBePushed = !player.lastPushTime || (now - player.lastPushTime) > 0.35;

    for (const haz of level.hazards) {
      if (haz.type === 'spinner') {
        const bladeRadius = haz.size[0] / 2;
        const hazCenter = new THREE.Vector3(...haz.position);
        const distToCenter = player.position.distanceTo(hazCenter);

        if (distToCenter < bladeRadius + chickenRadius && Math.abs(player.position.y - hazCenter.y) < 1.0) {
          if (canBePushed) {
            player.lastPushTime = now;

            // Radial push vector away from spinner center
            const pushDir = new THREE.Vector3(
              player.position.x - haz.position[0],
              0,
              player.position.z - haz.position[2]
            );
            if (pushDir.lengthSq() < 0.001) pushDir.set(0, 0, 1);
            pushDir.normalize();

            // Tangential spin velocity
            const spinSpeed = (haz.speed || 2.0);
            const tangent = new THREE.Vector3(-pushDir.z, 0, pushDir.x).multiplyScalar(spinSpeed >= 0 ? 1 : -1);

            const pushImpulse = pushDir.multiplyScalar(13).add(tangent.multiplyScalar(9));
            pushImpulse.y = 8.5; // Upward knockback bounce

            player.velocity.copy(pushImpulse);
            player.isGrounded = false;
            player.activeMovingPlatformId = null;

            callbacks.onHazardPush?.(haz, pushImpulse);
          }
        }
      } else if (haz.type === 'swing_hammer') {
        const swingOffset = Math.sin(time * (haz.speed || 2)) * (haz.range || 4);
        const hammerPos = new THREE.Vector3(haz.position[0] + swingOffset, haz.position[1] - 2, haz.position[2]);

        if (player.position.distanceTo(hammerPos) < 1.6) {
          if (canBePushed) {
            player.lastPushTime = now;

            const swingDir = Math.cos(time * (haz.speed || 2)); // Direction of hammer swing motion
            const pushImpulse = new THREE.Vector3(
              swingDir * 16,
              9.0,
              (Math.random() - 0.5) * 6
            );

            player.velocity.copy(pushImpulse);
            player.isGrounded = false;
            player.activeMovingPlatformId = null;

            callbacks.onHazardPush?.(haz, pushImpulse);
          }
        }
      } else if (haz.type === 'laser_beam') {
        // Pulsing laser barrier that turns on and off
        const interval = haz.pulseInterval || 3.0;
        const isActive = (time % interval) < (interval * 0.65);
        if (isActive) {
          const hazCenter = new THREE.Vector3(...haz.position);
          const xSpan = haz.size[0] / 2 + chickenRadius;
          const zSpan = haz.size[2] / 2 + chickenRadius;
          if (
            Math.abs(player.position.x - hazCenter.x) < xSpan &&
            Math.abs(player.position.z - hazCenter.z) < zSpan &&
            Math.abs(player.position.y - hazCenter.y) < 1.2
          ) {
            if (canBePushed) {
              player.lastPushTime = now;
              const pushImpulse = new THREE.Vector3(
                (player.position.x - hazCenter.x) * 12 || 10,
                11.0,
                (player.position.z - hazCenter.z) * 12 || 10
              );
              player.velocity.copy(pushImpulse);
              player.isGrounded = false;
              player.activeMovingPlatformId = null;
              callbacks.onHazardPush?.(haz, pushImpulse);
            }
          }
        }
      } else if (haz.type === 'orbital_saw') {
        // Saw orbiting in a circle around central point
        const radius = haz.range || 4.0;
        const speed = haz.speed || 2.5;
        const sawX = haz.position[0] + Math.cos(time * speed) * radius;
        const sawZ = haz.position[2] + Math.sin(time * speed) * radius;
        const sawPos = new THREE.Vector3(sawX, haz.position[1], sawZ);

        if (player.position.distanceTo(sawPos) < 1.8) {
          if (canBePushed) {
            player.lastPushTime = now;
            const pushDir = player.position.clone().sub(sawPos).normalize();
            pushDir.y = 0.8;
            player.velocity.copy(pushDir.multiplyScalar(15));
            player.isGrounded = false;
            player.activeMovingPlatformId = null;
            callbacks.onHazardPush?.(haz, player.velocity);
          }
        }
      } else if (haz.type === 'crushing_block') {
        // Heavy stamper block that slams down and slowly retracts
        const cycle = (Math.sin(time * (haz.speed || 3.0)) + 1) / 2; // 0 to 1
        const slamY = haz.position[1] - (cycle < 0.35 ? (haz.range || 5.0) * (1 - cycle / 0.35) : 0);
        const blockPos = new THREE.Vector3(haz.position[0], slamY, haz.position[2]);

        const dx = Math.abs(player.position.x - blockPos.x);
        const dz = Math.abs(player.position.z - blockPos.z);
        const dy = Math.abs(player.position.y - blockPos.y);

        if (dx < haz.size[0] / 2 + chickenRadius && dz < haz.size[2] / 2 + chickenRadius && dy < haz.size[1] / 2 + chickenHeight) {
          if (canBePushed) {
            player.lastPushTime = now;
            const pushImpulse = new THREE.Vector3(
              (player.position.x - blockPos.x) * 14 || 12,
              8.0,
              (player.position.z - blockPos.z) * 14 || 12
            );
            player.velocity.copy(pushImpulse);
            player.isGrounded = false;
            player.activeMovingPlatformId = null;
            callbacks.onHazardPush?.(haz, pushImpulse);
          }
        }
      } else if (haz.type === 'flame_geyser') {
        // Vertical fire eruption column
        const interval = haz.pulseInterval || 3.2;
        const phase = time % interval;
        const isErupting = phase < 1.4;

        if (isErupting) {
          const geyserCenter = new THREE.Vector3(...haz.position);
          const xDist = Math.abs(player.position.x - geyserCenter.x);
          const zDist = Math.abs(player.position.z - geyserCenter.z);
          const yDist = player.position.y - geyserCenter.y;

          if (xDist < 1.8 && zDist < 1.8 && yDist >= 0 && yDist <= (haz.size[1] || 8.0)) {
            if (canBePushed) {
              player.lastPushTime = now;
              const pushImpulse = new THREE.Vector3(
                (Math.random() - 0.5) * 8,
                14.0,
                (Math.random() - 0.5) * 8
              );
              player.velocity.copy(pushImpulse);
              player.isGrounded = false;
              player.activeMovingPlatformId = null;
              callbacks.onHazardPush?.(haz, pushImpulse);
            }
          }
        }
      } else if (haz.type === 'electric_barrier') {
        // Rotating electric node / tesla arc
        const hazCenter = new THREE.Vector3(...haz.position);
        const arcRadius = haz.range || 3.5;
        const dist = player.position.distanceTo(hazCenter);

        if (dist < arcRadius + chickenRadius && Math.abs(player.position.y - hazCenter.y) < 2.0) {
          if (canBePushed) {
            player.lastPushTime = now;
            const pushDir = player.position.clone().sub(hazCenter).normalize();
            pushDir.y = 1.0;
            const pushImpulse = pushDir.multiplyScalar(16);
            player.velocity.copy(pushImpulse);
            player.isGrounded = false;
            player.activeMovingPlatformId = null;
            callbacks.onHazardPush?.(haz, pushImpulse);
          }
        }
      } else if (haz.type === 'shockwave_ring') {
        // Pulsing expanding shockwave ring
        const hazCenter = new THREE.Vector3(...haz.position);
        const cycle = (time % (haz.pulseInterval || 3.0)) / (haz.pulseInterval || 3.0);
        const currentRadius = cycle * (haz.range || 6.0);
        const dist = Math.hypot(player.position.x - hazCenter.x, player.position.z - hazCenter.z);
        const yDist = Math.abs(player.position.y - hazCenter.y);

        if (Math.abs(dist - currentRadius) < 0.8 && yDist < 1.4) {
          if (canBePushed) {
            player.lastPushTime = now;
            const pushDir = new THREE.Vector3(player.position.x - hazCenter.x, 0, player.position.z - hazCenter.z).normalize();
            pushDir.y = 1.2;
            const pushImpulse = pushDir.multiplyScalar(15);
            player.velocity.copy(pushImpulse);
            player.isGrounded = false;
            callbacks.onHazardPush?.(haz, pushImpulse);
          }
        }
      } else if (haz.type === 'patrol_blaster') {
        // Drone/blaster patrolling on axis
        const axis = haz.axis || 'x';
        const offset = Math.sin(time * (haz.speed || 2.5)) * (haz.range || 4.0);
        const dronePos = new THREE.Vector3(...haz.position);
        if (axis === 'x') dronePos.x += offset;
        else if (axis === 'y') dronePos.y += offset;
        else if (axis === 'z') dronePos.z += offset;

        const dist = player.position.distanceTo(dronePos);
        if (dist < 1.4 + chickenRadius) {
          if (canBePushed) {
            player.lastPushTime = now;
            const pushDir = player.position.clone().sub(dronePos).normalize();
            pushDir.y = 1.0;
            const pushImpulse = pushDir.multiplyScalar(18);
            player.velocity.copy(pushImpulse);
            player.isGrounded = false;
            callbacks.onHazardPush?.(haz, pushImpulse);
          }
        }
      }
    }
  }

  // 8. Collectible Item Checks
  for (const item of level.collectibles) {
    if (!item.collected) {
      const itemPos = new THREE.Vector3(...item.position);
      const dist = player.position.clone().add(new THREE.Vector3(0, 0.5, 0)).distanceTo(itemPos);
      if (dist < 1.2) {
        item.collected = true;
        callbacks.onCollectCorn(item);
      }
    }
  }

  // 9. Checkpoint Checks
  for (const cp of level.checkpoints) {
    if (!cp.reached) {
      const cpPos = new THREE.Vector3(...cp.position);
      const dist = player.position.distanceTo(cpPos);
      if (dist < 2.5) {
        cp.reached = true;
        callbacks.onReachCheckpoint(cp);
      }
    }
  }

  // 10. Void Fall Death Check (Fell below level)
  if (player.position.y < -15) {
    return { isDead: true, isCompleted: false };
  }

  return { isDead: false, isCompleted: false };
}
