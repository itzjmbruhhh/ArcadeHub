'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { RotateCcw, User, Bot } from 'lucide-react';

type Player = 'X' | 'O' | null;
type Board = Player[];

const TicTacToeGame: React.FC = () => {
  const [board, setBoard] = useState<Board>(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState<'X' | 'O'>('X');
  const [winner, setWinner] = useState<Player | 'tie' | null>(null);
  const [gameStats, setGameStats] = useState({ xWins: 0, oWins: 0, ties: 0 });
  const [winningLine, setWinningLine] = useState<number[]>([]);
  const [gameMode, setGameMode] = useState<'friend' | 'bot'>('friend');
  const [isThinking, setIsThinking] = useState<boolean>(false);

  const winningCombinations = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6] // diagonals
  ];

  // AI Bot Logic
  useEffect(() => {
    if (gameMode === 'bot' && currentPlayer === 'O' && !winner) {
      setIsThinking(true);
      const timer = setTimeout(() => {
        makeAIMove();
        setIsThinking(false);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [currentPlayer, winner, gameMode, board]);

  const makeAIMove = (): void => {
    const availableMoves = board.map((cell, index) => cell === null ? index : -1).filter(index => index !== -1);
    
    if (availableMoves.length === 0) return;

    // AI Strategy: 1. Win if possible, 2. Block opponent win, 3. Take center, 4. Take corner, 5. Random
    let move = -1;

    // Try to win
    move = findWinningMove('O');
    if (move === -1) {
      // Try to block opponent win
      move = findWinningMove('X');
    }
    if (move === -1) {
      // Take center if available
      if (board[4] === null) move = 4;
    }
    if (move === -1) {
      // Take corners
      const corners = [0, 2, 6, 8].filter(index => board[index] === null);
      if (corners.length > 0) {
        move = corners[Math.floor(Math.random() * corners.length)];
      }
    }
    if (move === -1) {
      // Random move
      move = availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }

    if (move !== -1) {
      handleCellClick(move);
    }
  };

  const findWinningMove = (player: 'X' | 'O'): number => {
    for (const combination of winningCombinations) {
      const [a, b, c] = combination;
      const cells = [board[a], board[b], board[c]];
      const playerCount = cells.filter(cell => cell === player).length;
      const emptyCount = cells.filter(cell => cell === null).length;
      
      if (playerCount === 2 && emptyCount === 1) {
        if (board[a] === null) return a;
        if (board[b] === null) return b;
        if (board[c] === null) return c;
      }
    }
    return -1;
  };

  const checkWinner = (newBoard: Board): { winner: Player | 'tie' | null; line: number[] } => {
    for (const combination of winningCombinations) {
      const [a, b, c] = combination;
      if (newBoard[a] && newBoard[a] === newBoard[b] && newBoard[a] === newBoard[c]) {
        return { winner: newBoard[a], line: combination };
      }
    }

    if (newBoard.every(cell => cell !== null)) {
      return { winner: 'tie', line: [] };
    }

    return { winner: null, line: [] };
  };

  const handleCellClick = (index: number): void => {
    if (board[index] || winner || (gameMode === 'bot' && currentPlayer === 'O')) return;

    const newBoard = [...board];
    newBoard[index] = currentPlayer;
    
    const result = checkWinner(newBoard);
    
    setBoard(newBoard);
    setWinner(result.winner);
    setWinningLine(result.line);

    if (result.winner) {
      setGameStats(prev => ({
        ...prev,
        xWins: result.winner === 'X' ? prev.xWins + 1 : prev.xWins,
        oWins: result.winner === 'O' ? prev.oWins + 1 : prev.oWins,
        ties: result.winner === 'tie' ? prev.ties + 1 : prev.ties,
      }));
    } else {
      setCurrentPlayer(currentPlayer === 'X' ? 'O' : 'X');
    }
  };

  const resetGame = (): void => {
    setBoard(Array(9).fill(null));
    setCurrentPlayer('X');
    setWinner(null);
    setWinningLine([]);
    setIsThinking(false);
  };

  const resetStats = (): void => {
    setGameStats({ xWins: 0, oWins: 0, ties: 0 });
    resetGame();
  };

  const getCellClass = (index: number): string => {
    const baseClass = 'w-20 h-20 md:w-24 md:h-24 text-3xl md:text-4xl font-bold border-2 border-gray-300 hover:border-purple-400 transition-all duration-200 rounded-lg';
    const isWinningCell = winningLine.includes(index);
    const isEmpty = !board[index];
    
    if (isWinningCell) {
      return `${baseClass} bg-green-100 border-green-400 text-green-700`;
    }
    
    if (isEmpty && !winner) {
      return `${baseClass} hover:bg-purple-50 cursor-pointer animate-pulse`;
    }
    
    return `${baseClass} ${board[index] === 'X' ? 'text-blue-600' : 'text-red-600'}`;
  };

  const getPlayerSymbol = (player: 'X' | 'O'): string => {
    return player === 'X' ? '❌' : '⭕';
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6">
      {/* Game Mode Selection */}
      {!winner && board.every(cell => cell === null) && (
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
      <div className="text-center mb-6">
        {winner ? (
          <div className="animate__animated animate__bounceIn">
            {winner === 'tie' ? (
              <div className="text-2xl font-bold text-gray-700">
                🤝 It's a Tie!
              </div>
            ) : (
              <div className="text-2xl font-bold">
                🎉 {gameMode === 'bot' && winner === 'O' ? 'AI Bot' : `Player ${winner}`} <span className={winner === 'X' ? 'text-blue-600' : 'text-red-600'}>
                  {getPlayerSymbol(winner)}
                </span> Wins!
              </div>
            )}
          </div>
        ) : (
          <div className="text-xl font-semibold text-gray-700">
            Current Player: <span className={currentPlayer === 'X' ? 'text-blue-600' : 'text-red-600'}>
              {gameMode === 'bot' && currentPlayer === 'O' ? (
                <>🤖 AI Bot {getPlayerSymbol(currentPlayer)}</>
              ) : (
                getPlayerSymbol(currentPlayer)
              )}
            </span>
            {isThinking && gameMode === 'bot' && currentPlayer === 'O' && (
              <div className="text-sm text-blue-600 mt-1">🤖 AI is thinking...</div>
            )}
          </div>
        )}
      </div>

      {/* Game Board */}
      <Card className="p-6 bg-white/90 backdrop-blur-sm shadow-lg mb-6">
        <div className="grid grid-cols-3 gap-3 justify-items-center">
          {board.map((cell, index) => (
            <Button
              key={index}
              variant="outline"
              className={getCellClass(index)}
              onClick={() => handleCellClick(index)}
              disabled={!!cell || !!winner || (gameMode === 'bot' && currentPlayer === 'O')}
            >
              {cell && getPlayerSymbol(cell)}
            </Button>
          ))}
        </div>
      </Card>

      {/* Game Controls */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-6">
        <Button 
          onClick={resetGame}
          className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
        >
          <RotateCcw className="w-4 h-4" />
          New Game
        </Button>
        <Button 
          onClick={resetStats}
          variant="outline"
          className="border-red-300 text-red-600 hover:bg-red-50 hover:border-red-400"
        >
          Reset All Stats
        </Button>
      </div>

      {/* Score Board */}
      <Card className="p-4 bg-gradient-to-r from-blue-50 to-red-50 border-0 shadow-lg">
        <h3 className="text-lg font-bold text-center mb-4">Score Board</h3>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-blue-600">❌</div>
            <div className="text-sm text-gray-600">Player X</div>
            <Badge className="bg-blue-100 text-blue-700 mt-1">
              {gameStats.xWins} wins
            </Badge>
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-500">🤝</div>
            <div className="text-sm text-gray-600">Ties</div>
            <Badge className="bg-gray-100 text-gray-700 mt-1">
              {gameStats.ties} ties
            </Badge>
          </div>
          <div>
            <div className="text-2xl font-bold text-red-600">⭕</div>
            <div className="text-sm text-gray-600">
              {gameMode === 'bot' ? 'AI Bot' : 'Player O'}
            </div>
            <Badge className="bg-red-100 text-red-700 mt-1">
              {gameStats.oWins} wins
            </Badge>
          </div>
        </div>
      </Card>

      {/* Game Tips */}
      <div className="mt-6 text-sm text-gray-600 text-center">
        <p className="mb-2">💡 <strong>Strategy Tips:</strong></p>
        <ul className="space-y-1">
          <li>• Control the center square for maximum winning chances</li>
          <li>• Always block your opponent if they have two in a row</li>
          <li>• Try to create multiple winning opportunities</li>
          {gameMode === 'bot' && <li>• 🤖 AI Bot uses strategic thinking - good luck!</li>}
        </ul>
      </div>
    </div>
  );
};

export default TicTacToeGame;