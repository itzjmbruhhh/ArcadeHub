'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Ship {
  id: string;
  name: string;
  size: number;
  positions: { x: number; y: number }[];
  hits: boolean[];
  sunk: boolean;
  orientation: 'horizontal' | 'vertical';
}

interface Cell {
  x: number;
  y: number;
  ship: string | null;
  hit: boolean;
  miss: boolean;
}

interface Player {
  id: number;
  name: string;
  grid: Cell[][];
  ships: Ship[];
  shipsPlaced: boolean;
}

interface AIState {
  mode: 'hunt' | 'target';
  lastHit: { x: number; y: number } | null;
  targetQueue: { x: number; y: number }[];
  hitPattern: { x: number; y: number }[];
}

const GRID_SIZE = 10;
const SHIPS = [
  { id: 'carrier', name: 'Carrier', size: 5 },
  { id: 'battleship', name: 'Battleship', size: 4 },
  { id: 'cruiser', name: 'Cruiser', size: 3 },
  { id: 'submarine', name: 'Submarine', size: 3 },
  { id: 'destroyer', name: 'Destroyer', size: 2 }
];

const WarshipsGame: React.FC = () => {
  const [gameState, setGameState] = useState<'setup' | 'playing' | 'gameOver'>('setup');
  const [currentPlayer, setCurrentPlayer] = useState<number>(1);
  const [players, setPlayers] = useState<Player[]>([]);
  const [winner, setWinner] = useState<number | null>(null);
  const [selectedShip, setSelectedShip] = useState<string | null>(null);
  const [shipOrientation, setShipOrientation] = useState<'horizontal' | 'vertical'>('horizontal');
  const [aiState, setAIState] = useState<AIState>({
    mode: 'hunt',
    lastHit: null,
    targetQueue: [],
    hitPattern: []
  });

  useEffect(() => {
    initializeGame();
  }, []);

  useEffect(() => {
    if (gameState === 'playing' && currentPlayer === 2) {
      const timer = setTimeout(() => {
        makeAIMove();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [gameState, currentPlayer]);

  const initializeGame = (): void => {
    const createEmptyGrid = (): Cell[][] => {
      return Array(GRID_SIZE).fill(null).map((_, y) =>
        Array(GRID_SIZE).fill(null).map((_, x) => ({
          x,
          y,
          ship: null,
          hit: false,
          miss: false
        }))
      );
    };

    const initialPlayers: Player[] = [
      {
        id: 1,
        name: 'You',
        grid: createEmptyGrid(),
        ships: [],
        shipsPlaced: false
      },
      {
        id: 2,
        name: 'AI Bot',
        grid: createEmptyGrid(),
        ships: [],
        shipsPlaced: false
      }
    ];

    setPlayers(initialPlayers);
    setGameState('setup');
    setCurrentPlayer(1);
    setWinner(null);
    setAIState({
      mode: 'hunt',
      lastHit: null,
      targetQueue: [],
      hitPattern: []
    });
  };

  const canPlaceShip = (ship: typeof SHIPS[0], x: number, y: number, orientation: 'horizontal' | 'vertical', grid: Cell[][]): boolean => {
    const positions: { x: number; y: number }[] = [];
    for (let i = 0; i < ship.size; i++) {
      const newX = orientation === 'horizontal' ? x + i : x;
      const newY = orientation === 'vertical' ? y + i : y;
      
      // Check bounds
      if (newX >= GRID_SIZE || newY >= GRID_SIZE || newX < 0 || newY < 0) return false;
      
      positions.push({ x: newX, y: newY });
    }

    // Check if positions are occupied
    for (const pos of positions) {
      if (grid[pos.y][pos.x].ship) return false;
    }

    return true;
  };

  const placeShip = (ship: typeof SHIPS[0], x: number, y: number, orientation: 'horizontal' | 'vertical', playerId: number): void => {
    const player = players.find(p => p.id === playerId);
    if (!player || !canPlaceShip(ship, x, y, orientation, player.grid)) return;

    const positions: { x: number; y: number }[] = [];
    for (let i = 0; i < ship.size; i++) {
      const newX = orientation === 'horizontal' ? x + i : x;
      const newY = orientation === 'vertical' ? y + i : y;
      positions.push({ x: newX, y: newY });
    }

    setPlayers(prev => prev.map(player => {
      if (player.id === playerId) {
        const newGrid = player.grid.map(row => [...row]);
        positions.forEach(pos => {
          newGrid[pos.y][pos.x].ship = ship.id;
        });

        const newShip: Ship = {
          id: ship.id,
          name: ship.name,
          size: ship.size,
          positions,
          hits: new Array(ship.size).fill(false),
          sunk: false,
          orientation
        };

        const updatedShips = [...player.ships, newShip];
        const allShipsPlaced = updatedShips.length === SHIPS.length;

        return {
          ...player,
          grid: newGrid,
          ships: updatedShips,
          shipsPlaced: allShipsPlaced
        };
      }
      return player;
    }));

    setSelectedShip(null);
    
    // Check if player finished placing ships
    const currentPlayerData = players.find(p => p.id === playerId);
    if (currentPlayerData && currentPlayerData.ships.length + 1 === SHIPS.length && playerId === 1) {
      // Player finished, now place AI ships and start game
      setTimeout(() => {
        placeAIShips();
      }, 500);
    }
  };

  const placeAIShips = (): void => {
    const aiPlayer = players.find(p => p.id === 2);
    if (!aiPlayer) return;

    const newGrid = aiPlayer.grid.map(row => [...row]);
    const aiShips: Ship[] = [];

    // Smart AI ship placement with some randomness
    const placedShips = [...SHIPS];
    
    for (const shipTemplate of placedShips) {
      let placed = false;
      let attempts = 0;
      
      while (!placed && attempts < 100) {
        const orientation = Math.random() < 0.5 ? 'horizontal' : 'vertical';
        const maxX = orientation === 'horizontal' ? GRID_SIZE - shipTemplate.size : GRID_SIZE;
        const maxY = orientation === 'vertical' ? GRID_SIZE - shipTemplate.size : GRID_SIZE;
        
        const x = Math.floor(Math.random() * maxX);
        const y = Math.floor(Math.random() * maxY);
        
        if (canPlaceShip(shipTemplate, x, y, orientation, newGrid)) {
          const positions: { x: number; y: number }[] = [];
          for (let i = 0; i < shipTemplate.size; i++) {
            const newX = orientation === 'horizontal' ? x + i : x;
            const newY = orientation === 'vertical' ? y + i : y;
            positions.push({ x: newX, y: newY });
            newGrid[newY][newX].ship = shipTemplate.id;
          }

          aiShips.push({
            id: shipTemplate.id,
            name: shipTemplate.name,
            size: shipTemplate.size,
            positions,
            hits: new Array(shipTemplate.size).fill(false),
            sunk: false,
            orientation
          });
          
          placed = true;
        }
        attempts++;
      }
    }

    setPlayers(prev => prev.map(player => {
      if (player.id === 2) {
        return {
          ...player,
          grid: newGrid,
          ships: aiShips,
          shipsPlaced: true
        };
      }
      return player;
    }));

    setGameState('playing');
    setCurrentPlayer(1);
  };

  const makeAIMove = (): void => {
    const humanPlayer = players.find(p => p.id === 1);
    if (!humanPlayer) return;

    let targetX: number, targetY: number;

    if (aiState.mode === 'target' && aiState.targetQueue.length > 0) {
      // Target mode: continue attacking around known hits
      const target = aiState.targetQueue.shift()!;
      targetX = target.x;
      targetY = target.y;
    } else {
      // Hunt mode: look for new ships
      let attempts = 0;
      do {
        targetX = Math.floor(Math.random() * GRID_SIZE);
        targetY = Math.floor(Math.random() * GRID_SIZE);
        attempts++;
      } while ((humanPlayer.grid[targetY][targetX].hit || humanPlayer.grid[targetY][targetX].miss) && attempts < 100);
    }

    // Ensure we have a valid target
    if (humanPlayer.grid[targetY] && humanPlayer.grid[targetY][targetX] && 
        !humanPlayer.grid[targetY][targetX].hit && !humanPlayer.grid[targetY][targetX].miss) {
      attackCell(targetX, targetY, 1);
    }
  };

  const handleGridClick = (x: number, y: number, playerId: number): void => {
    if (gameState === 'setup') {
      if (selectedShip && playerId === 1) {
        const ship = SHIPS.find(s => s.id === selectedShip);
        if (ship) {
          placeShip(ship, x, y, shipOrientation, playerId);
        }
      }
    } else if (gameState === 'playing' && currentPlayer === 1) {
      // Player attacks AI grid
      if (playerId === 2) {
        attackCell(x, y, 2);
      }
    }
  };

  const attackCell = (x: number, y: number, targetPlayerId: number): void => {
    const targetPlayer = players.find(p => p.id === targetPlayerId);
    if (!targetPlayer) return;

    const cell = targetPlayer.grid[y][x];
    if (cell.hit || cell.miss) return; // Already attacked

    let hit = false;
    let shipSunk = false;

    if (cell.ship) {
      hit = true;
      // Update ship hit status
      const ship = targetPlayer.ships.find(s => s.id === cell.ship);
      if (ship) {
        const positionIndex = ship.positions.findIndex(pos => pos.x === x && pos.y === y);
        if (positionIndex !== -1) {
          ship.hits[positionIndex] = true;
          
          // Check if ship is sunk
          if (ship.hits.every(h => h)) {
            ship.sunk = true;
            shipSunk = true;
          }
        }
      }
    }

    setPlayers(prev => prev.map(player => {
      if (player.id === targetPlayerId) {
        const newGrid = player.grid.map(row => [...row]);
        newGrid[y][x].hit = hit;
        newGrid[y][x].miss = !hit;
        return { ...player, grid: newGrid };
      }
      return player;
    }));

    // Update AI state if AI made the attack
    if (currentPlayer === 2 && targetPlayerId === 1) {
      if (hit) {
        const newAIState = { ...aiState };
        newAIState.mode = 'target';
        newAIState.lastHit = { x, y };
        newAIState.hitPattern.push({ x, y });

        if (!shipSunk) {
          // Add adjacent cells to target queue
          const adjacentCells = [
            { x: x + 1, y },
            { x: x - 1, y },
            { x, y: y + 1 },
            { x, y: y - 1 }
          ].filter(cell => 
            cell.x >= 0 && cell.x < GRID_SIZE && 
            cell.y >= 0 && cell.y < GRID_SIZE &&
            !targetPlayer.grid[cell.y][cell.x].hit &&
            !targetPlayer.grid[cell.y][cell.x].miss &&
            !newAIState.targetQueue.some(t => t.x === cell.x && t.y === cell.y)
          );
          
          newAIState.targetQueue.push(...adjacentCells);
        } else {
          // Ship sunk, return to hunt mode
          newAIState.mode = 'hunt';
          newAIState.targetQueue = [];
          newAIState.hitPattern = [];
        }

        setAIState(newAIState);
      } else if (aiState.mode === 'target' && aiState.targetQueue.length === 0) {
        // Missed and no more targets, return to hunt mode
        setAIState(prev => ({
          ...prev,
          mode: 'hunt',
          lastHit: null,
          hitPattern: []
        }));
      }
    }

    // Check for winner
    const allShipsSunk = targetPlayer.ships.every(ship => ship.sunk);
    if (allShipsSunk) {
      setWinner(currentPlayer);
      setGameState('gameOver');
    } else if (!hit) {
      // Switch players only if it was a miss
      setCurrentPlayer(prev => prev === 1 ? 2 : 1);
    }
  };

  const getAvailableShips = (): typeof SHIPS => {
    const player = players.find(p => p.id === 1);
    if (!player) return SHIPS;
    
    const placedShipIds = player.ships.map(s => s.id);
    return SHIPS.filter(ship => !placedShipIds.includes(ship.id));
  };

  const renderGrid = (player: Player, isOpponent: boolean = false): JSX.Element => {
    return (
      <div className="grid grid-cols-10 gap-1 p-4 bg-blue-100 rounded-lg">
        {player.grid.map((row, y) =>
          row.map((cell, x) => (
            <button
              key={`${x}-${y}`}
              onClick={() => handleGridClick(x, y, player.id)}
              className={`
                w-8 h-8 border border-blue-300 text-xs font-bold
                ${cell.hit && cell.ship ? 'bg-red-500 text-white' : ''}
                ${cell.miss ? 'bg-gray-400' : ''}
                ${!cell.hit && !cell.miss && cell.ship && !isOpponent ? 'bg-green-300' : ''}
                ${!cell.hit && !cell.miss && cell.ship && isOpponent ? 'bg-blue-200' : ''}
                ${!cell.hit && !cell.miss && !cell.ship && isOpponent && gameState === 'playing' && currentPlayer === 1 ? 'bg-blue-200 hover:bg-blue-300' : ''}
                ${!cell.hit && !cell.miss && !cell.ship && !isOpponent ? 'bg-blue-200' : ''}
                ${!cell.hit && !cell.miss && !cell.ship && isOpponent && (gameState !== 'playing' || currentPlayer !== 1) ? 'bg-blue-200' : ''}
                ${selectedShip && gameState === 'setup' && !isOpponent && canPlaceShip(SHIPS.find(s => s.id === selectedShip)!, x, y, shipOrientation, player.grid) ? 'bg-yellow-200' : ''}
                transition-colors duration-150
              `}
              disabled={
                gameState === 'gameOver' || 
                (gameState === 'playing' && currentPlayer === 2) ||
                (gameState === 'playing' && !isOpponent) || 
                (gameState === 'setup' && isOpponent) ||
                (isOpponent && (cell.hit || cell.miss))
              }
            >
              {cell.hit && cell.ship ? '💥' : cell.miss ? '💧' : ''}
            </button>
          ))
        )}
      </div>
    );
  };

  const resetGame = (): void => {
    initializeGame();
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 space-y-6">
      {/* Game Status */}
      <div className="text-center space-y-2">
        <Badge variant={gameState === 'playing' ? 'default' : 'secondary'} className="text-lg py-2 px-4">
          {gameState === 'setup' ? 
            'Place Your Ships' :
           gameState === 'playing' ? 
            currentPlayer === 1 ? '🎯 Your Turn - Attack!' : '🤖 AI Bot is thinking...' :
           gameState === 'gameOver' ? 
            `🎉 ${players.find(p => p.id === winner)?.name} Win${winner === 1 ? '' : 's'}!` : 
            'Setting up...'}
        </Badge>
        
        {gameState === 'setup' && (
          <div className="flex justify-center gap-4">
            <Button 
              onClick={() => setShipOrientation('horizontal')}
              variant={shipOrientation === 'horizontal' ? 'default' : 'outline'}
              size="sm"
            >
              Horizontal
            </Button>
            <Button 
              onClick={() => setShipOrientation('vertical')}
              variant={shipOrientation === 'vertical' ? 'default' : 'outline'}
              size="sm"
            >
              Vertical
            </Button>
          </div>
        )}
      </div>

      {/* Ship Selection for Setup */}
      {gameState === 'setup' && (
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="text-center">Select Ship to Place</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-2">
              {getAvailableShips().map(ship => (
                <Button
                  key={ship.id}
                  onClick={() => setSelectedShip(ship.id)}
                  variant={selectedShip === ship.id ? 'default' : 'outline'}
                  className="justify-between"
                >
                  <span>{ship.name}</span>
                  <Badge variant="secondary">{ship.size} cells</Badge>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Game Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Player Grid */}
        <div className="space-y-4">
          <div className="text-center">
            <h3 className="text-lg font-semibold">
              🚢 Your Fleet
            </h3>
            <div className="flex justify-center gap-2 text-sm">
              <span>Ships: {players[0]?.ships.filter(s => !s.sunk).length || 0}</span>
              <span>|</span>
              <span>Sunk: {players[0]?.ships.filter(s => s.sunk).length || 0}</span>
            </div>
          </div>
          {players[0] && renderGrid(players[0], false)}
        </div>

        {/* AI Grid */}
        <div className="space-y-4">
          <div className="text-center">
            <h3 className="text-lg font-semibold">
              🤖 AI Bot Waters
            </h3>
            <div className="flex justify-center gap-2 text-sm">
              <span>Ships: {players[1]?.ships.filter(s => !s.sunk).length || 0}</span>
              <span>|</span>
              <span>Sunk: {players[1]?.ships.filter(s => s.sunk).length || 0}</span>
            </div>
          </div>
          {players[1] && renderGrid(players[1], true)}
        </div>
      </div>

      {/* Controls */}
      <div className="text-center">
        <Button onClick={resetGame} variant="outline">
          New Game
        </Button>
      </div>

      {/* Instructions */}
      <div className="text-center text-sm text-gray-600 space-y-2 max-w-2xl mx-auto">
        {gameState === 'setup' && (
          <>
            <p><strong>Setup:</strong> Select a ship, choose orientation, then click on your grid to place it.</p>
            <p>After placing all your ships, the AI will automatically place theirs and the battle begins!</p>
          </>
        )}
        {gameState === 'playing' && (
          <p><strong>Battle:</strong> Click on the AI's grid to attack. The AI bot will strategically attack your fleet!</p>
        )}
        <p><strong>Legend:</strong> 🟢 Your Ships | 💥 Hit | 💧 Miss | 🤖 AI opponent uses smart targeting</p>
      </div>
    </div>
  );
};

export default WarshipsGame;