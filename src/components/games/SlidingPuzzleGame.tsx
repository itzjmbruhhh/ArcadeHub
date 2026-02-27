'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Tile {
  value: number;
  isEmpty: boolean;
  position: number;
}

const SlidingPuzzleGame: React.FC = () => {
  const [puzzle, setPuzzle] = useState<Tile[]>([]);
  const [size, setSize] = useState<number>(3);
  const [moves, setMoves] = useState<number>(0);
  const [time, setTime] = useState<number>(0);
  const [gameState, setGameState] = useState<'playing' | 'solved' | 'idle'>('idle');
  const [bestTime, setBestTime] = useState<Record<number, number>>({});
  const [bestMoves, setBestMoves] = useState<Record<number, number>>({});
  const [isShuffling, setIsShuffling] = useState<boolean>(false);

  // Initialize best scores from localStorage
  useEffect(() => {
    const savedTimes = localStorage.getItem('slidingPuzzleBestTimes');
    const savedMoves = localStorage.getItem('slidingPuzzleBestMoves');
    
    if (savedTimes) {
      setBestTime(JSON.parse(savedTimes));
    }
    if (savedMoves) {
      setBestMoves(JSON.parse(savedMoves));
    }
  }, []);

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (gameState === 'playing') {
      interval = setInterval(() => {
        setTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameState]);

  // Create solved puzzle
  const createSolvedPuzzle = useCallback((puzzleSize: number): Tile[] => {
    const tiles: Tile[] = [];
    const totalTiles = puzzleSize * puzzleSize;
    
    for (let i = 0; i < totalTiles; i++) {
      tiles.push({
        value: i === totalTiles - 1 ? 0 : i + 1,
        isEmpty: i === totalTiles - 1,
        position: i
      });
    }
    return tiles;
  }, []);

  // Check if puzzle is solved
  const isPuzzleSolved = useCallback((currentPuzzle: Tile[]): boolean => {
    return currentPuzzle.every((tile, index) => {
      if (tile.isEmpty) {
        return index === currentPuzzle.length - 1;
      }
      return tile.value === index + 1;
    });
  }, []);

  // Get valid moves for current empty position
  const getValidMoves = useCallback((emptyPos: number, puzzleSize: number): number[] => {
    const validMoves: number[] = [];
    const row = Math.floor(emptyPos / puzzleSize);
    const col = emptyPos % puzzleSize;

    // Up
    if (row > 0) validMoves.push(emptyPos - puzzleSize);
    // Down  
    if (row < puzzleSize - 1) validMoves.push(emptyPos + puzzleSize);
    // Left
    if (col > 0) validMoves.push(emptyPos - 1);
    // Right
    if (col < puzzleSize - 1) validMoves.push(emptyPos + 1);

    return validMoves;
  }, []);

  // Shuffle puzzle with valid moves
  const shufflePuzzle = useCallback(async (initialPuzzle: Tile[], puzzleSize: number): Promise<Tile[]> => {
    setIsShuffling(true);
    let currentPuzzle = [...initialPuzzle];
    const shuffleMoves = 1000;

    for (let i = 0; i < shuffleMoves; i++) {
      const emptyIndex = currentPuzzle.findIndex(tile => tile.isEmpty);
      const validMoves = getValidMoves(emptyIndex, puzzleSize);
      const randomMove = validMoves[Math.floor(Math.random() * validMoves.length)];

      // Swap empty tile with random valid move
      [currentPuzzle[emptyIndex], currentPuzzle[randomMove]] = 
      [currentPuzzle[randomMove], currentPuzzle[emptyIndex]];

      // Small delay for visual effect
      if (i % 50 === 0) {
        await new Promise(resolve => setTimeout(resolve, 1));
      }
    }

    setIsShuffling(false);
    return currentPuzzle;
  }, [getValidMoves]);

  // Start new game
  const startNewGame = useCallback(async () => {
    setGameState('idle');
    setMoves(0);
    setTime(0);
    
    const solvedPuzzle = createSolvedPuzzle(size);
    const shuffledPuzzle = await shufflePuzzle(solvedPuzzle, size);
    
    setPuzzle(shuffledPuzzle);
    setGameState('playing');
  }, [size, createSolvedPuzzle, shufflePuzzle]);

  // Handle tile click
  const handleTileClick = (clickedIndex: number): void => {
    if (gameState !== 'playing' || isShuffling) return;

    const emptyIndex = puzzle.findIndex(tile => tile.isEmpty);
    const validMoves = getValidMoves(emptyIndex, size);

    if (validMoves.includes(clickedIndex)) {
      const newPuzzle = [...puzzle];
      
      // Swap clicked tile with empty tile
      [newPuzzle[emptyIndex], newPuzzle[clickedIndex]] = 
      [newPuzzle[clickedIndex], newPuzzle[emptyIndex]];
      
      setPuzzle(newPuzzle);
      setMoves(prev => prev + 1);

      // Check if solved
      if (isPuzzleSolved(newPuzzle)) {
        setGameState('solved');
        
        // Update best scores
        const newBestTimes = { ...bestTime };
        const newBestMoves = { ...bestMoves };
        
        if (!bestTime[size] || time < bestTime[size]) {
          newBestTimes[size] = time;
          setBestTime(newBestTimes);
          localStorage.setItem('slidingPuzzleBestTimes', JSON.stringify(newBestTimes));
        }
        
        if (!bestMoves[size] || moves + 1 < bestMoves[size]) {
          newBestMoves[size] = moves + 1;
          setBestMoves(newBestMoves);
          localStorage.setItem('slidingPuzzleBestMoves', JSON.stringify(newBestMoves));
        }
      }
    }
  };

  // Format time
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Get tile color based on correctness
  const getTileColor = (tile: Tile, index: number): string => {
    if (tile.isEmpty) return '';
    
    const correctPosition = tile.value - 1;
    const isCorrect = index === correctPosition;
    
    return isCorrect ? 'bg-green-200 border-green-400 text-green-800' : 
                      'bg-blue-200 border-blue-400 text-blue-800';
  };

  // Initialize first game
  useEffect(() => {
    if (puzzle.length === 0) {
      const solvedPuzzle = createSolvedPuzzle(size);
      setPuzzle(solvedPuzzle);
    }
  }, [size, createSolvedPuzzle, puzzle.length]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">🔢 Sliding Puzzle</h1>
          <p className="text-gray-600">Arrange the tiles in numerical order!</p>
        </div>

        {/* Game Stats */}
        <div className="flex justify-center gap-4 mb-8 flex-wrap">
          <Badge variant="outline" className="text-lg p-3">
            Moves: {moves}
          </Badge>
          <Badge variant="outline" className="text-lg p-3">
            Time: {formatTime(time)}
          </Badge>
          <Badge variant="outline" className="text-lg p-3">
            Size: {size}×{size}
          </Badge>
          {bestMoves[size] && (
            <Badge variant="outline" className="text-lg p-3 bg-yellow-100">
              Best Moves: {bestMoves[size]}
            </Badge>
          )}
          {bestTime[size] && (
            <Badge variant="outline" className="text-lg p-3 bg-yellow-100">
              Best Time: {formatTime(bestTime[size])}
            </Badge>
          )}
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start justify-center">
          {/* Game Board */}
          <Card className="bg-white/90 backdrop-blur-sm shadow-xl">
            <CardContent className="p-8">
              <div 
                className={`grid gap-2 mx-auto`}
                style={{ 
                  gridTemplateColumns: `repeat(${size}, 1fr)`,
                  width: `${size * 80}px`,
                  height: `${size * 80}px`
                }}
              >
                {puzzle.map((tile, index) => (
                  <div
                    key={index}
                    onClick={() => handleTileClick(index)}
                    className={`
                      w-[76px] h-[76px] flex items-center justify-center text-2xl font-bold
                      border-2 rounded-lg cursor-pointer transition-all duration-200
                      ${tile.isEmpty 
                        ? 'bg-gray-100 border-gray-200 cursor-default' 
                        : `${getTileColor(tile, index)} hover:scale-105 hover:shadow-lg ${
                            isShuffling ? 'animate-pulse' : ''
                          }`
                      }
                      ${gameState === 'solved' && !tile.isEmpty ? 'animate-bounce' : ''}
                    `}
                  >
                    {!tile.isEmpty && tile.value}
                  </div>
                ))}
              </div>
              
              {isShuffling && (
                <div className="text-center mt-4">
                  <p className="text-gray-600 animate-pulse">Shuffling puzzle...</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Controls & Info */}
          <div className="flex flex-col gap-6 min-w-[300px]">
            {/* Game Controls */}
            <Card className="bg-white/90 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Game Controls</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Puzzle Size:</label>
                  <Select
                    value={size.toString()}
                    onValueChange={(value: string) => setSize(parseInt(value))}
                    disabled={gameState === 'playing'}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="3">3×3 (Easy)</SelectItem>
                      <SelectItem value="4">4×4 (Medium)</SelectItem>
                      <SelectItem value="5">5×5 (Hard)</SelectItem>
                      <SelectItem value="6">6×6 (Expert)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Button 
                  onClick={startNewGame}
                  disabled={isShuffling}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  {gameState === 'idle' ? 'Start Game' : 'New Game'}
                </Button>
              </CardContent>
            </Card>

            {/* Game Status */}
            {gameState === 'solved' && (
              <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-200">
                <CardHeader>
                  <CardTitle className="text-center text-green-700">
                    🎉 Puzzle Solved! 🎉
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-center space-y-2">
                  <p className="text-lg text-gray-700">
                    Completed in <strong>{moves} moves</strong>
                  </p>
                  <p className="text-lg text-gray-700">
                    Time: <strong>{formatTime(time)}</strong>
                  </p>
                  {(moves === bestMoves[size] || time === bestTime[size]) && (
                    <p className="text-sm text-green-600 font-bold">
                      🏆 New Personal Best!
                    </p>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Best Scores */}
            {(bestTime[size] || bestMoves[size]) && (
              <Card className="bg-white/90 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>Personal Bests ({size}×{size})</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {bestMoves[size] && (
                    <div className="flex justify-between">
                      <span className="font-medium">Fewest Moves:</span>
                      <span className="text-blue-600 font-bold">{bestMoves[size]}</span>
                    </div>
                  )}
                  {bestTime[size] && (
                    <div className="flex justify-between">
                      <span className="font-medium">Fastest Time:</span>
                      <span className="text-blue-600 font-bold">{formatTime(bestTime[size])}</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Instructions */}
            <Card className="bg-white/90 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>How to Play</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>• Click tiles adjacent to the empty space to move them</p>
                <p>• Arrange tiles in numerical order (1, 2, 3...)</p>
                <p>• Empty space should be in bottom-right corner</p>
                <p>• Green tiles are in correct position</p>
                <p>• Complete with fewest moves and fastest time!</p>
              </CardContent>
            </Card>

            {/* Difficulty Guide */}
            <Card className="bg-white/90 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Difficulty Levels</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>3×3:</span>
                  <span className="text-green-600">Easy</span>
                </div>
                <div className="flex justify-between">
                  <span>4×4:</span>
                  <span className="text-yellow-600">Medium</span>
                </div>
                <div className="flex justify-between">
                  <span>5×5:</span>
                  <span className="text-orange-600">Hard</span>
                </div>
                <div className="flex justify-between">
                  <span>6×6:</span>
                  <span className="text-red-600">Expert</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SlidingPuzzleGame;