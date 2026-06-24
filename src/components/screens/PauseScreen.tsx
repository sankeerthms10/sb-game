import { useGameStore } from '../../store/gameStore';

export function PauseScreen() {
  const { resumeGame, resetGame, score, distance } = useGameStore();

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center z-50">
      <div className="bg-gray-900 rounded-2xl p-8 border border-cyan-500/30 max-w-md w-full mx-4">
        <h2 className="text-4xl font-bold text-white text-center mb-8">PAUSED</h2>

        {/* Current stats */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-gray-800 rounded-lg p-4 text-center">
            <div className="text-cyan-400 text-sm mb-1">SCORE</div>
            <div className="text-white text-2xl font-bold">{score.toLocaleString()}</div>
          </div>
          <div className="bg-gray-800 rounded-lg p-4 text-center">
            <div className="text-green-400 text-sm mb-1">DISTANCE</div>
            <div className="text-white text-2xl font-bold">{Math.floor(distance)}m</div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-col gap-4">
          <button
            onClick={resumeGame}
            className="w-full py-4 bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg text-white font-bold text-xl hover:from-green-500 hover:to-emerald-500 transition-all"
          >
            RESUME
          </button>

          <button
            onClick={resetGame}
            className="w-full py-3 bg-gray-800 rounded-lg text-gray-300 font-medium hover:bg-gray-700 transition-colors"
          >
            QUIT TO MENU
          </button>
        </div>
      </div>
    </div>
  );
}
