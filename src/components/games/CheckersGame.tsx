'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { RotateCcw, Crown, User, Bot } from 'lucide-react';

type Player = 'red' | 'black';
type PieceType = 'regular' | 'king';

interface Piece {
  player: Player;
  type: PieceType;
}

type Board = (Piece | null)[][];
type Position = { row: number; col: number };

const CheckersGame: React.FC = () => {
  const [board, setBoard] = useState<Board>(initializeBoard);
  const [currentPlayer, setCurrentPlayer] = useState<Player>('red');
  const [selectedPiece, setSelectedPiece] = useState<Position | null>(null);
  const [validMoves, setValidMoves] = useState<Position[]>([]);
  const [winner, setWinner] = useState<Player | null>(null);
  const [gameStats, setGameStats] = useState({ redWins: 0, blackWins: 0 });
  const [capturedPieces, setCapturedPieces] = useState({ red: 0, black: 0 });
  const [gameMode, setGameMode] = useState<'friend' | 'bot'>('friend');
  const [isThinking, setIsThinking] = useState<boolean>(false);

  function initializeBoard(): Board {
    const board: Board = Array(8).fill(null).map(() => Array(8).fill(null));
    
    // Place black pieces (top)
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 8; col++) {
        if ((row + col) % 2 === 1) {
          board[row][col] = { player: 'black', type: 'regular' };
        }
      }
    }
    
    // Place red pieces (bottom)
    for (let row = 5; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        if ((row + col) % 2 === 1) {
          board[row][col] = { player: 'red', type: 'regular' };
        }
      }
    }
    
    return board;
  }

  // AI Bot Logic
  useEffect(() => {
    if (gameMode === 'bot' && currentPlayer === 'black' && !winner) {
      setIsThinking(true);
      const timer = setTimeout(() => {
        makeAIMove();
        setIsThinking(false);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [currentPlayer, winner, gameMode, board]);

  const makeAIMove = (): void => {
    const allMoves: { from: Position; to: Position; score: number }[] = [];
    
    // Get all possible moves for black
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece && piece.player === 'black') {
          const moves = getValidMovesForPlayer(board, row, col, 'black');
          moves.forEach(move => {
            const score = evaluateMove(board, { row, col }, move);
            allMoves.push({ from: { row, col }, to: move, score });
          });
        }
      }
    }
    
    if (allMoves.length > 0) {
      // Prioritize captures and strategic moves
      allMoves.sort((a, b) => b.score - a.score);
      const topMoves = allMoves.slice(0, Math.min(3, allMoves.length));
      const selectedMove = topMoves[Math.floor(Math.random() * topMoves.length)];
      
      setSelectedPiece(selectedMove.from);
      setValidMoves([selectedMove.to]);
      
      setTimeout(() => {
        makeMove(selectedMove.from, selectedMove.to);
        setSelectedPiece(null);
        setValidMoves([]);
      }, 300);
    }
  };

  const evaluateMove = (board: Board, from: Position, to: Position): number => {
    let score = 0;
    
    // Capture bonus
    const deltaRow = to.row - from.row;
    if (Math.abs(deltaRow) === 2) {
      score += 10; // Capture is valuable
    }
    
    // King promotion bonus
    if (to.row === 7) {
      score += 5;
    }
    
    // Forward movement bonus
    if (deltaRow > 0) {
      score += 1;
    }
    
    // Center control
    if (to.row >= 2 && to.row <= 5 && to.col >= 2 && to.col <= 5) {
      score += 2;
    }
    
    // Random factor
    score += Math.random() * 0.5;
    
    return score;
  };

  const isValidPosition = (row: number, col: number): boolean => {
    return row >= 0 && row < 8 && col >= 0 && col < 8;
  };

  const getValidMoves = (fromRow: number, fromCol: number): Position[] => {
    const piece = board[fromRow][fromCol];
    if (!piece || piece.player !== currentPlayer) return [];

    const moves: Position[] = [];
    const directions: number[][] = [];

    if (piece.type === 'king') {
      directions.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
    } else if (piece.player === 'red') {
      directions.push([-1, -1], [-1, 1]); // Red moves up
    } else {
      directions.push([1, -1], [1, 1]); // Black moves down
    }

    for (const [deltaRow, deltaCol] of directions) {
      const newRow = fromRow + deltaRow;
      const newCol = fromCol + deltaCol;

      if (isValidPosition(newRow, newCol)) {
        if (!board[newRow][newCol]) {
          // Regular move
          moves.push({ row: newRow, col: newCol });
        } else if (board[newRow][newCol]?.player !== piece.player) {
          // Capture move
          const jumpRow = newRow + deltaRow;
          const jumpCol = newCol + deltaCol;
          if (isValidPosition(jumpRow, jumpCol) && !board[jumpRow][jumpCol]) {
            moves.push({ row: jumpRow, col: jumpCol });
          }
        }
      }
    }

    return moves;
  };

  const getValidMovesForPlayer = (board: Board, row: number, col: number, player: Player): Position[] => {
    const piece = board[row][col];
    if (!piece || piece.player !== player) return [];

    const moves: Position[] = [];
    const directions: number[][] = [];

    if (piece.type === 'king') {
      directions.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
    } else if (piece.player === 'red') {
      directions.push([-1, -1], [-1, 1]);
    } else {
      directions.push([1, -1], [1, 1]);
    }

    for (const [deltaRow, deltaCol] of directions) {
      const newRow = row + deltaRow;
      const newCol = col + deltaCol;

      if (isValidPosition(newRow, newCol)) {
        if (!board[newRow][newCol]) {
          moves.push({ row: newRow, col: newCol });
        } else if (board[newRow][newCol]?.player !== piece.player) {
          const jumpRow = newRow + deltaRow;
          const jumpCol = newCol + deltaCol;
          if (isValidPosition(jumpRow, jumpCol) && !board[jumpRow][jumpCol]) {
            moves.push({ row: jumpRow, col: jumpCol });
          }
        }
      }
    }

    return moves;
  };

  const handleSquareClick = (row: number, col: number): void => {
    if (winner || (gameMode === 'bot' && currentPlayer === 'black')) return;

    const piece = board[row][col];

    if (selectedPiece) {
      // Try to move
      const isValidMove = validMoves.some(move => move.row === row && move.col === col);
      
      if (isValidMove) {
        makeMove(selectedPiece, { row, col });
      }
      
      setSelectedPiece(null);
      setValidMoves([]);
    } else if (piece && piece.player === currentPlayer) {
      // Select piece
      setSelectedPiece({ row, col });
      setValidMoves(getValidMoves(row, col));
    }
  };

  const makeMove = (from: Position, to: Position): void => {
    const newBoard = board.map(row => [...row]);
    const piece = newBoard[from.row][from.col];
    
    if (!piece) return;

    // Move piece
    newBoard[to.row][to.col] = piece;
    newBoard[from.row][from.col] = null;

    // Check for capture
    const deltaRow = to.row - from.row;
    const deltaCol = to.col - from.col;
    
    if (Math.abs(deltaRow) === 2) {
      // This was a capture move
      const capturedRow = from.row + deltaRow / 2;
      const capturedCol = from.col + deltaCol / 2;
      const capturedPiece = newBoard[capturedRow][capturedCol];
      
      if (capturedPiece) {
        newBoard[capturedRow][capturedCol] = null;
        setCapturedPieces(prev => ({
          ...prev,
          [capturedPiece.player === 'red' ? 'red' : 'black']: prev[capturedPiece.player === 'red' ? 'red' : 'black'] + 1
        }));
      }
    }

    // Check for king promotion
    if (piece.type === 'regular') {
      if ((piece.player === 'red' && to.row === 0) || 
          (piece.player === 'black' && to.row === 7)) {
        newBoard[to.row][to.col] = { ...piece, type: 'king' };
      }
    }

    setBoard(newBoard);
    
    // Check for winner
    const winner = checkWinner(newBoard);
    if (winner) {
      setWinner(winner);
      setGameStats(prev => ({
        ...prev,
        [winner + 'Wins']: prev[winner + 'Wins' as keyof typeof prev] + 1
      }));
    } else {
      setCurrentPlayer(currentPlayer === 'red' ? 'black' : 'red');
    }
  };

  const checkWinner = (board: Board): Player | null => {
    let redCount = 0;
    let blackCount = 0;
    let redCanMove = false;
    let blackCanMove = false;

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece) {
          if (piece.player === 'red') {
            redCount++;
            if (!redCanMove && getValidMovesForPlayer(board, row, col, 'red').length > 0) {
              redCanMove = true;
            }
          } else {
            blackCount++;
            if (!blackCanMove && getValidMovesForPlayer(board, row, col, 'black').length > 0) {
              blackCanMove = true;
            }
          }
        }
      }
    }

    if (redCount === 0 || !redCanMove) return 'black';
    if (blackCount === 0 || !blackCanMove) return 'red';
    return null;
  };

  const resetGame = (): void => {
    setBoard(initializeBoard());
    setCurrentPlayer('red');
    setSelectedPiece(null);
    setValidMoves([]);
    setWinner(null);
    setCapturedPieces({ red: 0, black: 0 });
    setIsThinking(false);
  };

  const resetStats = (): void => {
    setGameStats({ redWins: 0, blackWins: 0 });
    resetGame();
  };

  const getSquareClass = (row: number, col: number): string => {
    const isDark = (row + col) % 2 === 1;
    const isSelected = selectedPiece?.row === row && selectedPiece?.col === col;
    const isValidMove = validMoves.some(move => move.row === row && move.col === col);
    
    let className = 'w-12 h-12 md:w-14 md:h-14 border flex items-center justify-center text-2xl cursor-pointer transition-all duration-200';
    
    if (isDark) {
      className += ' bg-amber-800 border-amber-900';
      if (isSelected) {
        className += ' ring-4 ring-yellow-400';
      } else if (isValidMove) {
        className += ' ring-2 ring-green-400 animate-pulse';
      }
    } else {
      className += ' bg-amber-100 border-amber-200';
    }
    
    return className;
  };

  const getPieceDisplay = (piece: Piece): string => {
    if (piece.type === 'king') {
      return piece.player === 'red' ? '♔' : '♚';
    }
    return piece.player === 'red' ? '🔴' : '⚫';
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4">
      {/* Game Mode Selection */}
      {!winner && capturedPieces.red === 0 && capturedPieces.black === 0 && (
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
            <div className="text-2xl font-bold">
              🎉 <span className={winner === 'red' ? 'text-red-600' : 'text-gray-800'}>
                {winner === 'red' ? 'Red' : (gameMode === 'bot' ? 'AI Bot' : 'Black')}
              </span> Player Wins!
            </div>
          </div>
        ) : (
          <div className="text-xl font-semibold text-gray-700">
            Current Player: <span className={currentPlayer === 'red' ? 'text-red-600' : 'text-gray-800'}>
              {currentPlayer === 'red' ? '🔴 Red' : (gameMode === 'bot' ? '🤖 AI Bot' : '⚫ Black')}
            </span>
            {isThinking && gameMode === 'bot' && currentPlayer === 'black' && (
              <div className="text-sm text-blue-600 mt-1">🤖 AI is analyzing the board...</div>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Game Board */}
        <div className="lg:col-span-3">
          <Card className="p-4 bg-white/90 backdrop-blur-sm shadow-lg">
            <div className="grid grid-cols-8 gap-0 border-4 border-amber-900 rounded-lg overflow-hidden mx-auto w-fit">
              {board.map((row, rowIndex) =>
                row.map((piece, colIndex) => (
                  <div
                    key={`${rowIndex}-${colIndex}`}
                    className={getSquareClass(rowIndex, colIndex)}
                    onClick={() => handleSquareClick(rowIndex, colIndex)}
                  >
                    {piece && getPieceDisplay(piece)}
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>

        {/* Game Info Sidebar */}
        <div className="space-y-4">
          {/* Game Controls */}
          <Card className="p-4">
            <div className="space-y-3">
              <Button 
                onClick={resetGame}
                className="w-full flex items-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
              >
                <RotateCcw className="w-4 h-4" />
                New Game
              </Button>
              <Button 
                onClick={resetStats}
                variant="outline"
                className="w-full border-red-300 text-red-600 hover:bg-red-50"
              >
                Reset Stats
              </Button>
            </div>
          </Card>

          {/* Score Board */}
          <Card className="p-4">
            <h3 className="font-bold text-center mb-3 flex items-center justify-center gap-2">
              <Crown className="w-5 h-5" />
              Score Board
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🔴</span>
                  <span className="text-sm font-medium">Red</span>
                </div>
                <Badge className="bg-red-100 text-red-700">
                  {gameStats.redWins} wins
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{gameMode === 'bot' ? '🤖' : '⚫'}</span>
                  <span className="text-sm font-medium">
                    {gameMode === 'bot' ? 'AI Bot' : 'Black'}
                  </span>
                </div>
                <Badge className="bg-gray-100 text-gray-700">
                  {gameStats.blackWins} wins
                </Badge>
              </div>
            </div>
          </Card>

          {/* Captured Pieces */}
          <Card className="p-4">
            <h3 className="font-bold text-center mb-3">Captured</h3>
            <div className="space-y-2 text-center">
              <div>
                <div className="text-red-600 font-medium">Red Lost: {capturedPieces.red}</div>
              </div>
              <div>
                <div className="text-gray-800 font-medium">
                  {gameMode === 'bot' ? 'AI Bot' : 'Black'} Lost: {capturedPieces.black}
                </div>
              </div>
            </div>
          </Card>

          {/* Legend */}
          <Card className="p-4">
            <h3 className="font-bold text-center mb-3">Legend</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <span>🔴</span>
                <span>Red Piece</span>
              </div>
              <div className="flex items-center gap-2">
                <span>{gameMode === 'bot' ? '🤖' : '⚫'}</span>
                <span>{gameMode === 'bot' ? 'AI Bot' : 'Black'} Piece</span>
              </div>
              <div className="flex items-center gap-2">
                <span>♔</span>
                <span>Red King</span>
              </div>
              <div className="flex items-center gap-2">
                <span>♚</span>
                <span>{gameMode === 'bot' ? 'AI Bot' : 'Black'} King</span>
              </div>
              {gameMode === 'bot' && (
                <div className="text-xs text-blue-600 mt-2">
                  🤖 AI Bot uses strategic thinking and capture prioritization
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CheckersGame;