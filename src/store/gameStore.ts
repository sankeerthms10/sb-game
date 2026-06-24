import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type GameState = 'menu' | 'playing' | 'paused' | 'gameover';
export type PowerUpType = 'speed' | 'shield' | 'magnet' | 'double';

interface HighScore {
  id?: number;
  name: string;
  score: number;
  distance: number;
  created_at?: string;
}

interface GameStore {
  // Game state
  gameState: GameState;
  score: number;
  distance: number;
  highScore: number;
  coins: number;
  speed: number;
  baseSpeed: number;

  // Player state
  currentLane: -1 | 0 | 1;
  isJumping: boolean;
  isSliding: boolean;
  playerPosition: { x: number; y: number; z: number };

  // Girl (chaser) state
  girlDistance: number;
  girlSpeed: number;

  // Power-ups
  activePowerUps: { type: PowerUpType; endTime: number }[];
  hasShield: boolean;
  hasMagnet: boolean;
  hasDoubleScore: boolean;
  hasSpeedBoost: boolean;

  // Local high scores (persisted)
  localHighScores: { name: string; score: number; distance: number }[];

  // Actions
  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  endGame: () => void;
  resetGame: () => void;

  moveToLane: (lane: -1 | 0 | 1) => void;
  setJumping: (jumping: boolean) => void;
  setSliding: (sliding: boolean) => void;
  updatePlayerPosition: (pos: { x: number; y: number; z: number }) => void;

  addScore: (points: number) => void;
  addCoins: (count: number) => void;
  updateDistance: (distance: number) => void;
  increaseSpeed: () => void;

  activatePowerUp: (type: PowerUpType, duration: number) => void;
  deactivatePowerUp: (type: PowerUpType) => void;
  updatePowerUps: () => void;

  updateGirlDistance: (distance: number) => void;
  girlCatchUp: (amount: number) => void;

  saveHighScore: (name: string, score: number, distance: number) => void;
  loadHighScores: () => void;
}

export const LANE_POSITIONS = {
  '-1': -3,
  '0': 0,
  '1': 3,
} as const;

export const INITIAL_GAME_STATE = {
  gameState: 'menu' as GameState,
  score: 0,
  distance: 0,
  highScore: 0,
  coins: 0,
  speed: 0.4,
  baseSpeed: 0.4,
  currentLane: 0 as -1 | 0 | 1,
  isJumping: false,
  isSliding: false,
  playerPosition: { x: 0, y: 1, z: 0 },
  girlDistance: -15,
  girlSpeed: 0.38,
  activePowerUps: [],
  hasShield: false,
  hasMagnet: false,
  hasDoubleScore: false,
  hasSpeedBoost: false,
  localHighScores: [],
};

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      ...INITIAL_GAME_STATE,

      startGame: () => {
        const highScore = get().highScore;
        set({
          ...INITIAL_GAME_STATE,
          gameState: 'playing',
          highScore,
        });
      },

      pauseGame: () => set({ gameState: 'paused' }),
      resumeGame: () => set({ gameState: 'playing' }),

      endGame: () => {
        const { score, highScore, distance } = get();
        const newHighScore = Math.max(score, highScore);
        set({
          gameState: 'gameover',
          highScore: newHighScore,
        });
      },

      resetGame: () => {
        const highScore = get().highScore;
        set({
          ...INITIAL_GAME_STATE,
          gameState: 'menu',
          highScore,
        });
      },

      moveToLane: (lane) => set({ currentLane: lane }),

      setJumping: (jumping) => set({ isJumping: jumping }),
      setSliding: (sliding) => set({ isSliding: sliding }),

      updatePlayerPosition: (pos) => set({ playerPosition: pos }),

      addScore: (points) => {
        const { hasDoubleScore } = get();
        const multiplier = hasDoubleScore ? 2 : 1;
        set((state) => ({ score: state.score + points * multiplier }));
      },

      addCoins: (count) => set((state) => ({ coins: state.coins + count })),

      updateDistance: (dist) => set({ distance: dist }),

      increaseSpeed: () => set((state) => ({
        speed: state.speed + 0.005,
        girlSpeed: state.girlSpeed + 0.003,
      })),

      activatePowerUp: (type, duration) => {
        const endTime = Date.now() + duration;
        set((state) => ({
          activePowerUps: [...state.activePowerUps.filter(p => p.type !== type), { type, endTime }],
          hasShield: type === 'shield' ? true : state.hasShield,
          hasMagnet: type === 'magnet' ? true : state.hasMagnet,
          hasDoubleScore: type === 'double' ? true : state.hasDoubleScore,
          hasSpeedBoost: type === 'speed' ? true : state.hasSpeedBoost,
        }));
      },

      deactivatePowerUp: (type) => {
        set((state) => ({
          activePowerUps: state.activePowerUps.filter(p => p.type !== type),
          hasShield: type === 'shield' ? false : state.hasShield,
          hasMagnet: type === 'magnet' ? false : state.hasMagnet,
          hasDoubleScore: type === 'double' ? false : state.hasDoubleScore,
          hasSpeedBoost: type === 'speed' ? false : state.hasSpeedBoost,
        }));
      },

      updatePowerUps: () => {
        const now = Date.now();
        const { activePowerUps, deactivatePowerUp } = get();
        activePowerUps.forEach((p) => {
          if (now >= p.endTime) {
            deactivatePowerUp(p.type);
          }
        });
      },

      updateGirlDistance: (distance) => set({ girlDistance: distance }),

      girlCatchUp: (amount) => {
        set((state) => {
          const newDistance = state.girlDistance + amount;
          if (newDistance >= -2) {
            return { girlDistance: -2, gameState: 'gameover' };
          }
          return { girlDistance: newDistance };
        });
      },

      saveHighScore: (name, score, distance) => {
        set((state) => {
          const newScores = [...state.localHighScores, { name, score, distance }]
            .sort((a, b) => b.score - a.score)
            .slice(0, 10);
          return { localHighScores: newScores };
        });
      },

      loadHighScores: () => {
        // Scores are automatically loaded from persistence
      },
    }),
    {
      name: 'i-will-explain-highscores',
      partialize: (state) => ({
        highScore: state.highScore,
        localHighScores: state.localHighScores,
      }),
    }
  )
);
