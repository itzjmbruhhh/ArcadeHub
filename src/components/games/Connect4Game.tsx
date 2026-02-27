'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { User, Bot } from 'lucide-react';

interface Player {
  id: number;
  name: string;
  color: string;
  emoji: string;
  wins: number;
}

type CellState = 'empty' | 'player1' | 'player2';

interface GameState {
  board: CellState[][];
  currentPlayer: number;
  winner: number | null;
  gameOver: boolean;
  winningCells: { row: number; col: number }[];
  isDraw: boolean;
}

const ROWS = 6;
const COLS = 7;

const Connect4Game: React.FC = () => {
  const [players] = useState<Player[]>([
    { id: 1, name: 'Player 1', color: '#ef4444', emoji: '🔴', wins: 0 },
    { id: 2, name: 'Player 2', color: '#facc15', emoji: '🟡', wins: 0 }
  ]);

  const [gameState, setGameState] = useState<GameState>({
    board: Array(ROWS).fill(null).map(() => Array(COLS).fill('empty')),
    currentPlayer: 1,
    winner: null,
    gameOver: false,
    winningCells: [],
    isDraw: false
  });

  const [hoveredColumn, setHoveredColumn] = useState<number | null>(null);
  const [isDropping, setIsDropping] = useState<boolean>(false);
  const [playerWins, setPlayerWins] = useState<{ player1: number; player2: number }>({ 
    player1: 0, 
    player2: 0 
  });
  const [gameMode, setGameMode] = useState<'friend' | 'bot'>('friend');
  const [isThinking, setIsThinking] = useState<boolean>(false);

  useEffect(() => {
    if (gameState.winner) {
      setPlayerWins(prev => ({
        ...prev,
        [`player${gameState.winner}`]: prev[`player${gameState.winner}` as keyof typeof prev] + 1
      }));
    }
  }, [gameState.winner]);

  // AI Bot Logic
  useEffect(() => {
    if (gameMode === 'bot' && gameState.currentPlayer === 2 && !gameState.gameOver && !isDropping) {
      setIsThinking(true);
      const timer = setTimeout(() => {
        makeAIMove();
        setIsThinking(false);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [gameState.currentPlayer, gameState.gameOver, gameMode, gameState.board]);

  const makeAIMove = (): void => {
    const availableColumns = [];
    for (let col = 0; col < COLS; col++) {
      if (getLowestEmptyRow(col) !== -1) {
        availableColumns.push(col);
      }
    }

    if (availableColumns.length === 0) return;

    let bestColumn = -1;
    let bestScore = -Infinity;

    // AI Strategy: 1. Win if possible, 2. Block opponent win, 3. Center preference, 4. Random
    for (const col of availableColumns) {
      const row = getLowestEmptyRow(col);
      if (row === -1) continue;

      // Simulate move
      const newBoard = gameState.board.map(row => [...row]);
      newBoard[row][col] = 'player2';

      let score = 0;

      // Check if this move wins
      const { isWin } = checkWin(newBoard, row, col, 'player2');
      if (isWin) {
        score += 1000; // Winning move
      } else {
        // Check if this move blocks opponent win
        newBoard[row][col] = 'player1';
        const { isWin: opponentWin } = checkWin(newBoard, row, col, 'player1');
        if (opponentWin) {
          score += 500; // Blocking move
        }

        // Center preference
        const centerCol = Math.floor(COLS / 2);
        score += (centerCol - Math.abs(col - centerCol)) * 10;

        // Height preference (lower is better for building)
        score += (ROWS - row) * 5;
      }

      // Add randomness
      score += Math.random() * 10;

      if (score > bestScore) {
        bestScore = score;
        bestColumn = col;
      }
    }

    if (bestColumn !== -1) {
      dropPiece(bestColumn);
    }
  };

  const initializeBoard = (): void => {
    setGameState({
      board: Array(ROWS).fill(null).map(() => Array(COLS).fill('empty')),
      currentPlayer: 1,
      winner: null,
      gameOver: false,
      winningCells: [],
      isDraw: false
    });
    setHoveredColumn(null);
    setIsDropping(false);
  };

  const getLowestEmptyRow = (col: number): number => {
    for (let row = ROWS - 1; row >= 0; row--) {
      if (gameState.board[row][col] === 'empty') {
        return row;
      }
    }
    return -1;
  };

  const checkWin = (board: CellState[][], row: number, col: number, player: CellState): { isWin: boolean; winningCells: { row: number; col: number }[] } => {
    const directions = [
      [0, 1],   // Horizontal
      [1, 0],   // Vertical
      [1, 1],   // Diagonal /
      [1, -1]   // Diagonal \
    ];

    for (const [dRow, dCol] of directions) {
      const cells: { row: number; col: number }[] = [{ row, col }];
      
      // Check in positive direction
      for (let i = 1; i < 4; i++) {
        const newRow = row + dRow * i;
        const newCol = col + dCol * i;
        if (newRow >= 0 && newRow < ROWS && newCol >= 0 && newCol < COLS && board[newRow][newCol] === player) {
          cells.push({ row: newRow, col: newCol });
        } else {
          break;
        }
      }
      
      // Check in negative direction
      for (let i = 1; i < 4; i++) {
        const newRow = row - dRow * i;
        const newCol = col - dCol * i;
        if (newRow >= 0 && newRow < ROWS && newCol >= 0 && newCol < COLS && board[newRow][newCol] === player) {
          cells.unshift({ row: newRow, col: newCol });
        } else {
          break;
        }
      }
      
      if (cells.length >= 4) {
        return { isWin: true, winningCells: cells.slice(0, 4) };
      }
    }
    
    return { isWin: false, winningCells: [] };
  };

  const checkDraw = (board: CellState[][]): boolean => {
    return board[0].every(cell => cell !== 'empty');
  };

  const dropPiece = async (col: number): Promise<void> => {
    if (gameState.gameOver || isDropping) return;

    const row = getLowestEmptyRow(col);
    if (row === -1) return; // Column is full

    setIsDropping(true);
    
    // Simulate piece dropping animation
    setTimeout(() => {
      const newBoard = gameState.board.map(row => [...row]);
      const playerState: CellState = `player${gameState.currentPlayer}` as CellState;
      newBoard[row][col] = playerState;

      const { isWin, winningCells } = checkWin(newBoard, row, col, playerState);
      const isDraw = !isWin && checkDraw(newBoard);

      setGameState(prev => ({
        ...prev,
        board: newBoard,
        currentPlayer: isWin || isDraw ? prev.currentPlayer : (prev.currentPlayer === 1 ? 2 : 1),
        winner: isWin ? prev.currentPlayer : null,
        gameOver: isWin || isDraw,
        winningCells: winningCells,
        isDraw: isDraw
      }));

      setIsDropping(false);
    }, 300);
  };

  const handleColumnClick = (col: number): void => {
    if (gameMode === 'bot' && gameState.currentPlayer === 2) return;
    dropPiece(col);
  };

  const handleColumnHover = (col: number | null): void => {
    if (!gameState.gameOver && !isDropping && !(gameMode === 'bot' && gameState.currentPlayer === 2)) {
      setHoveredColumn(col);
    }
  };

  const getCellColor = (cell: CellState, row: number, col: number): string => {
    const isWinningCell = gameState.winningCells.some(wCell => wCell.row === row && wCell.col === col);
    
    if (cell === 'player1') {
      return isWinningCell ? '#dc2626' : '#ef4444'; // Darker red for winning cells
    } else if (cell === 'player2') {
      return isWinningCell ? '#d97706' : '#facc15'; // Darker yellow for winning cells
    }
    return '#f8fafc'; // Empty cell
  };

  const getCellEmoji = (cell: CellState): string => {
    if (cell === 'player1') return '🔴';
    if (cell === 'player2') return '🟡';
    return '';
  };

  const resetGame = (): void => {
    initializeBoard();
  };

  const resetStats = (): void => {
    setPlayerWins({ player1: 0, player2: 0 });
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 space-y-6">
      {/* Game Mode Selection */}
      {playerWins.player1 === 0 && playerWins.player2 === 0 && !gameState.gameOver && (
        <div className="text-center mb-6">
          <div className="flex justify-center gap-4">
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
        </div>
      )}

      {/* Game Status */}
      <div className="text-center space-y-4">
        <Badge 
          variant={gameState.gameOver ? 'secondary' : 'default'} 
          className="text-lg py-2 px-4"
        >
          {gameState.gameOver ? 
            (gameState.isDraw ? 
              "It's a Draw! 🤝" : 
              `🎉 ${gameState.winner === 1 ? 'Player 1' : (gameMode === 'bot' ? 'AI Bot' : 'Player 2')} Wins!`
            ) :
            (isThinking && gameMode === 'bot' && gameState.currentPlayer === 2 ? 
              '🤖 AI Bot is thinking...' :
              `${gameState.currentPlayer === 1 ? 'Player 1' : (gameMode === 'bot' ? 'AI Bot' : 'Player 2')}'s Turn`
            )
          }
        </Badge>

        {/* Score Display */}
        <div className="flex justify-center gap-8">
          {players.map(player => (
            <Card key={player.id} className={`min-w-32 ${gameState.currentPlayer === player.id && !gameState.gameOver ? 'ring-2 ring-blue-500' : ''}`}>
              <CardHeader className="pb-2">
                <CardTitle className="text-center text-lg flex items-center justify-center gap-2">
                  <span>{player.emoji}</span>
                  <span>{player.id === 1 ? player.name : (gameMode === 'bot' ? 'AI Bot' : player.name)}</span>
                  {player.id === 2 && gameMode === 'bot' && <Bot className="w-4 h-4" />}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="text-2xl font-bold">{playerWins[`player${player.id}` as keyof typeof playerWins]}</div>
                  <div className="text-sm text-gray-600">wins</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Game Board */}
      <div className="flex justify-center">
        <div className="bg-blue-600 p-4 rounded-2xl shadow-2xl">
          <div className="grid grid-cols-7 gap-2">
            {/* Column hover indicators */}
            {!gameState.gameOver && Array(COLS).fill(null).map((_, col) => (
              <div 
                key={`hover-${col}`}
                className="h-8 flex items-center justify-center cursor-pointer hover:bg-blue-500 rounded-full transition-colors"
                onClick={() => handleColumnClick(col)}
                onMouseEnter={() => handleColumnHover(col)}
                onMouseLeave={() => handleColumnHover(null)}
              >
                {hoveredColumn === col && getLowestEmptyRow(col) !== -1 && !(gameMode === 'bot' && gameState.currentPlayer === 2) && (
                  <div className="text-2xl animate-bounce">
                    {gameState.currentPlayer === 1 ? '🔴' : '🟡'}
                  </div>
                )}
              </div>
            ))}

            {/* Game board cells */}
            {gameState.board.map((row, rowIndex) =>
              row.map((cell, colIndex) => (
                <button
                  key={`${rowIndex}-${colIndex}`}
                  className={`
                    w-12 h-12 rounded-full border-2 border-blue-700 text-xl font-bold 
                    transition-all duration-300 transform hover:scale-105
                    ${gameState.winningCells.some(wCell => wCell.row === rowIndex && wCell.col === colIndex) ? 'animate-pulse shadow-lg' : ''}
                  `}
                  style={{ backgroundColor: getCellColor(cell, rowIndex, colIndex) }}
                  onClick={() => handleColumnClick(colIndex)}
                  onMouseEnter={() => handleColumnHover(colIndex)}
                  onMouseLeave={() => handleColumnHover(null)}
                  disabled={gameState.gameOver || isDropping || getLowestEmptyRow(colIndex) === -1 || (gameMode === 'bot' && gameState.currentPlayer === 2)}
                >
                  {getCellEmoji(cell)}
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-center gap-4">
        <Button onClick={resetGame} variant="outline">
          New Game
        </Button>
        <Button onClick={resetStats} variant="ghost" size="sm">
          Reset Score
        </Button>
      </div>

      {/* Instructions */}
      <div className="text-center text-sm text-gray-600 space-y-2 max-w-2xl mx-auto">
        <p><strong>How to Play:</strong> Click on any column to drop your disc.</p>
        <p>Connect four discs in a row (horizontally, vertically, or diagonally) to win!</p>
        {gameMode === 'bot' && (
          <p className="text-blue-600">🤖 AI Bot uses strategic thinking - analyzes winning moves, blocks your wins, and prefers center positions!</p>
        )}
        {isDropping && (
          <p className="text-blue-600 font-medium animate-pulse">Dropping piece...</p>
        )}
      </div>

      {/* Game Over Actions */}
      {gameState.gameOver && (
        <div className="text-center space-y-4">
          <div className="text-lg font-semibold">
            {gameState.isDraw ? (
              "Good game! Try again to break the tie! 🎲"
            ) : (
              `Congratulations ${gameState.winner === 1 ? 'Player 1' : (gameMode === 'bot' ? 'AI Bot' : 'Player 2')}! 🎉`
            )}
          </div>
          <Button 
            onClick={resetGame}
            className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6"
          >
            Play Again
          </Button>
        </div>
      )}
    </div>
  );
};

export default Connect4Game;