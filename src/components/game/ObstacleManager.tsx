import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore, LANE_POSITIONS } from '../../store/gameStore';
import { audioManager } from '../../utils/AudioManager';

export type ObstacleType =
  | 'tank'
  | 'sandbags'
  | 'truck'
  | 'tree'
  | 'barbed_wire'
  | 'crater'
  | 'concrete'
  | 'wreckage';

export type ObstacleHeight = 'low' | 'middle' | 'all';

interface ObstacleData {
  id: number;
  type: ObstacleType;
  lane: -1 | 0 | 1;
  position: THREE.Vector3;
  height: ObstacleHeight;
}

const OBSTACLE_CONFIG: Record<ObstacleType, { width: number; height: number; depth: number; color: string; heightType: ObstacleHeight }> = {
  tank: { width: 4, height: 2.5, depth: 6, color: '#4a5568', heightType: 'all' },
  sandbags: { width: 3, height: 1.2, depth: 1.5, color: '#b45309', heightType: 'middle' },
  truck: { width: 3, height: 2.8, depth: 5, color: '#1f2937', heightType: 'all' },
  tree: { width: 1.5, height: 3, depth: 1.5, color: '#15803d', heightType: 'all' },
  barbed_wire: { width: 3, height: 0.8, depth: 0.3, color: '#71717a', heightType: 'low' },
  crater: { width: 4, height: 0.2, depth: 4, color: '#292524', heightType: 'low' },
  concrete: { width: 2.5, height: 2, depth: 2.5, color: '#78716c', heightType: 'middle' },
  wreckage: { width: 3, height: 1.8, depth: 4, color: '#dc2626', heightType: 'middle' },
};

export function createObstacleMesh(type: ObstacleType): THREE.Group {
  const config = OBSTACLE_CONFIG[type];
  const group = new THREE.Group();

  switch (type) {
    case 'tank': {
      // Tank body
      const bodyGeo = new THREE.BoxGeometry(config.width, 0.8, config.depth);
      const bodyMat = new THREE.MeshStandardMaterial({ color: config.color });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.position.y = 0.4;
      group.add(body);

      // Turret
      const turretGeo = new THREE.CylinderGeometry(0.8, 0.9, 0.8, 8);
      const turret = new THREE.Mesh(turretGeo, bodyMat);
      turret.position.set(0, 1.2, 1.5);
      group.add(turret);

      // Gun barrel
      const barrelGeo = new THREE.CylinderGeometry(0.1, 0.1, 2.5, 8);
      const barrel = new THREE.Mesh(barrelGeo, bodyMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, 1.3, 3);
      group.add(barrel);

      // Tracks
      const trackGeo = new THREE.BoxGeometry(0.5, 0.5, config.depth + 0.5);
      const trackMat = new THREE.MeshStandardMaterial({ color: '#1f2937' });
      const leftTrack = new THREE.Mesh(trackGeo, trackMat);
      leftTrack.position.set(-config.width / 2, 0.25, 0);
      group.add(leftTrack);

      const rightTrack = new THREE.Mesh(trackGeo, trackMat);
      rightTrack.position.set(config.width / 2, 0.25, 0);
      group.add(rightTrack);

      break;
    }

    case 'sandbags': {
      const bagGeo = new THREE.BoxGeometry(0.6, 0.25, 0.4);
      const bagMat = new THREE.MeshStandardMaterial({ color: config.color });

      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 5; col++) {
          const bag = new THREE.Mesh(bagGeo, bagMat);
          bag.position.set(-1.2 + col * 0.6, row * 0.25 + 0.125, (row % 2) * 0.2 - 0.1);
          bag.rotation.y = Math.random() * 0.2;
          group.add(bag);
        }
      }
      break;
    }

    case 'truck': {
      // Truck cab
      const cabGeo = new THREE.BoxGeometry(2.5, 2, 2);
      const cabMat = new THREE.MeshStandardMaterial({ color: config.color });
      const cab = new THREE.Mesh(cabGeo, cabMat);
      cab.position.set(0, 1.2, -1);
      group.add(cab);

      // Truck bed
      const bedGeo = new THREE.BoxGeometry(2.8, 1, 3);
      const bed = new THREE.Mesh(bedGeo, cabMat);
      bed.position.set(0, 0.8, 1.5);
      group.add(bed);

      // Wheels
      const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 16);
      const wheelMat = new THREE.MeshStandardMaterial({ color: '#1f2937' });

      const positions = [
        [-1.3, 0.4, -1.5], [1.3, 0.4, -1.5],
        [-1.3, 0.4, 1], [1.3, 0.4, 1],
        [-1.3, 0.4, 2.5], [1.3, 0.4, 2.5],
      ];

      positions.forEach(([x, y, z]) => {
        const wheel = new THREE.Mesh(wheelGeo, wheelMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(x, y, z);
        group.add(wheel);
      });

      break;
    }

    case 'tree': {
      // Trunk
      const trunkGeo = new THREE.CylinderGeometry(0.2, 0.3, 2, 8);
      const trunkMat = new THREE.MeshStandardMaterial({ color: '#78350f' });
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 1;
      group.add(trunk);

      // Foliage (fallen/falling)
      const foliageGeo = new THREE.ConeGeometry(1.2, 2, 8);
      const foliageMat = new THREE.MeshStandardMaterial({ color: config.color });
      const foliage = new THREE.Mesh(foliageGeo, foliageMat);
      foliage.position.set(0, 2.5, 0);
      foliage.rotation.z = 0.4;
      group.add(foliage);

      break;
    }

    case 'barbed_wire': {
      const postGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.8, 8);
      const postMat = new THREE.MeshStandardMaterial({ color: config.color });

      for (let i = 0; i < 6; i++) {
        const post = new THREE.Mesh(postGeo, postMat);
        post.position.set(-1.3 + i * 0.5, 0.4, Math.sin(i) * 0.2);
        group.add(post);
      }

      // Wire
      const wireMat = new THREE.MeshStandardMaterial({ color: '#a8a29e', metalness: 0.8, roughness: 0.3 });
      const wireGeo = new THREE.BoxGeometry(2.8, 0.02, 0.02);

      for (let i = 0; i < 3; i++) {
        const wire = new THREE.Mesh(wireGeo, wireMat);
        wire.position.set(0, 0.3 + i * 0.2, 0);
        group.add(wire);
      }

      break;
    }

    case 'crater': {
      const craterGeo = new THREE.CylinderGeometry(2, 1.5, 0.5, 16);
      const craterMat = new THREE.MeshStandardMaterial({ color: '#292524' });
      const crater = new THREE.Mesh(craterGeo, craterMat);
      crater.position.y = -0.25;
      group.add(crater);

      // Debris
      const debrisGeo = new THREE.BoxGeometry(0.3, 0.1, 0.3);
      const debrisMat = new THREE.MeshStandardMaterial({ color: '#44403c' });

      for (let i = 0; i < 8; i++) {
        const debris = new THREE.Mesh(debrisGeo, debrisMat);
        debris.position.set(
          Math.cos(i) * (1.5 + Math.random()),
          0.05,
          Math.sin(i) * (1.5 + Math.random())
        );
        debris.rotation.set(Math.random(), Math.random(), Math.random());
        group.add(debris);
      }

      break;
    }

    case 'concrete': {
      const blockGeo = new THREE.BoxGeometry(config.width, config.height, config.depth);
      const blockMat = new THREE.MeshStandardMaterial({ color: config.color, roughness: 0.9 });

      // Main block
      const block = new THREE.Mesh(blockGeo, blockMat);
      block.position.y = 1;
      group.add(block);

      // Cracks
      const crackGeo = new THREE.BoxGeometry(0.05, 0.05, 0.5);
      const crackMat = new THREE.MeshStandardMaterial({ color: '#1c1917' });

      for (let i = 0; i < 4; i++) {
        const crack = new THREE.Mesh(crackGeo, crackMat);
        crack.position.set(-0.8 + i * 0.4, 1.5, 0);
        crack.rotation.z = Math.random() * 0.5;
        group.add(crack);
      }

      break;
    }

    case 'wreckage': {
      const bodyGeo = new THREE.BoxGeometry(2, 1, 3);
      const bodyMat = new THREE.MeshStandardMaterial({ color: '#1f2937' });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.position.y = 0.5;
      body.rotation.y = 0.3;
      group.add(body);

      // Flames
      const flameMat = new THREE.MeshStandardMaterial({
        color: '#f97316',
        emissive: '#f97316',
        emissiveIntensity: 2,
      });
      const flameGeo = new THREE.ConeGeometry(0.3, 1, 8);

      for (let i = 0; i < 3; i++) {
        const flame = new THREE.Mesh(flameGeo, flameMat);
        flame.position.set(-0.5 + i * 0.5, 1.5, 0);
        flame.name = 'flame';
        group.add(flame);
      }

      break;
    }
  }

  return group;
}

interface ObstacleProps {
  data: ObstacleData;
  onRemove: (id: number) => void;
}

export function Obstacle({ data, onRemove }: ObstacleProps) {
  const meshRef = useRef<THREE.Group>(null);
  const flameTime = useRef(0);

  const geometry = useMemo(() => createObstacleMesh(data.type), [data.type]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;

    const { gameState, speed } = useGameStore.getState();

    if (gameState !== 'playing') return;

    // Move obstacle forward
    meshRef.current.position.z += speed * 60 * delta;

    // Animate flames
    flameTime.current += delta * 5;
    meshRef.current.children.forEach((child) => {
      if (child.name === 'flame') {
        child.scale.y = 0.8 + Math.sin(flameTime.current + child.position.x) * 0.3;
        child.scale.x = 1 + Math.sin(flameTime.current * 2 + child.position.z) * 0.2;
      }
    });

    // Check collision
    const config = OBSTACLE_CONFIG[data.type];
    const { playerPosition, hasShield, girlCatchUp } = useGameStore.getState();

    const playerLaneX = LANE_POSITIONS[useGameStore.getState().currentLane];

    if (
      Math.abs(meshRef.current.position.x - playerLaneX) < config.width / 2 + 0.5 &&
      Math.abs(meshRef.current.position.z) < config.depth / 2 + 0.3
    ) {
      const heightType = config.heightType;
      const { isJumping, isSliding } = useGameStore.getState();

      let collided = false;

      if (heightType === 'all') {
        collided = true;
      } else if (heightType === 'middle' && !isSliding && !isJumping) {
        collided = true;
      } else if (heightType === 'low' && !isJumping) {
        collided = true;
      }

      if (collided) {
        if (hasShield) {
          useGameStore.getState().deactivatePowerUp('shield');
          audioManager.playCrashSound();
        } else {
          audioManager.playCrashSound();
          girlCatchUp(5);
        }
      }
    }

    // Remove if passed
    if (meshRef.current.position.z > 10) {
      onRemove(data.id);
    }
  });

  return (
    <group ref={meshRef} position={[LANE_POSITIONS[data.lane], 0, data.position.z]}>
      <primitive object={geometry} />
    </group>
  );
}

export { OBSTACLE_CONFIG };
export type { ObstacleData };
