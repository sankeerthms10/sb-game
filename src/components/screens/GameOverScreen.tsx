import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';

export function GameOverScreen() {
  const { score, distance, highScore, resetGame, coins, localHighScores, saveHighScore } =
    useGameStore();
  const [name, setName] = useState('');
  const [saved, setSaved] = useState(false);
  const isNewHighScore = score >= highScore && score > 0;

  const handleSaveScore = () => {
    if (name.trim()) {
      saveHighScore(name.trim(), score, Math.floor(distance));
      setSaved(true);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/90 flex flex-col items-center justify-center z-50">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute w-full h-full bg-gradient-to-t from-red-900/30 to-transparent" />
      </div>

      <div className="relative z-10 text-center px-4 max-w-lg w-full">
        {/* Game Over Title */}
        <h2 className="text-5xl md:text-6xl font-black text-red-500 mb-4 animate-pulse">
          CAUGHT!
        </h2>

        {/* Girl's message */}
        <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 mb-8">
          <p className="text-red-300 text-lg italic">
            "ഗൗതമ് അവിടെ നിക്കൂ!" (Gautham, avde nikku!)
          </p>
          <p className="text-red-200 text-sm mt-2">
            "Gautham, stop there!"
          </p>
        </div>

        {/* Score display */}
        <div className="bg-gray-900/80 rounded-lg p-6 border border-gray-700 mb-6">
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div>
              <div className="text-cyan-400 text-sm mb-1">SCORE</div>
              <div className="text-white text-3xl font-bold">{score.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-green-400 text-sm mb-1">DISTANCE</div>
              <div className="text-white text-3xl font-bold">{Math.floor(distance)}m</div>
            </div>
            <div>
              <div className="text-yellow-400 text-sm mb-1">COINS</div>
              <div className="text-white text-3xl font-bold">{coins}</div>
            </div>
          </div>

          {isNewHighScore && (
            <div className="bg-yellow-500/20 border border-yellow-500 rounded-lg py-2 px-4 inline-block animate-pulse">
              <span className="text-yellow-400 font-bold">NEW HIGH SCORE!</span>
            </div>
          )}
        </div>

        {/* Score saving */}
        {isNewHighScore && !saved && (
          <div className="mb-6">
            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={15}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white text-center focus:outline-none focus:border-cyan-500 mb-2"
            />
            <button
              onClick={handleSaveScore}
              disabled={!name.trim()}
              className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-lg text-white font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:from-cyan-500 hover:to-blue-500 transition-all"
            >
              SAVE SCORE
            </button>
          </div>
        )}

        {/* Buttons */}
        <div className="flex flex-col gap-3">
          <button
            onClick={resetGame}
            className="w-full py-4 bg-gradient-to-r from-red-600 to-orange-600 rounded-lg text-white font-bold text-xl hover:from-red-500 hover:to-orange-500 transition-all"
          >
            TRY AGAIN
          </button>

          <button
            onClick={() => {
              resetGame();
              useGameStore.setState({ gameState: 'menu' });
            }}
            className="w-full py-3 bg-gray-800 rounded-lg text-gray-300 font-medium hover:bg-gray-700 transition-colors"
          >
            MAIN MENU
          </button>
        </div>

        {/* Previous high scores */}
        {localHighScores.length > 0 && (
          <div className="mt-8 text-left bg-gray-900/50 rounded-lg p-4 border border-gray-800">
            <h3 className="text-gray-400 font-bold mb-3 text-center">TOP SCORES</h3>
            <div className="space-y-2">
              {localHighScores.slice(0, 5).map((hs, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span className="text-gray-500">{i + 1}.</span>
                  <span className="text-gray-300">{hs.name}</span>
                  <span className="text-cyan-400">{hs.score.toLocaleString()}</span>
                  <span className="text-gray-500">{hs.distance}m</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
