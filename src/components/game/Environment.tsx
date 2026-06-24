import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../store/gameStore';

export function Ground() {
  const groundRef = useRef<THREE.Mesh>(null);

  const groundMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#78716c',
      roughness: 0.9,
      metalness: 0.1,
    });
  }, []);

  useFrame((_, delta) => {
    if (!groundRef.current) return;
    const { gameState, speed } = useGameStore.getState();

    if (gameState === 'playing') {
      // Create illusion of movement by shifting texture
      groundRef.current.position.z += speed * 60 * delta;
      if (groundRef.current.position.z >= 40) {
        groundRef.current.position.z = 0;
      }
    }
  });

  return (
    <mesh ref={groundRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[20, 200]} />
      {groundMaterial}
    </mesh>
  );
}

export function Road() {
  const roadRef = useRef<THREE.Group>(null);

  const roadSegments = useMemo(() => {
    const segments = [];
    for (let i = 0; i < 5; i++) {
      segments.push(i * 40);
    }
    return segments;
  }, []);

  return (
    <group ref={roadRef}>
      {roadSegments.map((z, i) => (
        <group key={i}>
          {/* Main road */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -z + 60]}>
            <planeGeometry args={[10, 40]} />
            <meshStandardMaterial color="#374151" roughness={0.8} />
          </mesh>

          {/* Road lines */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -z + 60]}>
            <planeGeometry args={[0.2, 2]} />
            <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.2} />
          </mesh>

          {/* Left lane dividers */}
          {[-2.5, 2.5].map((x, j) => (
            <mesh
              key={j}
              rotation={[-Math.PI / 2, 0, 0]}
              position={[x, 0.02, -z + 60]}
            >
              <planeGeometry args={[0.3, 0.05]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

export function LaneMarkers() {
  const markersRef = useRef<THREE.Group>(null);

  const lanes = [-3, 0, 3];

  return (
    <group ref={markersRef}>
      {lanes.map((x, i) => (
        <group key={i}>
          {Array.from({ length: 20 }).map((_, j) => (
            <mesh
              key={j}
              rotation={[-Math.PI / 2, 0, 0]}
              position={[x, 0.025, -j * 8 + 80]}
            >
              <planeGeometry args={[0.1, 1]} />
              <meshStandardMaterial color="#9ca3af" transparent opacity={0.5} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

export function DistantExplosions() {
  const explosionsRef = useRef<THREE.Group>(null);
  const flashTime = useRef(0);

  useFrame((_, delta) => {
    flashTime.current += delta;

    if (!explosionsRef.current) return;

    explosionsRef.current.children.forEach((child, i) => {
      if (child instanceof THREE.Mesh) {
        const material = child.material as THREE.MeshStandardMaterial;
        const offset = i * 0.7;
        const flash = Math.sin(flashTime.current * 2 + offset) > 0.7;
        material.emissiveIntensity = flash ? 3 : Math.random() * 0.5;
      }
    });
  });

  return (
    <group ref={explosionsRef}>
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh
          key={i}
          position={[
            -50 + Math.random() * 100,
            5 + Math.random() * 20,
            -100 - Math.random() * 50,
          ]}
        >
          <sphereGeometry args={[2 + Math.random() * 3, 8, 8]} />
          <meshStandardMaterial
            color="#f97316"
            emissive="#f97316"
            emissiveIntensity={0.5}
            transparent
            opacity={0.6}
          />
        </mesh>
      ))}
    </group>
  );
}

export function Buildings() {
  const ruins = useMemo(() => {
    const buildings = [];
    const positions = [-45, -30, -15, 15, 30, 45];

    positions.forEach((x, i) => {
      const height = 3 + Math.random() * 10;
      const width = 4 + Math.random() * 4;
      const depth = 4 + Math.random() * 4;

      buildings.push({
        position: [x, height / 2, -80 - i * 10] as [number, number, number],
        scale: [width, height, depth] as [number, number, number],
        rotation: [0, Math.random() * 0.3, 0],
      });
    });

    return buildings;
  }, []);

  return (
    <group>
      {ruins.map((building, i) => (
        <mesh
          key={i}
          position={building.position}
          scale={building.scale}
          rotation={building.rotation}
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#57534e" roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
}

export function Bunkers() {
  return (
    <group>
      {[-35, 35].map((x, i) => (
        <group key={i} position={[x, 0, -60]}>
          {/* Bunker structure */}
          <mesh position={[0, 1, 0]}>
            <boxGeometry args={[8, 2, 6]} />
            <meshStandardMaterial color="#44403c" roughness={0.95} />
          </mesh>
          {/* Roof */}
          <mesh position={[0, 2.2, 0]} rotation={[Math.PI / 6, 0, 0]}>
            <boxGeometry args={[8.5, 0.5, 4]} />
            <meshStandardMaterial color="#292524" roughness={0.9} />
          </mesh>
          {/* Entrance */}
          <mesh position={[0, 0.7, 3]}>
            <boxGeometry args={[2, 1.4, 0.5]} />
            <meshStandardMaterial color="#1c1917" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function SmokeEffects() {
  const smokeRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!smokeRef.current) return;

    smokeRef.current.children.forEach((smoke, i) => {
      if (smoke.position.y < 15) {
        smoke.position.y += delta * 0.5;
        smoke.scale.x += delta * 0.1;
        smoke.scale.z += delta * 0.1;
      } else {
        smoke.position.y = 0;
        smoke.scale.set(1, 1, 1);
      }
    });
  });

  return (
    <group ref={smokeRef}>
      {[-40, -20, 0, 20, 40].map((x, i) => (
        <mesh key={i} position={[x, 0, -70]} scale={[2, 4, 2]}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshStandardMaterial
            color="#1f2937"
            transparent
            opacity={0.3}
            roughness={1}
          />
        </mesh>
      ))}
    </group>
  );
}

export function Environment() {
  return (
    <>
      <Ground />
      <Road />
      <LaneMarkers />
      <Buildings />
      <Bunkers />
      <DistantExplosions />
      <SmokeEffects />
    </>
  );
}
