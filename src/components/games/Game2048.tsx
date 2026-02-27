'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface Tile {
  id: number
  value: number
  position: { row: number; col: number }
  isNew: boolean
  isMerged: boolean
}

interface GameState {
  tiles: Tile[]
  score: number
  bestScore: number
  isGameOver: boolean
  hasWon: boolean
  gameWon2048: boolean
}

const Game2048: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    tiles: [],
    score: 0,
    bestScore: 0,
    isGameOver: false,
    hasWon: false,
    gameWon2048: false
  })

  const [tileIdCounter, setTileIdCounter] = useState<number>(0)

  // Initialize empty 4x4 grid
  const initializeGrid = useCallback((): Tile[] => {
    return []
  }, [])

  // Get random empty position
  const getRandomEmptyPosition = useCallback((tiles: Tile[]): { row: number; col: number } | null => {
    const occupiedPositions = new Set(
      tiles.map(tile => `${tile.position.row}-${tile.position.col}`)
    )
    
    const emptyPositions: { row: number; col: number }[] = []
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        if (!occupiedPositions.has(`${row}-${col}`)) {
          emptyPositions.push({ row, col })
        }
      }
    }
    
    return emptyPositions.length > 0 
      ? emptyPositions[Math.floor(Math.random() * emptyPositions.length)]
      : null
  }, [])

  // Add random tile (90% chance of 2, 10% chance of 4)
  const addRandomTile = useCallback((tiles: Tile[], id: number): Tile[] => {
    const position = getRandomEmptyPosition(tiles)
    if (!position) return tiles

    const newTile: Tile = {
      id,
      value: Math.random() < 0.9 ? 2 : 4,
      position,
      isNew: true,
      isMerged: false
    }

    return [...tiles, newTile]
  }, [getRandomEmptyPosition])

  // Initialize game
  const initializeGame = useCallback(() => {
    let tiles = initializeGrid()
    tiles = addRandomTile(tiles, 0)
    tiles = addRandomTile(tiles, 1)
    
    const bestScore = parseInt(localStorage.getItem('2048-best') || '0')
    
    setGameState({
      tiles,
      score: 0,
      bestScore,
      isGameOver: false,
      hasWon: false,
      gameWon2048: false
    })
    setTileIdCounter(2)
  }, [initializeGrid, addRandomTile])

  // Move tiles in a specific direction
  const moveTiles = useCallback((direction: 'up' | 'down' | 'left' | 'right', tiles: Tile[]) => {
    const newTiles: Tile[] = []
    const mergedPositions = new Set<string>()
    let scoreIncrease = 0

    // Create 4x4 grid representation
    const grid: (Tile | null)[][] = Array(4).fill(null).map(() => Array(4).fill(null))
    tiles.forEach(tile => {
      grid[tile.position.row][tile.position.col] = tile
    })

    const moveLineLeft = (line: (Tile | null)[]): (Tile | null)[] => {
      // Filter out nulls and move to left
      const nonNull = line.filter(tile => tile !== null)
      const result: (Tile | null)[] = Array(4).fill(null)
      
      let resultIndex = 0
      let i = 0
      
      while (i < nonNull.length) {
        if (i < nonNull.length - 1 && nonNull[i]!.value === nonNull[i + 1]!.value) {
          // Merge tiles
          const mergedTile: Tile = {
            ...nonNull[i]!,
            value: nonNull[i]!.value * 2,
            isMerged: true,
            isNew: false
          }
          result[resultIndex] = mergedTile
          scoreIncrease += mergedTile.value
          i += 2 // Skip next tile as it's merged
        } else {
          // Move tile without merging
          result[resultIndex] = {
            ...nonNull[i]!,
            isMerged: false,
            isNew: false
          }
          i += 1
        }
        resultIndex++
      }
      
      return result
    }

    // Process each line based on direction
    for (let i = 0; i < 4; i++) {
      let line: (Tile | null)[]
      
      if (direction === 'left') {
        line = grid[i]
      } else if (direction === 'right') {
        line = [...grid[i]].reverse()
      } else if (direction === 'up') {
        line = [grid[0][i], grid[1][i], grid[2][i], grid[3][i]]
      } else { // down
        line = [grid[3][i], grid[2][i], grid[1][i], grid[0][i]]
      }
      
      const movedLine = moveLineLeft(line)
      
      // Place tiles back in grid with correct positions
      movedLine.forEach((tile, index) => {
        if (tile) {
          let newRow: number, newCol: number
          
          if (direction === 'left') {
            newRow = i
            newCol = index
          } else if (direction === 'right') {
            newRow = i
            newCol = 3 - index
          } else if (direction === 'up') {
            newRow = index
            newCol = i
          } else { // down
            newRow = 3 - index
            newCol = i
          }
          
          newTiles.push({
            ...tile,
            position: { row: newRow, col: newCol }
          })
        }
      })
    }

    return { tiles: newTiles, scoreIncrease }
  }, [])

  // Check if tiles have moved
  const tilesChanged = useCallback((oldTiles: Tile[], newTiles: Tile[]): boolean => {
    if (oldTiles.length !== newTiles.length) return true
    
    const oldPositions = new Map()
    oldTiles.forEach(tile => {
      oldPositions.set(tile.id, `${tile.position.row}-${tile.position.col}-${tile.value}`)
    })
    
    return newTiles.some(tile => {
      const oldPos = oldPositions.get(tile.id)
      const newPos = `${tile.position.row}-${tile.position.col}-${tile.value}`
      return oldPos !== newPos
    })
  }, [])

  // Check if any moves are possible
  const canMove = useCallback((tiles: Tile[]): boolean => {
    // Check if there are empty spaces
    if (tiles.length < 16) return true
    
    // Create grid for adjacency check
    const grid: number[][] = Array(4).fill(null).map(() => Array(4).fill(0))
    tiles.forEach(tile => {
      grid[tile.position.row][tile.position.col] = tile.value
    })
    
    // Check for possible merges
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const current = grid[row][col]
        // Check right neighbor
        if (col < 3 && current === grid[row][col + 1]) return true
        // Check bottom neighbor  
        if (row < 3 && current === grid[row + 1][col]) return true
      }
    }
    
    return false
  }, [])

  // Handle move
  const handleMove = useCallback((direction: 'up' | 'down' | 'left' | 'right') => {
    if (gameState.isGameOver) return

    const { tiles: movedTiles, scoreIncrease } = moveTiles(direction, gameState.tiles)
    
    if (!tilesChanged(gameState.tiles, movedTiles)) return

    let newTiles = addRandomTile(movedTiles, tileIdCounter)
    const newScore = gameState.score + scoreIncrease
    const newBestScore = Math.max(gameState.bestScore, newScore)
    
    // Check for 2048 win condition
    const hasWon2048 = newTiles.some(tile => tile.value >= 2048)
    const newGameWon = hasWon2048 && !gameState.gameWon2048

    const isGameOver = !canMove(newTiles)
    
    // Save best score
    localStorage.setItem('2048-best', newBestScore.toString())
    
    setGameState({
      tiles: newTiles,
      score: newScore,
      bestScore: newBestScore,
      isGameOver,
      hasWon: newGameWon,
      gameWon2048: hasWon2048
    })
    
    setTileIdCounter(prev => prev + 1)
  }, [gameState, moveTiles, tilesChanged, addRandomTile, canMove, tileIdCounter])

  // Keyboard controls
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent): void => {
      e.preventDefault()
      
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          handleMove('up')
          break
        case 'ArrowDown': 
        case 's':
        case 'S':
          handleMove('down')
          break
        case 'ArrowLeft':
        case 'a':
        case 'A':
          handleMove('left')
          break
        case 'ArrowRight':
        case 'd':
        case 'D':
          handleMove('right')
          break
        case 'r':
        case 'R':
          initializeGame()
          break
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [handleMove, initializeGame])

  // Initialize game on mount
  useEffect(() => {
    initializeGame()
  }, [initializeGame])

  // Get tile color based on value
  const getTileColor = (value: number): string => {
    const colors: Record<number, string> = {
      2: 'bg-gray-100 text-gray-900',
      4: 'bg-gray-200 text-gray-900',
      8: 'bg-orange-200 text-white',
      16: 'bg-orange-300 text-white',
      32: 'bg-orange-400 text-white',
      64: 'bg-orange-500 text-white',
      128: 'bg-yellow-400 text-white text-sm',
      256: 'bg-yellow-500 text-white text-sm',
      512: 'bg-yellow-600 text-white text-sm',
      1024: 'bg-red-400 text-white text-xs',
      2048: 'bg-red-500 text-white text-xs font-bold',
      4096: 'bg-purple-500 text-white text-xs font-bold'
    }
    return colors[value] || 'bg-purple-600 text-white text-xs font-bold'
  }

  // Render grid
  const renderGrid = (): React.ReactElement => {
    const grid: (Tile | null)[][] = Array(4).fill(null).map(() => Array(4).fill(null))
    gameState.tiles.forEach(tile => {
      grid[tile.position.row][tile.position.col] = tile
    })

    return (
      <div className="grid grid-cols-4 gap-2 bg-gray-300 p-4 rounded-lg">
        {grid.flat().map((tile, index) => {
          const row = Math.floor(index / 4)
          const col = index % 4
          
          return (
            <div
              key={`${row}-${col}`}
              className={`
                w-16 h-16 rounded flex items-center justify-center font-bold
                ${tile ? getTileColor(tile.value) : 'bg-gray-200'}
                ${tile?.isNew ? 'animate-pulse' : ''}
                ${tile?.isMerged ? 'transform scale-110' : ''}
                transition-all duration-150
              `}
            >
              {tile ? tile.value : ''}
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center">2048</CardTitle>
        <div className="flex justify-between text-sm text-gray-600">
          <div>Score: <span className="font-bold">{gameState.score}</span></div>
          <div>Best: <span className="font-bold">{gameState.bestScore}</span></div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {renderGrid()}
        
        {gameState.hasWon && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded text-center">
            🎉 Congratulations! You reached 2048!
          </div>
        )}
        
        {gameState.isGameOver && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded text-center">
            Game Over! No more moves possible.
          </div>
        )}
        
        <Button 
          onClick={initializeGame}
          className="w-full"
          variant={gameState.isGameOver ? "default" : "outline"}
        >
          {gameState.isGameOver ? 'Play Again' : 'New Game'}
        </Button>
        
        <div className="text-xs text-gray-500 text-center space-y-1">
          <div>Use WASD or Arrow Keys to move tiles</div>
          <div>Combine tiles with the same number!</div>
          <div>Press R to restart</div>
        </div>
        
        {/* Mobile Controls */}
        <div className="grid grid-cols-3 gap-2 sm:hidden">
          <div></div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => handleMove('up')}
            disabled={gameState.isGameOver}
          >
            ↑
          </Button>
          <div></div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => handleMove('left')}
            disabled={gameState.isGameOver}
          >
            ←
          </Button>
          <div></div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => handleMove('right')}
            disabled={gameState.isGameOver}
          >
            →
          </Button>
          <div></div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => handleMove('down')}
            disabled={gameState.isGameOver}
          >
            ↓
          </Button>
          <div></div>
        </div>
      </CardContent>
    </Card>
  )
}

export default Game2048