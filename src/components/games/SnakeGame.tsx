'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface Position {
  x: number;
  y: number;
}

interface Food {
  x: number;
  y: number;
  type: 'normal' | 'bonus' | 'speed';
}

const SnakeGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameLoopRef = useRef<number>();
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Food>({ x: 15, y: 15, type: 'normal' });
  const [direction, setDirection] = useState<Position>({ x: 0, y: 0 });
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [paused, setPaused] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(0);
  const [speed, setSpeed] = useState<number>(150);
  const [level, setLevel] = useState<number>(1);

  const BOARD_SIZE = 20;
  const CELL_SIZE = 20;
  
  // Initialize high score from localStorage
  useEffect(() => {
    const savedHighScore = localStorage.getItem('snakeHighScore');
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore));
    }
  }, []);

  // Generate random food
  const generateFood = useCallback((currentSnake: Position[]): Food => {
    let newFood: Position;
    const foodTypes: Food['type'][] = ['normal', 'normal', 'normal', 'bonus', 'speed']; // Higher chance for normal
    
    do {
      newFood = {
        x: Math.floor(Math.random() * BOARD_SIZE),
        y: Math.floor(Math.random() * BOARD_SIZE),
      };
    } while (currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y));

    return {
      ...newFood,
      type: foodTypes[Math.floor(Math.random() * foodTypes.length)]
    };
  }, []);

  // Initialize game
  const initializeGame = useCallback(() => {
    const initialSnake = [{ x: 10, y: 10 }];
    setSnake(initialSnake);
    setFood(generateFood(initialSnake));
    setDirection({ x: 0, y: 0 });
    setGameOver(false);
    setPaused(false);
    setScore(0);
    setSpeed(150);
    setLevel(1);
  }, [generateFood]);

  // Check collision
  const checkCollision = useCallback((head: Position, snakeBody: Position[]): boolean => {
    // Wall collision
    if (head.x < 0 || head.x >= BOARD_SIZE || head.y < 0 || head.y >= BOARD_SIZE) {
      return true;
    }
    
    // Self collision
    return snakeBody.some(segment => segment.x === head.x && segment.y === head.y);
  }, []);

  // Game loop
  const gameLoop = useCallback(() => {
    setSnake(currentSnake => {
      if (gameOver || paused || direction.x === 0 && direction.y === 0) {
        return currentSnake;
      }

      const newSnake = [...currentSnake];
      const head = { 
        x: newSnake[0].x + direction.x, 
        y: newSnake[0].y + direction.y 
      };

      if (checkCollision(head, newSnake)) {
        setGameOver(true);
        return currentSnake;
      }

      newSnake.unshift(head);

      // Check food collision
      if (head.x === food.x && head.y === food.y) {
        let points = 10;
        
        switch (food.type) {
          case 'bonus':
            points = 50;
            break;
          case 'speed':
            points = 25;
            setSpeed(prev => Math.max(50, prev - 10));
            break;
        }
        
        setScore(prev => {
          const newScore = prev + points;
          
          // Update high score
          if (newScore > highScore) {
            setHighScore(newScore);
            localStorage.setItem('snakeHighScore', newScore.toString());
          }
          
          // Level up every 100 points
          const newLevel = Math.floor(newScore / 100) + 1;
          if (newLevel > level) {
            setLevel(newLevel);
            setSpeed(prev => Math.max(50, prev - 5));
          }
          
          return newScore;
        });
        
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, gameOver, paused, checkCollision, generateFood, highScore, level]);

  // Handle keyboard input
  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    if (gameOver) return;
    
    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        e.preventDefault();
        if (direction.y !== 1) setDirection({ x: 0, y: -1 });
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        e.preventDefault();
        if (direction.y !== -1) setDirection({ x: 0, y: 1 });
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        e.preventDefault();
        if (direction.x !== 1) setDirection({ x: -1, y: 0 });
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        e.preventDefault();
        if (direction.x !== -1) setDirection({ x: 1, y: 0 });
        break;
      case ' ':
        e.preventDefault();
        setPaused(prev => !prev);
        break;
    }
  }, [direction, gameOver]);

  // Set up game loop and event listeners
  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  useEffect(() => {
    if (gameLoopRef.current) {
      clearInterval(gameLoopRef.current);
    }
    
    if (!gameOver && !paused) {
      gameLoopRef.current = window.setInterval(gameLoop, speed);
    }

    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, [gameLoop, speed, gameOver, paused]);

  // Draw game
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#f0f4f8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= BOARD_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE, 0);
      ctx.lineTo(i * CELL_SIZE, BOARD_SIZE * CELL_SIZE);
      ctx.stroke();
      
      ctx.beginPath();
      ctx.moveTo(0, i * CELL_SIZE);
      ctx.lineTo(BOARD_SIZE * CELL_SIZE, i * CELL_SIZE);
      ctx.stroke();
    }

    // Draw snake
    snake.forEach((segment, index) => {
      if (index === 0) {
        // Head
        ctx.fillStyle = '#10b981';
        ctx.fillRect(segment.x * CELL_SIZE + 1, segment.y * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2);
        
        // Eyes
        ctx.fillStyle = '#ffffff';
        const eyeSize = 3;
        const eyeOffset = 5;
        
        if (direction.x === 1) { // Right
          ctx.fillRect(segment.x * CELL_SIZE + 12, segment.y * CELL_SIZE + 5, eyeSize, eyeSize);
          ctx.fillRect(segment.x * CELL_SIZE + 12, segment.y * CELL_SIZE + 12, eyeSize, eyeSize);
        } else if (direction.x === -1) { // Left
          ctx.fillRect(segment.x * CELL_SIZE + 5, segment.y * CELL_SIZE + 5, eyeSize, eyeSize);
          ctx.fillRect(segment.x * CELL_SIZE + 5, segment.y * CELL_SIZE + 12, eyeSize, eyeSize);
        } else if (direction.y === -1) { // Up
          ctx.fillRect(segment.x * CELL_SIZE + 5, segment.y * CELL_SIZE + 5, eyeSize, eyeSize);
          ctx.fillRect(segment.x * CELL_SIZE + 12, segment.y * CELL_SIZE + 5, eyeSize, eyeSize);
        } else if (direction.y === 1) { // Down
          ctx.fillRect(segment.x * CELL_SIZE + 5, segment.y * CELL_SIZE + 12, eyeSize, eyeSize);
          ctx.fillRect(segment.x * CELL_SIZE + 12, segment.y * CELL_SIZE + 12, eyeSize, eyeSize);
        }
      } else {
        // Body
        ctx.fillStyle = index % 2 === 1 ? '#34d399' : '#6ee7b7';
        ctx.fillRect(segment.x * CELL_SIZE + 1, segment.y * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2);
      }
    });

    // Draw food
    const foodColors = {
      normal: '#ef4444',
      bonus: '#fbbf24',
      speed: '#8b5cf6'
    };
    
    ctx.fillStyle = foodColors[food.type];
    ctx.fillRect(food.x * CELL_SIZE + 2, food.y * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4);
    
    // Add food symbol
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    const symbol = food.type === 'normal' ? '●' : food.type === 'bonus' ? '★' : '⚡';
    ctx.fillText(
      symbol, 
      food.x * CELL_SIZE + CELL_SIZE / 2, 
      food.y * CELL_SIZE + CELL_SIZE / 2
    );

    // Draw game over overlay
    if (gameOver) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.fillStyle = '#ffffff';
      ctx.font = '24px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2);
      
      ctx.font = '14px Arial';
      ctx.fillText('Press New Game to restart', canvas.width / 2, canvas.height / 2 + 30);
    }

    if (paused && !gameOver) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.fillStyle = '#ffffff';
      ctx.font = '24px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
      
      ctx.font = '14px Arial';
      ctx.fillText('Press SPACE to continue', canvas.width / 2, canvas.height / 2 + 30);
    }
  });

  // Mobile controls
  const handleMobileMove = (newDirection: Position): void => {
    if (gameOver) return;
    
    if ((newDirection.x === 1 && direction.x !== -1) || 
        (newDirection.x === -1 && direction.x !== 1) ||
        (newDirection.y === 1 && direction.y !== -1) || 
        (newDirection.y === -1 && direction.y !== 1)) {
      setDirection(newDirection);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">🐍 Snake Game</h1>
          <p className="text-gray-600">Eat food, grow longer, avoid walls and yourself!</p>
        </div>

        {/* Game Stats */}
        <div className="flex justify-center gap-4 mb-8 flex-wrap">
          <Badge variant="outline" className="text-lg p-3">
            Score: {score}
          </Badge>
          <Badge variant="outline" className="text-lg p-3">
            High Score: {highScore}
          </Badge>
          <Badge variant="outline" className="text-lg p-3">
            Level: {level}
          </Badge>
          <Badge variant="outline" className="text-lg p-3">
            Length: {snake.length}
          </Badge>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Game Canvas */}
          <Card className="bg-white/90 backdrop-blur-sm shadow-xl">
            <CardContent className="p-6">
              <canvas
                ref={canvasRef}
                width={BOARD_SIZE * CELL_SIZE}
                height={BOARD_SIZE * CELL_SIZE}
                className="border-2 border-gray-300 mx-auto block"
              />
            </CardContent>
          </Card>

          {/* Controls & Info */}
          <div className="flex flex-col gap-6 min-w-[250px]">
            {/* Game Controls */}
            <Card className="bg-white/90 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-center">Controls</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-center">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handleMobileMove({ x: 0, y: -1 })}
                    className="px-4 py-2"
                  >
                    ↑
                  </Button>
                </div>
                <div className="flex justify-center gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handleMobileMove({ x: -1, y: 0 })}
                    className="px-4 py-2"
                  >
                    ←
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handleMobileMove({ x: 1, y: 0 })}
                    className="px-4 py-2"
                  >
                    →
                  </Button>
                </div>
                <div className="flex justify-center">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handleMobileMove({ x: 0, y: 1 })}
                    className="px-4 py-2"
                  >
                    ↓
                  </Button>
                </div>
                
                <div className="flex gap-2 pt-4">
                  <Button 
                    onClick={() => setPaused(!paused)}
                    disabled={gameOver}
                    className="flex-1"
                    variant="outline"
                  >
                    {paused ? 'Resume' : 'Pause'}
                  </Button>
                  <Button 
                    onClick={initializeGame}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    New Game
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Game Info */}
            <Card className="bg-white/90 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Food Types</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-red-500 rounded flex items-center justify-center text-white text-xs">●</div>
                  <span><strong>Normal Food:</strong> +10 points</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-yellow-400 rounded flex items-center justify-center text-white text-xs">★</div>
                  <span><strong>Bonus Food:</strong> +50 points</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-purple-500 rounded flex items-center justify-center text-white text-xs">⚡</div>
                  <span><strong>Speed Food:</strong> +25 points, increases speed</span>
                </div>
              </CardContent>
            </Card>

            {/* Instructions */}
            <Card className="bg-white/90 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>How to Play</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>• Use arrow keys or WASD to move</p>
                <p>• Eat food to grow and gain points</p>
                <p>• Avoid walls and your own tail</p>
                <p>• Level up every 100 points</p>
                <p>• Press SPACE to pause/resume</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SnakeGame;