import React, { useState, useEffect, useCallback, useRef } from 'react';
import { RefreshCw, Trophy, Crown, RotateCcw } from 'lucide-react';
import { Grid, GameState, Direction } from '../types';
import { initializeGame, moveGrid, addRandomTile, isGameOver } from '../gameEngine';
import { getTileStyle } from '../constants';

export const Game: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    grid: [],
    score: 0,
    bestScore: 0,
    status: 'PLAYING',
  });

  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Load Best Score on Mount
  useEffect(() => {
    const savedBest = localStorage.getItem('dreamy2048_best');
    const initialGrid = initializeGame();
    setGameState({
      grid: initialGrid,
      score: 0,
      bestScore: savedBest ? parseInt(savedBest, 10) : 0,
      status: 'PLAYING',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Save Best Score
  useEffect(() => {
    if (gameState.score > gameState.bestScore) {
      setGameState(prev => ({ ...prev, bestScore: prev.score }));
      localStorage.setItem('dreamy2048_best', gameState.score.toString());
    }
  }, [gameState.score, gameState.bestScore]);

  // Game Logic Action
  const performMove = useCallback((direction: Direction) => {
    if (gameState.status !== 'PLAYING') return;

    setGameState(prev => {
      const { grid: newGrid, score: scoreGained, moved } = moveGrid(prev.grid, direction);

      if (!moved) return prev;

      const gridWithNewTile = addRandomTile(newGrid);
      const newScore = prev.score + scoreGained;
      let newStatus = prev.status;

      // Check for 2048 Win condition (only if not already won)
      // We check if the *newly created tile* is 2048 or existing ones
      const has2048 = gridWithNewTile.some(row => row.some(cell => cell === 2048));
      if (has2048 && prev.status !== 'WON') {
        // We pause the game to show won message, but allow continuing
        newStatus = 'WON'; 
      } else if (isGameOver(gridWithNewTile)) {
        newStatus = 'GAME_OVER';
      }

      return {
        ...prev,
        grid: gridWithNewTile,
        score: newScore,
        status: newStatus,
      };
    });
  }, [gameState.status]);

  const resetGame = () => {
    setGameState(prev => ({
      grid: initializeGame(),
      score: 0,
      bestScore: prev.bestScore,
      status: 'PLAYING',
    }));
  };

  const continueGame = () => {
    setGameState(prev => ({ ...prev, status: 'PLAYING' }));
  };

  // Keyboard Controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
      }

      switch (e.key) {
        case 'ArrowUp': performMove('UP'); break;
        case 'ArrowDown': performMove('DOWN'); break;
        case 'ArrowLeft': performMove('LEFT'); break;
        case 'ArrowRight': performMove('RIGHT'); break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [performMove]);

  // Touch Controls
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart({
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    });
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart) return;

    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;

    const deltaX = touchEndX - touchStart.x;
    const deltaY = touchEndY - touchStart.y;
    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);

    // Minimum swipe distance
    if (Math.max(absX, absY) > 30) {
      if (absX > absY) {
        performMove(deltaX > 0 ? 'RIGHT' : 'LEFT');
      } else {
        performMove(deltaY > 0 ? 'DOWN' : 'UP');
      }
    }
    setTouchStart(null);
  };

  // Rendering Helper
  if (gameState.grid.length === 0) return <div className="min-h-screen bg-slate-100" />;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 p-4 font-sans">
      
      {/* Header Section */}
      <div className="w-full max-w-md flex flex-col gap-6 mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-600 tracking-tight">
              2048
            </h1>
            <p className="text-indigo-400 text-sm font-semibold tracking-wide mt-1 uppercase">Dreamy Edition</p>
          </div>
          
          <div className="flex gap-3">
             <div className="flex flex-col items-center bg-white/60 backdrop-blur-sm rounded-lg px-4 py-2 shadow-sm border border-white/40">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Score</span>
                <span className="text-xl font-bold text-slate-700">{gameState.score}</span>
             </div>
             <div className="flex flex-col items-center bg-white/60 backdrop-blur-sm rounded-lg px-4 py-2 shadow-sm border border-white/40">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Best</span>
                <span className="text-xl font-bold text-slate-700">{gameState.bestScore}</span>
             </div>
          </div>
        </div>

        <div className="flex justify-between items-center">
          <p className="text-slate-500 text-sm">Join the numbers to get to <span className="font-bold text-indigo-500">2048</span>!</p>
          <button 
            onClick={resetGame}
            className="flex items-center gap-2 bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-full font-bold shadow-lg shadow-indigo-200 transition-all active:scale-95"
          >
            <RefreshCw size={18} />
            <span className="text-sm">New Game</span>
          </button>
        </div>
      </div>

      {/* Game Board Container */}
      <div className="relative">
        <div 
          className="bg-white/30 backdrop-blur-xl border border-white/50 p-3 rounded-2xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)]"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          ref={containerRef}
        >
          {/* Grid Background */}
          <div className="grid grid-cols-4 gap-3 bg-slate-400/10 p-3 rounded-xl">
            {gameState.grid.map((row, r) => (
              row.map((val, c) => {
                const style = getTileStyle(val);
                return (
                  <div 
                    key={`${r}-${c}`} 
                    className={`
                      w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center rounded-lg 
                      transition-all duration-200 ease-in-out
                      ${style.bg} ${style.text} ${style.shadow || ''}
                      ${val !== 0 ? 'tile-pop' : ''}
                      ${val === 0 ? '' : 'shadow-sm'}
                    `}
                  >
                    <span className={`font-bold select-none ${style.fontSize || 'text-4xl'}`}>
                      {val !== 0 ? val : ''}
                    </span>
                  </div>
                );
              })
            ))}
          </div>
        </div>

        {/* Game Over Overlay */}
        {gameState.status === 'GAME_OVER' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/60 backdrop-blur-md rounded-2xl animate-fade-in">
            <h2 className="text-4xl font-extrabold text-slate-700 mb-2">Game Over!</h2>
            <p className="text-slate-500 mb-6">Final Score: {gameState.score}</p>
            <button 
              onClick={resetGame}
              className="flex items-center gap-2 bg-indigo-500 text-white px-6 py-3 rounded-full font-bold shadow-xl hover:bg-indigo-600 transition-transform hover:scale-105"
            >
              <RotateCcw size={20} /> Try Again
            </button>
          </div>
        )}

        {/* Winner Overlay */}
        {gameState.status === 'WON' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-indigo-500/20 backdrop-blur-md rounded-2xl animate-fade-in">
             <div className="bg-white/90 p-8 rounded-3xl shadow-2xl flex flex-col items-center text-center">
                <Crown size={48} className="text-yellow-400 mb-4 drop-shadow-md" />
                <h2 className="text-3xl font-extrabold text-indigo-900 mb-2">You Won!</h2>
                <p className="text-indigo-600/80 mb-6">You reached 2048! Amazing job.</p>
                <div className="flex gap-3">
                  <button 
                    onClick={continueGame}
                    className="bg-transparent border-2 border-indigo-500 text-indigo-600 px-6 py-2 rounded-full font-bold hover:bg-indigo-50 transition-colors"
                  >
                    Keep Going
                  </button>
                  <button 
                    onClick={resetGame}
                    className="bg-indigo-500 text-white px-6 py-2 rounded-full font-bold hover:bg-indigo-600 shadow-lg transition-transform active:scale-95"
                  >
                    New Game
                  </button>
                </div>
             </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-12 text-center">
        <p className="text-slate-400 text-xs font-semibold">
          Use arrow keys or swipe to play
        </p>
        <p className="text-slate-300 text-[10px] mt-2">
          Designed with ❤️ using React & Tailwind
        </p>
      </div>
    </div>
  );
};