import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../../store/gameStore';
import { audioManager } from '../../../utils/AudioManager';

export function Girl() {
  const meshRef = useRef<THREE.Group>(null);
  const animTime = useRef(0);
  const shoutTime = useRef(0);

  const { gameState, girlDistance, speed } = useGameStore();

  // Create angry girl character
  const girlGeometry = (() => {
    const group = new THREE.Group();

    // Body (dress)
    const dressGeo = new THREE.ConeGeometry(0.4, 1, 8);
    const dressMat = new THREE.MeshStandardMaterial({ color: '#ec4899' });
    const dress = new THREE.Mesh(dressGeo, dressMat);
    dress.position.y = 1;
    dress.rotation.x = Math.PI;
    group.add(dress);

    // Torso
    const torsoGeo = new THREE.CapsuleGeometry(0.25, 0.4, 8, 16);
    const torsoMat = new THREE.MeshStandardMaterial({ color: '#ec4899' });
    const torso = new THREE.Mesh(torsoGeo, torsoMat);
    torso.position.y = 1.7;
    group.add(torso);

    // Head
    const headGeo = new THREE.SphereGeometry(0.25, 16, 16);
    const headMat = new THREE.MeshStandardMaterial({ color: '#fcd34d' });
    const head = new THREE.Mesh(headGeo, headMat);
    head.position.y = 2.2;
    group.add(head);

    // Hair (long flowing)
    const hairGeo = new THREE.SphereGeometry(0.35, 16, 8);
    const hairMat = new THREE.MeshStandardMaterial({ color: '#7c3aed' });
    const hair = new THREE.Mesh(hairGeo, hairMat);
    hair.position.y = 2.25;
    hair.scale.set(1, 1.2, 1);
    group.add(hair);

    // Long hair back
    const longHairGeo = new THREE.CapsuleGeometry(0.15, 0.8, 4, 8);
    const longHair = new THREE.Mesh(longHairGeo, hairMat);
    longHair.position.set(0, 1.8, -0.15);
    group.add(longHair);

    // Angry eyes
    const eyeGeo = new THREE.SphereGeometry(0.05, 8, 8);
    const eyeMat = new THREE.MeshStandardMaterial({ color: '#dc2626', emissive: '#dc2626', emissiveIntensity: 0.5 });

    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.08, 2.25, 0.2);
    group.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.08, 2.25, 0.2);
    group.add(rightEye);

    // Arms
    const armGeo = new THREE.CapsuleGeometry(0.07, 0.5, 4, 8);
    const armMat = new THREE.MeshStandardMaterial({ color: '#fcd34d' });

    const leftArm = new THREE.Mesh(armGeo, armMat);
    leftArm.position.set(-0.35, 1.7, 0.2);
    leftArm.rotation.x = -Math.PI / 3;
    leftArm.rotation.z = Math.PI / 4;
    leftArm.rotation.y = -Math.PI / 6;
    leftArm.name = 'leftArm';
    group.add(leftArm);

    const rightArm = new THREE.Mesh(armGeo, armMat);
    rightArm.position.set(0.35, 1.7, 0.2);
    rightArm.rotation.x = -Math.PI / 3;
    rightArm.rotation.z = -Math.PI / 4;
    rightArm.rotation.y = Math.PI / 6;
    rightArm.name = 'rightArm';
    group.add(rightArm);

    // Legs
    const legGeo = new THREE.CapsuleGeometry(0.08, 0.6, 4, 8);
    const legMat = new THREE.MeshStandardMaterial({ color: '#fcd34d' });

    const leftLeg = new THREE.Mesh(legGeo, legMat);
    leftLeg.position.set(-0.15, 0.35, 0);
    leftLeg.name = 'leftLeg';
    group.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeo, legMat);
    rightLeg.position.set(0.15, 0.35, 0);
    rightLeg.name = 'rightLeg';
    group.add(rightLeg);

    // Phone in hand
    const phoneGeo = new THREE.BoxGeometry(0.12, 0.2, 0.02);
    const phoneMat = new THREE.MeshStandardMaterial({ color: '#1f2937' });
    const phone = new THREE.Mesh(phoneGeo, phoneMat);
    phone.position.set(0.4, 2, 0.3);
    phone.name = 'phone';
    group.add(phone);

    return group;
  })();

  useFrame((_, delta) => {
    if (!meshRef.current || gameState !== 'playing') return;

    animTime.current += delta * 12;

    // Position the girl
    meshRef.current.position.z = girlDistance;
    const targetX = useGameStore.getState().currentLane * 0.8;
    meshRef.current.position.x += (targetX - meshRef.current.position.x) * delta * 2;
    meshRef.current.position.y = 1;

    // Aggressive running animation
    const leftLeg = meshRef.current.getObjectByName('leftLeg') as THREE.Mesh;
    const rightLeg = meshRef.current.getObjectByName('rightLeg') as THREE.Mesh;
    const leftArm = meshRef.current.getObjectByName('leftArm') as THREE.Mesh;
    const rightArm = meshRef.current.getObjectByName('rightArm') as THREE.Mesh;

    if (leftLeg && rightLeg) {
      const swing = Math.sin(animTime.current) * 0.7;
      leftLeg.rotation.x = swing;
      rightLeg.rotation.x = -swing;
    }

    if (leftArm && rightArm) {
      // Arms reaching forward
      leftArm.rotation.x = -Math.PI / 3 + Math.sin(animTime.current) * 0.3;
      rightArm.rotation.x = -Math.PI / 3 - Math.sin(animTime.current) * 0.3;
    }

    // Shake phone aggressively
    const phone = meshRef.current.getObjectByName('phone') as THREE.Mesh;
    if (phone) {
      phone.rotation.y = Math.sin(animTime.current * 2) * 0.3;
    }

    // Check for shouting
    shoutTime.current += delta;
    if (shoutTime.current > 5 + Math.random() * 3) {
      shoutTime.current = 0;
      audioManager.playGirlShout();
    }

    // Girl gets closer over time
    const { girlSpeed, updateGirlDistance } = useGameStore.getState();
    const newDistance = girlDistance + (speed - girlSpeed) * 0.1;
    updateGirlDistance(newDistance);

    // Check if girl caught the boy
    if (newDistance >= -3) {
      audioManager.playGameOverSound();
      useGameStore.getState().endGame();
    }
  });

  return (
    <group ref={meshRef} position={[0, 1, girlDistance]} scale={1.1}>
      <primitive object={girlGeometry.clone()} />
    </group>
  );
}
