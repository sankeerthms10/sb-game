import { useGameStore } from '../../store/gameStore';

export function GameUI() {
  const { score, distance, coins, gameState } = useGameStore();

  if (gameState !== 'playing') return null;

  return (
    <div className="fixed top-0 left-0 right-0 p-4 pointer-events-none z-50">
      <div className="flex justify-between items-start">
        {/* Score */}
        <div className="bg-black/50 backdrop-blur-sm rounded-lg p-4 border border-cyan-500/30">
          <div className="text-cyan-400 text-sm font-medium mb-1">SCORE</div>
          <div className="text-white text-3xl font-bold font-mono">{score.toLocaleString()}</div>
        </div>

        {/* Distance & Coins */}
        <div className="flex gap-4">
          <div className="bg-black/50 backdrop-blur-sm rounded-lg p-4 border border-green-500/30">
            <div className="text-green-400 text-sm font-medium mb-1">DISTANCE</div>
            <div className="text-white text-2xl font-bold font-mono">{Math.floor(distance)}m</div>
          </div>

          <div className="bg-black/50 backdrop-blur-sm rounded-lg p-4 border border-yellow-500/30">
            <div className="text-yellow-400 text-sm font-medium mb-1">COINS</div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-yellow-400 flex items-center justify-center">
                <span className="text-yellow-900 font-bold text-xs">$</span>
              </div>
              <span className="text-white text-2xl font-bold font-mono">{coins}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PowerUpIndicator() {
  const { activePowerUps } = useGameStore();

  if (activePowerUps.length === 0) return null;

  const getPowerUpColor = (type: string) => {
    switch (type) {
      case 'speed':
        return 'border-green-500 bg-green-500/20';
      case 'shield':
        return 'border-blue-500 bg-blue-500/20';
      case 'magnet':
        return 'border-pink-500 bg-pink-500/20';
      case 'double':
        return 'border-amber-500 bg-amber-500/20';
      default:
        return 'border-gray-500 bg-gray-500/20';
    }
  };

  const getPowerUpLabel = (type: string) => {
    switch (type) {
      case 'speed':
        return 'SPEED BOOST';
      case 'shield':
        return 'SHIELD';
      case 'magnet':
        return 'MAGNET';
      case 'double':
        return '2X SCORE';
      default:
        return type.toUpperCase();
    }
  };

  return (
    <div className="fixed top-24 left-4 flex flex-col gap-2 z-50">
      {activePowerUps.map((powerUp) => {
        const remaining = Math.max(0, Math.ceil((powerUp.endTime - Date.now()) / 1000));
        const progress = remaining / 8; // 8 second duration

        return (
          <div
            key={powerUp.type}
            className={`${getPowerUpColor(powerUp.type)} backdrop-blur-sm rounded-lg p-2 border-2 min-w-[100px]`}
          >
            <div className="text-white text-xs font-bold">{getPowerUpLabel(powerUp.type)}</div>
            <div className="h-1 bg-gray-700 rounded mt-1">
              <div
                className="h-full bg-white rounded transition-all"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function PauseButton() {
  const { gameState, pauseGame } = useGameStore();

  if (gameState !== 'playing') return null;

  return (
    <button
      onClick={pauseGame}
      className="fixed top-4 right-4 w-12 h-12 bg-black/50 backdrop-blur-sm rounded-lg border border-gray-500/50 flex items-center justify-center hover:bg-black/70 transition-colors z-50"
    >
      <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
        <rect x="6" y="4" width="4" height="16" rx="1" />
        <rect x="14" y="4" width="4" height="16" rx="1" />
      </svg>
    </button>
  );
}
