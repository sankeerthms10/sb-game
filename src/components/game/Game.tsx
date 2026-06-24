import { useRef, useEffect, useCallback, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Stars, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useGameStore, LANE_POSITIONS } from '../../store/gameStore';
import { audioManager } from '../../utils/AudioManager';
import { Player } from './characters/Player';
import { Girl } from './characters/Girl';
import { Environment } from './Environment';
import { Obstacle, ObstacleType, ObstacleHeight, ObstacleData } from './ObstacleManager';
import { Collectible, CollectibleData } from './CollectibleManager';
import { GameUI, PowerUpIndicator, PauseButton } from './GameUI';
import { StartScreen } from '../screens/StartScreen';
import { PauseScreen } from '../screens/PauseScreen';
import { GameOverScreen } from '../screens/GameOverScreen';

function obstacleType(): ObstacleType {
  const types: ObstacleType[] = [
    'tank',
    'sandbags',
    'truck',
    'tree',
    'barbed_wire',
    'crater',
    'concrete',
    'wreckage',
  ];
  return types[Math.floor(Math.random() * types.length)];
}

function RandomObstacles() {
  const [obstacles, setObstacles] = useState<ObstacleData[]>([]);
  const [collectibles, setCollectibles] = useState<CollectibleData[]>([]);
  const lastSpawnZ = useRef(-50);
  const obstacleId = useRef(0);
  const collectibleId = useRef(0);

  const spawnObstacle = useCallback(() => {
    const lanes: (-1 | 0 | 1)[] = [-1, 0, 1];
    const numObstacles = 1 + Math.floor(Math.random() * 2);
    const selectedLanes = lanes.sort(() => Math.random() - 0.5).slice(0, numObstacles);

    selectedLanes.forEach((lane) => {
      const newObstacle: ObstacleData = {
        id: obstacleId.current++,
        type: obstacleType(),
        lane,
        position: new THREE.Vector3(LANE_POSITIONS[lane], 0, lastSpawnZ.current),
        height: 'middle' as ObstacleHeight,
      };
      setObstacles((prev) => [...prev, newObstacle]);
    });

    // Spawn collectibles
    const spawnCollectible = Math.random() > 0.3;
    if (spawnCollectible) {
      const collectibleLane = lanes[Math.floor(Math.random() * lanes.length)];
      const types = ['coin', 'coin', 'coin', 'message', 'phone', 'speed', 'shield', 'magnet', 'double'] as const;
      const type = types[Math.floor(Math.random() * types.length)];

      const newCollectible: CollectibleData = {
        id: collectibleId.current++,
        type,
        lane: collectibleLane,
        position: new THREE.Vector3(LANE_POSITIONS[collectibleLane], 1.5, lastSpawnZ.current - 2),
        collected: false,
      };
      setCollectibles((prev) => [...prev, newCollectible]);
    }

    lastSpawnZ.current -= 20 + Math.random() * 15;
  }, []);

  // Spawn initial obstacles
  useEffect(() => {
    if (obstacles.length === 0) {
      for (let i = 0; i < 8; i++) {
        lastSpawnZ.current = -50 - i * 25;
        spawnObstacle();
      }
    }
  }, []);

  // Spawn new obstacles as player progresses
  useEffect(() => {
    const interval = setInterval(() => {
      const { gameState } = useGameStore.getState();
      if (gameState === 'playing') {
        spawnObstacle();
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [spawnObstacle]);

  const removeObstacle = useCallback((id: number) => {
    setObstacles((prev) => prev.filter((o) => o.id !== id));
  }, []);

  const removeCollectible = useCallback((id: number) => {
    setCollectibles((prev) => prev.filter((c) => c.id !== id));
  }, []);

  return (
    <>
      {obstacles.map((obstacle) => (
        <Obstacle key={obstacle.id} data={obstacle} onRemove={removeObstacle} />
      ))}
      {collectibles.map((collectible) => (
        <Collectible key={collectible.id} collectible={collectible} onRemove={removeCollectible} />
      ))}
    </>
  );
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[10, 20, 10]}
        intensity={1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <pointLight position={[-10, 10, -10]} intensity={0.5} color="#ff6b35" />
      <pointLight position={[10, 5, -20]} intensity={0.3} color="#f97316" />
      <hemisphereLight args={['#87ceeb', '#553311', 0.3]} />
    </>
  );
}

function GameScene() {
  const { gameState, distance, updateDistance, increaseSpeed, updatePowerUps } = useGameStore();

  useEffect(() => {
    if (gameState === 'playing') {
      const interval = setInterval(() => {
        updateDistance(distance + 10);
        increaseSpeed();
        updatePowerUps();
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [gameState, distance, updateDistance, increaseSpeed, updatePowerUps]);

  return (
    <>
      <Lights />
      <Stars radius={100} depth={50} count={1000} factor={4} saturation={0} fade speed={1} />
      <Environment />
      <Player />
      <Girl />
      <RandomObstacles />

      <fog attach="fog" args={['#1a1a2e', 30, 150]} />
    </>
  );
}

function useKeyboardControls() {
  const { gameState } = useGameStore();

  useEffect(() => {
    if (gameState !== 'playing') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const { currentLane, moveToLane, setJumping, setSliding, isJumping, isSliding } =
        useGameStore.getState();

      switch (e.key) {
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentLane > -1) {
            moveToLane((currentLane - 1) as -1 | 0 | 1);
          }
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentLane < 1) {
            moveToLane((currentLane + 1) as -1 | 0 | 1);
          }
          break;
        case 'ArrowUp':
        case 'w':
        case 'W':
        case ' ':
          if (!isJumping && !isSliding) {
            setJumping(true);
            audioManager.playJumpSound();
            audioManager.playBoyShout();
          }
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (!isJumping && !isSliding) {
            setSliding(true);
            audioManager.playSlideSound();
            setTimeout(() => setSliding(false), 800);
          }
          break;
        case 'Escape':
          useGameStore.getState().pauseGame();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState]);
}

function useTouchControls() {
  const { gameState } = useGameStore();
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (gameState !== 'playing') return;

    const handleTouchStart = (e: TouchEvent) => {
      touchStart.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!touchStart.current) return;

      const deltaX = e.changedTouches[0].clientX - touchStart.current.x;
      const deltaY = e.changedTouches[0].clientY - touchStart.current.y;
      const threshold = 50;

      const { currentLane, moveToLane, setJumping, setSliding, isJumping, isSliding } =
        useGameStore.getState();

      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        // Horizontal swipe
        if (deltaX > threshold && currentLane < 1) {
          moveToLane((currentLane + 1) as -1 | 0 | 1);
        } else if (deltaX < -threshold && currentLane > -1) {
          moveToLane((currentLane - 1) as -1 | 0 | 1);
        }
      } else {
        // Vertical swipe
        if (deltaY < -threshold && !isJumping && !isSliding) {
          setJumping(true);
          audioManager.playJumpSound();
        } else if (deltaY > threshold && !isJumping && !isSliding) {
          setSliding(true);
          audioManager.playSlideSound();
          setTimeout(() => setSliding(false), 800);
        }
      }

      touchStart.current = null;
    };

    window.addEventListener('touchstart', handleTouchStart);
    window.addEventListener('touchend', handleTouchEnd);

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [gameState]);
}

export default function Game() {
  const { gameState, pauseGame, resumeGame } = useGameStore();
  const [muted, setMuted] = useState(false);

  // Initialize audio once
  useEffect(() => {
    audioManager.initialize();
    return () => audioManager.cleanup();
  }, []);

  useKeyboardControls();
  useTouchControls();

  // Start background sounds when playing
  useEffect(() => {
    if (gameState === 'playing') {
      audioManager.startBGM();
      audioManager.startGirlShoutLoop();
    } else {
      audioManager.stopBGM();
      audioManager.stopGirlShoutLoop();
    }
  }, [gameState]);

  const toggleMute = () => {
    const newMuted = audioManager.toggleMute();
    setMuted(newMuted);
  };

  return (
    <div className="w-full h-screen bg-gray-900">
      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [0, 5, 8], fov: 75, near: 0.1, far: 1000 }}
        shadows
        gl={{ antialias: true, alpha: false }}
        style={{ position: 'absolute', top: 0, left: 0 }}
      >
        <color attach="background" args={['#0a0a1a']} />
        <GameScene />
        {gameState !== 'playing' && <OrbitControls enabled={false} />}
      </Canvas>

      {/* UI Overlays */}
      {gameState === 'menu' && <StartScreen muted={muted} onToggleMute={toggleMute} />}
      {gameState === 'playing' && (
        <>
          <GameUI />
          <PowerUpIndicator />
          <PauseButton />
        </>
      )}
      {gameState === 'paused' && <PauseScreen />}
      {gameState === 'gameover' && <GameOverScreen />}

      {/* Mobile touch indicators when playing */}
      {gameState === 'playing' && (
        <div className="fixed bottom-8 left-0 right-0 flex justify-center gap-4 pointer-events-none z-40">
          <div className="md:hidden flex flex-col items-center gap-2 text-gray-500 text-xs">
            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-full border border-gray-600 flex items-center justify-center">
                <span>&larr;</span>
              </div>
              <div className="w-12 h-12 rounded-full border border-gray-600 flex items-center justify-center">
                <span>&rarr;</span>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-full border border-gray-600 flex items-center justify-center">
                <span>&uarr;</span>
              </div>
              <div className="w-12 h-12 rounded-full border border-gray-600 flex items-center justify-center">
                <span>&darr;</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
