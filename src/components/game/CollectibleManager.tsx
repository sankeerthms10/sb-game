import { useRef, useState, useCallback, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore, LANE_POSITIONS } from '../../store/gameStore';
import { ObstacleData, OBSTACLE_CONFIG } from './ObstacleManager';
import { audioManager } from '../../utils/AudioManager';

interface CollectibleProps {
  collectible: CollectibleData;
  onRemove: (id: number) => void;
}

export type CollectibleType = 'coin' | 'message' | 'phone' | 'multiplier';

export type PowerUpType = 'speed' | 'shield' | 'magnet' | 'double';

interface CollectibleData {
  id: number;
  type: CollectibleType | PowerUpType;
  lane: -1 | 0 | 1;
  position: THREE.Vector3;
  collected: boolean;
}

export function createCollectibleMesh(type: CollectibleType): THREE.Group {
  const group = new THREE.Group();

  switch (type) {
    case 'coin': {
      const coinGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.08, 16);
      const coinMat = new THREE.MeshStandardMaterial({
        color: '#fbbf24',
        metalness: 0.8,
        roughness: 0.2,
        emissive: '#fbbf24',
        emissiveIntensity: 0.2,
      });
      const coin = new THREE.Mesh(coinGeo, coinMat);
      coin.rotation.x = Math.PI / 2;
      group.add(coin);

      // Add sparkle effect
      const sparkGeo = new THREE.OctahedronGeometry(0.1, 0);
      const sparkMat = new THREE.MeshStandardMaterial({
        color: '#fef3c7',
        emissive: '#fef3c7',
        emissiveIntensity: 0.5,
      });
      const spark = new THREE.Mesh(sparkGeo, sparkMat);
      spark.name = 'sparkle';
      spark.position.y = 0.3;
      group.add(spark);
      break;
    }

    case 'message': {
      // Voice message icon (speech bubble)
      const bubbleGeo = new THREE.SphereGeometry(0.3, 16, 16);
      const bubbleMat = new THREE.MeshStandardMaterial({
        color: '#3b82f6',
        emissive: '#3b82f6',
        emissiveIntensity: 0.3,
      });
      const bubble = new THREE.Mesh(bubbleGeo, bubbleMat);
      bubble.scale.set(1.2, 1, 0.5);
      group.add(bubble);

      // Tail
      const tailGeo = new THREE.ConeGeometry(0.15, 0.2, 8);
      const tail = new THREE.Mesh(tailGeo, bubbleMat);
      tail.position.set(-0.15, -0.35, 0);
      tail.rotation.z = -Math.PI / 4;
      group.add(tail);

      // Sound waves
      const waveGeo = new THREE.RingGeometry(0.2, 0.25, 16);
      const waveMat = new THREE.MeshStandardMaterial({
        color: '#60a5fa',
        transparent: true,
        opacity: 0.6,
      });
      for (let i = 0; i < 3; i++) {
        const wave = new THREE.Mesh(waveGeo, waveMat);
        wave.position.set(0.15 + i * 0.08, 0, -0.05);
        wave.rotation.y = Math.PI / 4;
        wave.scale.setScalar(0.5 + i * 0.2);
        wave.name = `wave${i}`;
        group.add(wave);
      }
      break;
    }

    case 'phone': {
      const phoneGeo = new THREE.BoxGeometry(0.35, 0.6, 0.05);
      const phoneMat = new THREE.MeshStandardMaterial({
        color: '#1f2937',
        metalness: 0.6,
        roughness: 0.3,
      });
      const phone = new THREE.Mesh(phoneGeo, phoneMat);
      group.add(phone);

      // Screen
      const screenGeo = new THREE.BoxGeometry(0.28, 0.5, 0.001);
      const screenMat = new THREE.MeshStandardMaterial({
        color: '#3b82f6',
        emissive: '#3b82f6',
        emissiveIntensity: 0.5,
      });
      const screen = new THREE.Mesh(screenGeo, screenMat);
      screen.position.z = 0.026;
      group.add(screen);

      phone.name = 'phone';
      break;
    }

    case 'multiplier': {
      const starGeo = new THREE.OctahedronGeometry(0.3, 0);
      const starMat = new THREE.MeshStandardMaterial({
        color: '#a855f7',
        emissive: '#a855f7',
        emissiveIntensity: 0.5,
      });
      const star = new THREE.Mesh(starGeo, starMat);
      star.name = 'star';
      group.add(star);
      break;
    }

    default:
      break;
  }

  return group;
}

export function createPowerUpMesh(type: PowerUpType): THREE.Group {
  const group = new THREE.Group();

  const baseGeo = new THREE.CylinderGeometry(0.3, 0.35, 0.5, 8);
  const colors: Record<PowerUpType, string> = {
    speed: '#10b981',
    shield: '#3b82f6',
    magnet: '#ec4899',
    double: '#f59e0b',
  };

  const baseMat = new THREE.MeshStandardMaterial({
    color: colors[type],
    emissive: colors[type],
    emissiveIntensity: 0.3,
  });
  const base = new THREE.Mesh(baseGeo, baseMat);
  group.add(base);

  // Icon
  const iconGeo = new THREE.SphereGeometry(0.15, 16, 16);
  const iconMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: '#ffffff',
    emissiveIntensity: 0.5,
  });
  const icon = new THREE.Mesh(iconGeo, iconMat);
  icon.position.y = 0.5;
  group.add(icon);

  group.userData.type = type;
  return group;
}

export function Collectible({ collectible, onRemove }: CollectibleProps) {
  const meshRef = useRef<THREE.Group>(null);
  const collected = useRef(false);
  const animTime = useRef(0);

  useFrame((_, delta) => {
    if (!meshRef.current) return;

    animTime.current += delta;

    const { gameState, speed, currentLane, hasMagnet, addScore, addCoins, activatePowerUp } =
      useGameStore.getState();

    if (gameState !== 'playing') return;

    // Move collectible
    meshRef.current.position.z += speed * 60 * delta;

    // Rotate and bob
    meshRef.current.rotation.y += delta * 3;
    meshRef.current.position.y = collectible.position.y + Math.sin(animTime.current * 2) * 0.1;

    // Magnet effect
    const playerLaneX = LANE_POSITIONS[currentLane];

    if (hasMagnet && meshRef.current.position.z < 5 && meshRef.current.position.z > -3) {
      const targetX = playerLaneX;
      const targetY = 1.5;
      meshRef.current.position.x += (targetX - meshRef.current.position.x) * delta * 5;
      meshRef.current.position.y += (targetY - meshRef.current.position.y) * delta * 3;
    }

    // Check collection
    if (
      !collected.current &&
      Math.abs(meshRef.current.position.x - playerLaneX) < 1 &&
      Math.abs(meshRef.current.position.z) < 1
    ) {
      collected.current = true;

      // Handle collection
      switch (collectible.type) {
        case 'coin':
          audioManager.playCoinSound();
          addCoins(1);
          addScore(10);
          break;
        case 'message':
          audioManager.playCoinSound();
          addScore(50);
          break;
        case 'phone':
          audioManager.playCoinSound();
          addScore(100);
          break;
        case 'multiplier':
          audioManager.playPowerupSound();
          addScore(200);
          break;
        default:
          if (['speed', 'shield', 'magnet', 'double'].includes(collectible.type)) {
            audioManager.playPowerupSound();
            activatePowerUp(collectible.type as PowerUpType, 8000);
          }
      }

      // Shrink and remove
      const targetScale = { x: 0, y: 0, z: 0 };
      const shrink = () => {
        if (!meshRef.current) return;
        meshRef.current.scale.x += (targetScale.x - meshRef.current.scale.x) * 0.2;
        meshRef.current.scale.y += (targetScale.y - meshRef.current.scale.y) * 0.2;
        meshRef.current.scale.z += (targetScale.z - meshRef.current.scale.z) * 0.2;
        if (meshRef.current.scale.x > 0.01) {
          requestAnimationFrame(shrink);
        } else {
          onRemove(collectible.id);
        }
      };
      shrink();
    }

    // Remove if passed
    if (meshRef.current.position.z > 8) {
      onRemove(collectible.id);
    }
  });

  // Create appropriate mesh
  let geometry: THREE.Group;
  if (['speed', 'shield', 'magnet', 'double'].includes(collectible.type)) {
    geometry = createPowerUpMesh(collectible.type as PowerUpType);
  } else {
    geometry = createCollectibleMesh(collectible.type as CollectibleType);
  }

  return (
    <group ref={meshRef} position={[LANE_POSITIONS[collectible.lane], collectible.position.y, collectible.position.z]}>
      <primitive object={geometry} />
    </group>
  );
}

export type { CollectibleData };
