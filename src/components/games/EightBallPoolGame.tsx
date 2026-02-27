'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { User, Bot } from 'lucide-react';

interface Ball {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  potted: boolean;
  type: 'cue' | 'solid' | 'stripe' | 'eight';
}

interface Player {
  id: number;
  name: string;
  type: 'solid' | 'stripe' | null;
  score: number;
}

const EightBallPoolGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<'setup' | 'playing' | 'aiming' | 'shooting' | 'gameOver'>('setup');
  const [currentPlayer, setCurrentPlayer] = useState<number>(1);
  const [players, setPlayers] = useState<Player[]>([
    { id: 1, name: 'Player 1', type: null, score: 0 },
    { id: 2, name: 'Player 2', type: null, score: 0 }
  ]);
  const [gameMode, setGameMode] = useState<'friend' | 'bot'>('friend');
  const [winner, setWinner] = useState<number | null>(null);
  const [cueBallPosition, setCueBallPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [aimAngle, setAimAngle] = useState<number>(0);
  const [power, setPower] = useState<number>(0);
  const [balls, setBalls] = useState<Ball[]>([]);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [mousePosition, setMousePosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isThinking, setIsThinking] = useState<boolean>(false);
  
  const TABLE_WIDTH = 600;
  const TABLE_HEIGHT = 300;
  const BALL_RADIUS = 8;
  const FRICTION = 0.98;

  useEffect(() => {
    initializeGame();
  }, []);

  useEffect(() => {
    if (gameState === 'playing' || gameState === 'shooting') {
      const gameLoop = setInterval(() => {
        updateBalls();
        drawGame();
      }, 16);
      return () => clearInterval(gameLoop);
    } else {
      drawGame();
    }
  }, [gameState, balls, aimAngle, power, mousePosition, isDragging]);

  // AI Bot Logic
  useEffect(() => {
    if (gameMode === 'bot' && currentPlayer === 2 && gameState === 'aiming') {
      setIsThinking(true);
      const timer = setTimeout(() => {
        makeAIMove();
        setIsThinking(false);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [currentPlayer, gameState, gameMode]);

  const makeAIMove = (): void => {
    const cueBall = balls.find(ball => ball.type === 'cue' && !ball.potted);
    if (!cueBall) return;

    const availableTargets = balls.filter(ball => 
      ball.type !== 'cue' && !ball.potted && 
      (players[1].type === null || ball.type === players[1].type || ball.type === 'eight')
    );

    if (availableTargets.length > 0) {
      const target = availableTargets[Math.floor(Math.random() * availableTargets.length)];
      const angle = Math.atan2(target.y - cueBall.y, target.x - cueBall.x);
      const randomPower = 30 + Math.random() * 40; // 30-70% power
      
      setAimAngle(angle);
      setPower(randomPower);
      
      setTimeout(() => {
        shootCueBall();
      }, 500);
    }
  };

  const initializeGame = (): void => {
    const initialBalls: Ball[] = [
      // Cue ball
      { id: 0, x: 150, y: TABLE_HEIGHT / 2, vx: 0, vy: 0, radius: BALL_RADIUS, color: '#ffffff', potted: false, type: 'cue' },
      
      // Rack formation
      { id: 1, x: 450, y: 150, vx: 0, vy: 0, radius: BALL_RADIUS, color: '#ffff00', potted: false, type: 'solid' }, // 1-yellow
      { id: 2, x: 465, y: 142, vx: 0, vy: 0, radius: BALL_RADIUS, color: '#0000ff', potted: false, type: 'solid' }, // 2-blue
      { id: 3, x: 465, y: 158, vx: 0, vy: 0, radius: BALL_RADIUS, color: '#ff0000', potted: false, type: 'solid' }, // 3-red
      { id: 4, x: 480, y: 134, vx: 0, vy: 0, radius: BALL_RADIUS, color: '#800080', potted: false, type: 'solid' }, // 4-purple
      { id: 5, x: 480, y: 150, vx: 0, vy: 0, radius: BALL_RADIUS, color: '#ffa500', potted: false, type: 'solid' }, // 5-orange
      { id: 6, x: 480, y: 166, vx: 0, vy: 0, radius: BALL_RADIUS, color: '#008000', potted: false, type: 'solid' }, // 6-green
      { id: 7, x: 495, y: 126, vx: 0, vy: 0, radius: BALL_RADIUS, color: '#800000', potted: false, type: 'solid' }, // 7-maroon
      { id: 8, x: 495, y: 150, vx: 0, vy: 0, radius: BALL_RADIUS, color: '#000000', potted: false, type: 'eight' }, // 8-black
      { id: 9, x: 495, y: 142, vx: 0, vy: 0, radius: BALL_RADIUS, color: '#ffff00', potted: false, type: 'stripe' }, // 9-yellow stripe
      { id: 10, x: 495, y: 158, vx: 0, vy: 0, radius: BALL_RADIUS, color: '#0000ff', potted: false, type: 'stripe' }, // 10-blue stripe
      { id: 11, x: 495, y: 174, vx: 0, vy: 0, radius: BALL_RADIUS, color: '#ff0000', potted: false, type: 'stripe' }, // 11-red stripe
      { id: 12, x: 510, y: 134, vx: 0, vy: 0, radius: BALL_RADIUS, color: '#800080', potted: false, type: 'stripe' }, // 12-purple stripe
      { id: 13, x: 510, y: 150, vx: 0, vy: 0, radius: BALL_RADIUS, color: '#ffa500', potted: false, type: 'stripe' }, // 13-orange stripe
      { id: 14, x: 510, y: 166, vx: 0, vy: 0, radius: BALL_RADIUS, color: '#008000', potted: false, type: 'stripe' }, // 14-green stripe
      { id: 15, x: 525, y: 150, vx: 0, vy: 0, radius: BALL_RADIUS, color: '#800000', potted: false, type: 'stripe' } // 15-maroon stripe
    ];
    
    setBalls(initialBalls);
    setCueBallPosition({ x: 150, y: TABLE_HEIGHT / 2 });
    setGameState('aiming');
  };

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>): void => {
    if (gameState !== 'aiming' || (gameMode === 'bot' && currentPlayer === 2)) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setIsDragging(true);
    setMousePosition({ x, y });
    
    const cueBall = balls.find(ball => ball.type === 'cue' && !ball.potted);
    if (cueBall) {
      const angle = Math.atan2(y - cueBall.y, x - cueBall.x);
      setAimAngle(angle);
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>): void => {
    if (!isDragging || (gameMode === 'bot' && currentPlayer === 2)) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setMousePosition({ x, y });
    
    const cueBall = balls.find(ball => ball.type === 'cue' && !ball.potted);
    if (cueBall) {
      const angle = Math.atan2(y - cueBall.y, x - cueBall.x);
      const distance = Math.sqrt(Math.pow(x - cueBall.x, 2) + Math.pow(y - cueBall.y, 2));
      
      setAimAngle(angle);
      setPower(Math.min(100, Math.max(10, (distance / 3))));
    }
  };

  const handleCanvasMouseUp = (e: React.MouseEvent<HTMLCanvasElement>): void => {
    if (!isDragging || (gameMode === 'bot' && currentPlayer === 2)) return;
    
    setIsDragging(false);
    
    if (power > 15) {
      shootCueBall();
    }
  };

  const shootCueBall = (): void => {
    if (gameState !== 'aiming') return;
    
    const cueBall = balls.find(ball => ball.type === 'cue' && !ball.potted);
    if (!cueBall) return;
    
    const force = power / 100 * 15;
    const newBalls = balls.map(ball => {
      if (ball.type === 'cue' && !ball.potted) {
        return {
          ...ball,
          vx: Math.cos(aimAngle) * force,
          vy: Math.sin(aimAngle) * force
        };
      }
      return ball;
    });
    
    setBalls(newBalls);
    setGameState('shooting');
    setPower(0);
  };

  const updateBalls = (): void => {
    setBalls(prevBalls => {
      const newBalls = prevBalls.map(ball => {
        if (ball.potted) return ball;
        
        // Apply friction
        ball.vx *= FRICTION;
        ball.vy *= FRICTION;
        
        // Stop very slow balls
        if (Math.abs(ball.vx) < 0.1 && Math.abs(ball.vy) < 0.1) {
          ball.vx = 0;
          ball.vy = 0;
        }
        
        // Update position
        ball.x += ball.vx;
        ball.y += ball.vy;
        
        // Bounce off walls
        if (ball.x - ball.radius <= 10 || ball.x + ball.radius >= TABLE_WIDTH - 10) {
          ball.vx = -ball.vx * 0.8;
          ball.x = Math.max(ball.radius + 10, Math.min(TABLE_WIDTH - ball.radius - 10, ball.x));
        }
        if (ball.y - ball.radius <= 10 || ball.y + ball.radius >= TABLE_HEIGHT - 10) {
          ball.vy = -ball.vy * 0.8;
          ball.y = Math.max(ball.radius + 10, Math.min(TABLE_HEIGHT - ball.radius - 10, ball.y));
        }
        
        return ball;
      });
      
      // Check for collisions
      for (let i = 0; i < newBalls.length; i++) {
        for (let j = i + 1; j < newBalls.length; j++) {
          if (!newBalls[i].potted && !newBalls[j].potted) {
            checkBallCollision(newBalls[i], newBalls[j]);
          }
        }
      }
      
      // Check if all balls stopped
      const movingBalls = newBalls.filter(ball => !ball.potted && (Math.abs(ball.vx) > 0.1 || Math.abs(ball.vy) > 0.1));
      if (movingBalls.length === 0 && gameState === 'shooting') {
        setGameState('aiming');
        switchPlayer();
      }
      
      return newBalls;
    });
  };

  const checkBallCollision = (ball1: Ball, ball2: Ball): void => {
    const dx = ball2.x - ball1.x;
    const dy = ball2.y - ball1.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance < ball1.radius + ball2.radius) {
      // Collision detected
      const angle = Math.atan2(dy, dx);
      const sin = Math.sin(angle);
      const cos = Math.cos(angle);
      
      // Rotate velocities
      const vx1 = ball1.vx * cos + ball1.vy * sin;
      const vy1 = ball1.vy * cos - ball1.vx * sin;
      const vx2 = ball2.vx * cos + ball2.vy * sin;
      const vy2 = ball2.vy * cos - ball2.vx * sin;
      
      // Swap velocities
      ball1.vx = vx2 * cos - vy1 * sin;
      ball1.vy = vy1 * cos + vx2 * sin;
      ball2.vx = vx1 * cos - vy2 * sin;
      ball2.vy = vy2 * cos + vx1 * sin;
      
      // Separate balls
      const overlap = (ball1.radius + ball2.radius) - distance;
      ball1.x -= overlap / 2 * cos;
      ball1.y -= overlap / 2 * sin;
      ball2.x += overlap / 2 * cos;
      ball2.y += overlap / 2 * sin;
    }
  };

  const switchPlayer = (): void => {
    setCurrentPlayer(prev => prev === 1 ? 2 : 1);
  };

  const drawGame = (): void => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;
    
    // Clear canvas
    ctx.fillStyle = '#0d4b2c';
    ctx.fillRect(0, 0, TABLE_WIDTH, TABLE_HEIGHT);
    
    // Draw table border
    ctx.strokeStyle = '#8B4513';
    ctx.lineWidth = 20;
    ctx.strokeRect(0, 0, TABLE_WIDTH, TABLE_HEIGHT);
    
    // Draw pocket holes
    const pockets = [
      { x: 15, y: 15 }, { x: TABLE_WIDTH / 2, y: 5 }, { x: TABLE_WIDTH - 15, y: 15 },
      { x: 15, y: TABLE_HEIGHT - 15 }, { x: TABLE_WIDTH / 2, y: TABLE_HEIGHT - 5 }, { x: TABLE_WIDTH - 15, y: TABLE_HEIGHT - 15 }
    ];
    ctx.fillStyle = '#000000';
    pockets.forEach(pocket => {
      ctx.beginPath();
      ctx.arc(pocket.x, pocket.y, 12, 0, Math.PI * 2);
      ctx.fill();
    });
    
    // Draw balls
    balls.forEach(ball => {
      if (!ball.potted) {
        ctx.fillStyle = ball.color;
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // Draw stripe pattern for stripe balls
        if (ball.type === 'stripe') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(ball.x - ball.radius + 2, ball.y - 2, ball.radius * 2 - 4, 4);
        }
        
        // Draw ball number
        ctx.fillStyle = ball.type === 'eight' ? '#ffffff' : '#000000';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(ball.id.toString(), ball.x, ball.y + 3);
      }
    });
    
    // Draw cue stick and aiming line
    if (gameState === 'aiming' && !isThinking) {
      const cueBall = balls.find(ball => ball.type === 'cue' && !ball.potted);
      if (cueBall) {
        // Draw aiming line
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(cueBall.x, cueBall.y);
        
        const lineLength = isDragging ? Math.min(100, power * 2) : 50;
        ctx.lineTo(
          cueBall.x + Math.cos(aimAngle) * lineLength,
          cueBall.y + Math.sin(aimAngle) * lineLength
        );
        ctx.stroke();
        ctx.setLineDash([]);
        
        // Draw cue stick when dragging
        if (isDragging && gameMode === 'friend') {
          const stickDistance = 30 + power;
          ctx.strokeStyle = '#8B4513';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(
            cueBall.x - Math.cos(aimAngle) * stickDistance,
            cueBall.y - Math.sin(aimAngle) * stickDistance
          );
          ctx.lineTo(
            cueBall.x - Math.cos(aimAngle) * (stickDistance + 100),
            cueBall.y - Math.sin(aimAngle) * (stickDistance + 100)
          );
          ctx.stroke();
        }
      }
    }
  };

  const resetGame = (): void => {
    setGameState('setup');
    setCurrentPlayer(1);
    setPlayers([
      { id: 1, name: 'Player 1', type: null, score: 0 },
      { id: 2, name: gameMode === 'bot' ? 'AI Bot' : 'Player 2', type: null, score: 0 }
    ]);
    setWinner(null);
    setIsDragging(false);
    setPower(0);
    setIsThinking(false);
    initializeGame();
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 space-y-4">
      {/* Game Mode Selection */}
      {gameState === 'setup' && (
        <div className="text-center mb-6">
          <div className="flex justify-center gap-4 mb-4">
            <Button 
              onClick={() => setGameMode('friend')}
              variant={gameMode === 'friend' ? 'default' : 'outline'}
              className="flex items-center gap-2"
            >
              <User className="w-4 h-4" />
              vs Friend
            </Button>
            <Button 
              onClick={() => setGameMode('bot')}
              variant={gameMode === 'bot' ? 'default' : 'outline'}
              className="flex items-center gap-2"
            >
              <Bot className="w-4 h-4" />
              vs AI Bot
            </Button>
          </div>
          <Button 
            onClick={() => {
              setPlayers([
                { id: 1, name: 'Player 1', type: null, score: 0 },
                { id: 2, name: gameMode === 'bot' ? 'AI Bot' : 'Player 2', type: null, score: 0 }
              ]);
              setGameState('aiming');
            }}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            Start Game
          </Button>
        </div>
      )}

      {/* Game Stats */}
      <div className="flex justify-between items-center">
        <div className="flex gap-4">
          {players.map(player => (
            <Card key={player.id} className={`p-3 ${currentPlayer === player.id ? 'ring-2 ring-blue-500' : ''}`}>
              <div className="font-semibold flex items-center gap-2">
                {player.id === 2 && gameMode === 'bot' && <Bot className="w-4 h-4" />}
                {player.name}
                {isThinking && currentPlayer === 2 && gameMode === 'bot' && (
                  <span className="text-sm text-blue-600">🤖 Thinking...</span>
                )}
              </div>
              <div className="text-sm text-gray-600">
                {player.type ? `${player.type}s` : 'Unassigned'}
              </div>
              <div className="text-lg font-bold">{player.score}</div>
            </Card>
          ))}
        </div>
        <Button onClick={resetGame} variant="outline">
          New Game
        </Button>
      </div>

      {/* Game Status */}
      <div className="text-center">
        <Badge variant={gameState === 'aiming' ? 'default' : 'secondary'} className="text-lg py-2 px-4">
          {gameState === 'aiming' ? 
            (isThinking && currentPlayer === 2 && gameMode === 'bot' ? 
              'AI Bot is thinking...' : 
              `${players.find(p => p.id === currentPlayer)?.name}'s Turn - ${gameMode === 'friend' && currentPlayer === 1 ? 'Click & Drag to Aim' : 'Aim & Shoot'}`
            ) :
           gameState === 'shooting' ? 'Balls in Motion...' :
           gameState === 'gameOver' ? `Game Over - ${players.find(p => p.id === winner)?.name} Wins!` :
           'Choose Game Mode'
          }
        </Badge>
      </div>

      {/* Game Canvas */}
      <div className="flex justify-center">
        <div className="border-4 border-gray-300 rounded-lg overflow-hidden shadow-lg">
          <canvas
            ref={canvasRef}
            width={TABLE_WIDTH}
            height={TABLE_HEIGHT}
            onMouseDown={handleCanvasMouseDown}
            onMouseMove={handleCanvasMouseMove}
            onMouseUp={handleCanvasMouseUp}
            className="cursor-crosshair"
          />
        </div>
      </div>

      {/* Power Display */}
      {gameState === 'aiming' && !isThinking && (
        <div className="flex justify-center">
          <div className="flex items-center gap-4 bg-gray-100 p-3 rounded-lg">
            <label className="text-sm font-medium">Power:</label>
            <div className="w-32 bg-gray-300 rounded-full h-2">
              <div 
                className="bg-green-500 h-2 rounded-full transition-all duration-100" 
                style={{ width: `${power}%` }}
              />
            </div>
            <span className="text-sm w-8">{Math.round(power)}%</span>
          </div>
        </div>
      )}

      {/* Rules */}
      <div className="text-center text-sm text-gray-600 space-y-2">
        <p><strong>Instructions:</strong> {
          gameMode === 'friend' && currentPlayer === 1 ? 
            'Click and drag from the cue ball to aim and set power, release to shoot!' :
            'Use mouse to aim at target balls'
        }</p>
        <p>Pot your assigned balls (solids or stripes), then pot the 8-ball to win.</p>
        {gameMode === 'bot' && <p>🤖 AI Bot will automatically play as Player 2</p>}
      </div>
    </div>
  );
};

export default EightBallPoolGame;