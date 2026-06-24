import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore, LANE_POSITIONS } from '../../../store/gameStore';
import { audioManager } from '../../../utils/AudioManager';

interface PlayerProps {
  onCollision?: () => void;
}

export function Player({ onCollision }: PlayerProps) {
  const meshRef = useRef<THREE.Group>(null);
  const targetLaneX = useRef(0);
  const velocityY = useRef(0);
  const animTime = useRef(0);

  const {
    currentLane,
    isJumping,
    isSliding,
    gameState,
  } = useGameStore();

  // Create player geometry - a stylized running boy
  const geometry = useMemo(() => {
    const group = new THREE.Group();

    // Body (capsule-like)
    const bodyGeo = new THREE.CapsuleGeometry(0.3, 0.8, 8, 16);
    const bodyMat = new THREE.MeshStandardMaterial({ color: '#2563eb' });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 1.3;
    group.add(body);

    // Head
    const headGeo = new THREE.SphereGeometry(0.25, 16, 16);
    const headMat = new THREE.MeshStandardMaterial({ color: '#fcd34d' });
    const head = new THREE.Mesh(headGeo, headMat);
    head.position.y = 2;
    group.add(head);

    // Hair
    const hairGeo = new THREE.SphereGeometry(0.28, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const hairMat = new THREE.MeshStandardMaterial({ color: '#1f2937' });
    const hair = new THREE.Mesh(hairGeo, hairMat);
    hair.position.y = 2.05;
    group.add(hair);

    // Arms
    const armGeo = new THREE.CapsuleGeometry(0.08, 0.5, 4, 8);
    const armMat = new THREE.MeshStandardMaterial({ color: '#fcd34d' });

    const leftArm = new THREE.Mesh(armGeo, armMat);
    leftArm.position.set(-0.4, 1.4, 0);
    leftArm.rotation.z = Math.PI / 4;
    leftArm.name = 'leftArm';
    group.add(leftArm);

    const rightArm = new THREE.Mesh(armGeo, armMat);
    rightArm.position.set(0.4, 1.4, 0);
    rightArm.rotation.z = -Math.PI / 4;
    rightArm.name = 'rightArm';
    group.add(rightArm);

    // Legs
    const legGeo = new THREE.CapsuleGeometry(0.1, 0.6, 4, 8);
    const legMat = new THREE.MeshStandardMaterial({ color: '#1e40af' });

    const leftLeg = new THREE.Mesh(legGeo, legMat);
    leftLeg.position.set(-0.15, 0.4, 0);
    leftLeg.name = 'leftLeg';
    group.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeo, legMat);
    rightLeg.position.set(0.15, 0.4, 0);
    rightLeg.name = 'rightLeg';
    group.add(rightLeg);

    // Shoes
    const shoeGeo = new THREE.BoxGeometry(0.15, 0.1, 0.3);
    const shoeMat = new THREE.MeshStandardMaterial({ color: '#ffffff' });

    const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
    leftShoe.position.set(-0.15, 0.05, 0.05);
    group.add(leftShoe);

    const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
    rightShoe.position.set(0.15, 0.05, 0.05);
    group.add(rightShoe);

    return group;
  }, []);

  useFrame((_, delta) => {
    if (!meshRef.current || gameState !== 'playing') return;

    animTime.current += delta * 8;

    // Move to target lane
    targetLaneX.current = LANE_POSITIONS[currentLane];
    const moveSpeed = 10 * delta;
    const diff = targetLaneX.current - meshRef.current.position.x;

    if (Math.abs(diff) > 0.01) {
      meshRef.current.position.x += Math.sign(diff) * Math.min(Math.abs(diff), moveSpeed);
    } else {
      meshRef.current.position.x = targetLaneX.current;
    }

    // Handle jumping
    if (isJumping) {
      velocityY.current += delta * 15;
      meshRef.current.position.y = 1 + Math.sin(velocityY.current) * 2;

      if (velocityY.current >= Math.PI) {
        meshRef.current.position.y = 1;
        velocityY.current = 0;
        useGameStore.getState().setJumping(false);
      }
    }

    // Handle sliding
    if (isSliding) {
      meshRef.current.scale.y = 0.5;
      meshRef.current.position.y = 0.5;
    } else if (!isJumping) {
      meshRef.current.scale.y = 1;
      meshRef.current.position.y = 1;
    }

    // Running animation
    const leftLeg = meshRef.current.getObjectByName('leftLeg') as THREE.Mesh;
    const rightLeg = meshRef.current.getObjectByName('rightLeg') as THREE.Mesh;
    const leftArm = meshRef.current.getObjectByName('leftArm') as THREE.Mesh;
    const rightArm = meshRef.current.getObjectByName('rightArm') as THREE.Mesh;

    if (leftLeg && rightLeg) {
      const swing = Math.sin(animTime.current) * 0.5;
      leftLeg.rotation.x = swing;
      rightLeg.rotation.x = -swing;
    }

    if (leftArm && rightArm) {
      const armSwing = Math.sin(animTime.current) * 0.3;
      leftArm.rotation.x = -armSwing;
      rightArm.rotation.x = armSwing;
    }

    // Panic expression - shake slightly
    meshRef.current.rotation.z = Math.sin(animTime.current * 2) * 0.02;
  });

  return (
    <group ref={meshRef} position={[0, 1, 0]}>
      <primitive object={geometry.clone()} />
    </group>
  );
}
