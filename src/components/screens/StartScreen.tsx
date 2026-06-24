import { useGameStore } from '../../store/gameStore';
import { Volume2, VolumeX } from 'lucide-react';
import { useState, useEffect } from 'react';
interface StartScreenProps {
  muted: boolean;
  onToggleMute: () => void;
}

export function StartScreen({ muted, onToggleMute }: StartScreenProps) {
  const { startGame, highScore } = useGameStore();
  const [showControls, setShowControls] = useState(false);

  useEffect(() => {
    // Initialize audio on first interaction
    const handleClick = () => {
    };
    document.addEventListener('click', handleClick, { once: true });
    return () => document.removeEventListener('click', handleClick);
  }, []);

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 flex flex-col items-center justify-center z-50">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute w-96 h-96 bg-red-500/20 rounded-full blur-3xl -top-20 -left-20 animate-pulse" />
        <div className="absolute w-96 h-96 bg-orange-500/20 rounded-full blur-3xl bottom-0 right-0 animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center px-4">
        {/* Title */}
        <h1 className="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 mb-4 animate-pulse drop-shadow-lg">
          I WILL EXPLAIN!
        </h1>

        <p className="text-xl md:text-2xl text-gray-300 mb-2">
          A chaotic chase through a battlefield...
        </p>

        {/* Story */}
        <div className="max-w-2xl mx-auto mb-8 p-4 bg-black/50 rounded-lg border border-red-500/30">
          <p className="text-red-400 italic text-lg">
            "ഗൗതമ് അവിടെ നിക്കൂ!" (Gautham, avde nikku!)
          </p>
          <p className="text-gray-400 text-sm mt-1">
            "Gautham, stop there!"
          </p>
          <p className="text-yellow-400 mt-3 font-bold">
            Run for your life before she catches you!
          </p>
        </div>

        {/* High Score */}
        {highScore > 0 && (
          <div className="mb-6">
            <span className="text-gray-400">Best Score: </span>
            <span className="text-yellow-400 font-bold text-2xl">{highScore.toLocaleString()}</span>
          </div>
        )}

        {/* Play Button */}
        <button
          onClick={startGame}
          className="group relative px-12 py-4 bg-gradient-to-r from-red-600 to-orange-600 rounded-lg text-white font-bold text-2xl hover:from-red-500 hover:to-orange-500 transform hover:scale-105 transition-all shadow-lg shadow-orange-500/30"
        >
          <span className="relative z-10">PLAY NOW</span>
          <div className="absolute inset-0 bg-white/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>

        {/* Controls toggle */}
        <button
          onClick={() => setShowControls(!showControls)}
          className="block mx-auto mt-6 text-gray-400 hover:text-white transition-colors underline"
        >
          {showControls ? 'Hide Controls' : 'Show Controls'}
        </button>

        {/* Controls */}
        {showControls && (
          <div className="mt-6 p-6 bg-black/50 rounded-lg border border-cyan-500/30 max-w-md mx-auto">
            <h3 className="text-cyan-400 font-bold text-lg mb-4">CONTROLS</h3>
            <div className="grid grid-cols-2 gap-4 text-left">
              <div className="flex items-center gap-3">
                <kbd className="px-3 py-1 bg-gray-800 rounded text-white font-mono">←</kbd>
                <span className="text-gray-300">Move Left</span>
              </div>
              <div className="flex items-center gap-3">
                <kbd className="px-3 py-1 bg-gray-800 rounded text-white font-mono">→</kbd>
                <span className="text-gray-300">Move Right</span>
              </div>
              <div className="flex items-center gap-3">
                <kbd className="px-3 py-1 bg-gray-800 rounded text-white font-mono">↑</kbd>
                <span className="text-gray-300">Jump</span>
              </div>
              <div className="flex items-center gap-3">
                <kbd className="px-3 py-1 bg-gray-800 rounded text-white font-mono">↓</kbd>
                <span className="text-gray-300">Slide</span>
              </div>
            </div>
            <p className="text-gray-500 mt-4 text-sm">
              Mobile: Swipe left/right/up/down to control
            </p>
          </div>
        )}

        {/* Sound toggle */}
        <button
          onClick={onToggleMute}
          className="mt-8 p-3 bg-black/50 rounded-lg border border-gray-700 text-gray-400 hover:text-white transition-colors"
        >
          {muted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
        </button>
      </div>
    </div>
  );
}
