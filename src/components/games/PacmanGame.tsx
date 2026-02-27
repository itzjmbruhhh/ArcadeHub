'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface Position {
  x: number
  y: number
}

interface Ghost {
  x: number
  y: number
  direction: string
  color: string
  mode: 'chase' | 'scatter' | 'frightened'
  modeTimer: number
}

interface GameState {
  pacman: Position
  ghosts: Ghost[]
  dots: boolean[][]
  powerPellets: Position[]
  score: number
  lives: number
  level: number
  gameStatus: 'playing' | 'paused' | 'gameOver' | 'levelComplete'
  frightenedTimer: number
}

const CELL_SIZE = 20
const MAZE_WIDTH = 25
const MAZE_HEIGHT = 21

// Classic Pacman maze layout (1 = wall, 0 = empty, 2 = dot, 3 = power pellet)
const MAZE_LAYOUT = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,2,2,2,2,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,2,2,2,2,1],
  [1,3,1,1,1,2,1,1,1,1,1,2,1,2,1,1,1,1,1,2,1,1,1,3,1],
  [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
  [1,2,1,1,1,2,1,2,1,1,1,1,1,1,1,1,1,2,1,2,1,1,1,2,1],
  [1,2,2,2,2,2,1,2,2,2,2,2,1,2,2,2,2,2,1,2,2,2,2,2,1],
  [1,1,1,1,1,2,1,1,1,1,1,0,1,0,1,1,1,1,1,2,1,1,1,1,1],
  [0,0,0,0,1,2,1,0,0,0,0,0,0,0,0,0,0,0,1,2,1,0,0,0,0],
  [1,1,1,1,1,2,1,0,1,1,0,0,0,0,0,1,1,0,1,2,1,1,1,1,1],
  [0,0,0,0,0,2,0,0,1,0,0,0,0,0,0,0,1,0,0,2,0,0,0,0,0],
  [1,1,1,1,1,2,1,0,1,0,0,0,0,0,0,0,1,0,1,2,1,1,1,1,1],
  [0,0,0,0,1,2,1,0,1,1,1,1,1,1,1,1,1,0,1,2,1,0,0,0,0],
  [1,1,1,1,1,2,1,0,0,0,0,0,0,0,0,0,0,0,1,2,1,1,1,1,1],
  [1,2,2,2,2,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,2,2,2,2,1],
  [1,2,1,1,1,2,1,1,1,1,1,2,1,2,1,1,1,1,1,2,1,1,1,2,1],
  [1,3,2,2,1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1,2,2,3,1],
  [1,1,1,2,1,2,1,2,1,1,1,1,1,1,1,1,1,2,1,2,1,2,1,1,1],
  [1,2,2,2,2,2,1,2,2,2,2,2,1,2,2,2,2,2,1,2,2,2,2,2,1],
  [1,2,1,1,1,1,1,1,1,1,1,2,1,2,1,1,1,1,1,1,1,1,1,2,1],
  [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
]

const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 }
}

const PacmanGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const gameLoopRef = useRef<number>()
  const [gameState, setGameState] = useState<GameState>({
    pacman: { x: 12, y: 15 },
    ghosts: [
      { x: 12, y: 9, direction: 'up', color: '#FF0000', mode: 'chase', modeTimer: 0 },
      { x: 11, y: 10, direction: 'up', color: '#FFB8FF', mode: 'scatter', modeTimer: 0 },
      { x: 12, y: 10, direction: 'down', color: '#00FFFF', mode: 'scatter', modeTimer: 0 },
      { x: 13, y: 10, direction: 'down', color: '#FFB852', mode: 'scatter', modeTimer: 0 }
    ],
    dots: MAZE_LAYOUT.map(row => row.map(cell => cell === 2)),
    powerPellets: MAZE_LAYOUT.reduce((pellets, row, y) => {
      row.forEach((cell, x) => {
        if (cell === 3) pellets.push({ x, y })
      })
      return pellets
    }, [] as Position[]),
    score: 0,
    lives: 3,
    level: 1,
    gameStatus: 'playing',
    frightenedTimer: 0
  })

  const [direction, setDirection] = useState<string>('right')
  const [nextDirection, setNextDirection] = useState<string>('right')

  const initializeGame = useCallback(() => {
    setGameState({
      pacman: { x: 12, y: 15 },
      ghosts: [
        { x: 12, y: 9, direction: 'up', color: '#FF0000', mode: 'chase', modeTimer: 0 },
        { x: 11, y: 10, direction: 'up', color: '#FFB8FF', mode: 'scatter', modeTimer: 0 },
        { x: 12, y: 10, direction: 'down', color: '#00FFFF', mode: 'scatter', modeTimer: 0 },
        { x: 13, y: 10, direction: 'down', color: '#FFB852', mode: 'scatter', modeTimer: 0 }
      ],
      dots: MAZE_LAYOUT.map(row => row.map(cell => cell === 2)),
      powerPellets: MAZE_LAYOUT.reduce((pellets, row, y) => {
        row.forEach((cell, x) => {
          if (cell === 3) pellets.push({ x, y })
        })
        return pellets
      }, [] as Position[]),
      score: 0,
      lives: 3,
      level: 1,
      gameStatus: 'playing',
      frightenedTimer: 0
    })
    setDirection('right')
    setNextDirection('right')
  }, [])

  const isWall = useCallback((x: number, y: number): boolean => {
    if (y < 0 || y >= MAZE_HEIGHT || x < 0 || x >= MAZE_WIDTH) return true
    return MAZE_LAYOUT[y][x] === 1
  }, [])

  const canMove = useCallback((x: number, y: number, dir: string): boolean => {
    const newX = x + DIRECTIONS[dir as keyof typeof DIRECTIONS].x
    const newY = y + DIRECTIONS[dir as keyof typeof DIRECTIONS].y
    
    // Handle tunnel
    if (newX < 0 || newX >= MAZE_WIDTH) return true
    
    return !isWall(newX, newY)
  }, [isWall])

  const movePacman = useCallback((state: GameState): GameState => {
    let { pacman } = state
    
    // Try to change direction if requested
    if (nextDirection !== direction && canMove(pacman.x, pacman.y, nextDirection)) {
      setDirection(nextDirection)
    }
    
    // Move Pacman
    if (canMove(pacman.x, pacman.y, direction)) {
      const move = DIRECTIONS[direction as keyof typeof DIRECTIONS]
      pacman = {
        x: pacman.x + move.x,
        y: pacman.y + move.y
      }
      
      // Handle tunnel
      if (pacman.x < 0) pacman.x = MAZE_WIDTH - 1
      if (pacman.x >= MAZE_WIDTH) pacman.x = 0
    }
    
    return { ...state, pacman }
  }, [direction, nextDirection, canMove])

  const moveGhost = useCallback((ghost: Ghost, pacman: Position, dots: boolean[][]): Ghost => {
    const possibleDirections = ['up', 'down', 'left', 'right'].filter(dir => {
      const move = DIRECTIONS[dir as keyof typeof DIRECTIONS]
      const newX = ghost.x + move.x
      const newY = ghost.y + move.y
      
      // Can't reverse direction
      const opposites: { [key: string]: string } = { up: 'down', down: 'up', left: 'right', right: 'left' }
      if (dir === opposites[ghost.direction]) return false
      
      return !isWall(newX, newY)
    })
    
    let chosenDirection = ghost.direction
    
    if (possibleDirections.length > 0) {
      if (ghost.mode === 'frightened') {
        // Random movement when frightened
        chosenDirection = possibleDirections[Math.floor(Math.random() * possibleDirections.length)]
      } else {
        // Simple AI: move towards Pacman
        const distances = possibleDirections.map(dir => {
          const move = DIRECTIONS[dir as keyof typeof DIRECTIONS]
          const newX = ghost.x + move.x
          const newY = ghost.y + move.y
          return {
            direction: dir,
            distance: Math.abs(newX - pacman.x) + Math.abs(newY - pacman.y)
          }
        })
        
        distances.sort((a, b) => a.distance - b.distance)
        chosenDirection = distances[0].direction
      }
    }
    
    const move = DIRECTIONS[chosenDirection as keyof typeof DIRECTIONS]
    return {
      ...ghost,
      x: ghost.x + move.x,
      y: ghost.y + move.y,
      direction: chosenDirection
    }
  }, [isWall])

  const checkCollisions = useCallback((state: GameState): GameState => {
    let newState = { ...state }
    
    // Check dot collection
    if (newState.dots[newState.pacman.y] && newState.dots[newState.pacman.y][newState.pacman.x]) {
      newState.dots = newState.dots.map((row, y) =>
        row.map((dot, x) => (x === newState.pacman.x && y === newState.pacman.y ? false : dot))
      )
      newState.score += 10
    }
    
    // Check power pellet collection
    const pelletIndex = newState.powerPellets.findIndex(p => 
      p.x === newState.pacman.x && p.y === newState.pacman.y
    )
    if (pelletIndex >= 0) {
      newState.powerPellets = newState.powerPellets.filter((_, i) => i !== pelletIndex)
      newState.score += 50
      newState.frightenedTimer = 200 // 200 game ticks
      newState.ghosts = newState.ghosts.map(ghost => ({ ...ghost, mode: 'frightened' }))
    }
    
    // Check ghost collisions
    const ghostCollision = newState.ghosts.find(ghost =>
      Math.abs(ghost.x - newState.pacman.x) < 0.8 && Math.abs(ghost.y - newState.pacman.y) < 0.8
    )
    
    if (ghostCollision) {
      if (ghostCollision.mode === 'frightened') {
        // Eat ghost
        newState.score += 200
        ghostCollision.x = 12
        ghostCollision.y = 9
        ghostCollision.mode = 'chase'
      } else {
        // Lose life
        newState.lives -= 1
        if (newState.lives <= 0) {
          newState.gameStatus = 'gameOver'
        } else {
          // Reset positions
          newState.pacman = { x: 12, y: 15 }
          newState.ghosts = [
            { x: 12, y: 9, direction: 'up', color: '#FF0000', mode: 'chase', modeTimer: 0 },
            { x: 11, y: 10, direction: 'up', color: '#FFB8FF', mode: 'scatter', modeTimer: 0 },
            { x: 12, y: 10, direction: 'down', color: '#00FFFF', mode: 'scatter', modeTimer: 0 },
            { x: 13, y: 10, direction: 'down', color: '#FFB852', mode: 'scatter', modeTimer: 0 }
          ]
        }
      }
    }
    
    // Check level completion
    const totalDots = newState.dots.flat().filter(Boolean).length
    const totalPellets = newState.powerPellets.length
    if (totalDots === 0 && totalPellets === 0) {
      newState.gameStatus = 'levelComplete'
      newState.level += 1
    }
    
    return newState
  }, [])

  const gameLoop = useCallback(() => {
    setGameState(prevState => {
      if (prevState.gameStatus !== 'playing') return prevState
      
      let newState = { ...prevState }
      
      // Update frightened timer
      if (newState.frightenedTimer > 0) {
        newState.frightenedTimer -= 1
        if (newState.frightenedTimer === 0) {
          newState.ghosts = newState.ghosts.map(ghost => ({ ...ghost, mode: 'chase' }))
        }
      }
      
      // Move Pacman
      newState = movePacman(newState)
      
      // Move ghosts
      newState.ghosts = newState.ghosts.map(ghost => 
        moveGhost(ghost, newState.pacman, newState.dots)
      )
      
      // Check collisions
      newState = checkCollisions(newState)
      
      return newState
    })
  }, [movePacman, moveGhost, checkCollisions])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    
    // Clear canvas
    ctx.fillStyle = '#000000'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    
    // Draw maze
    ctx.fillStyle = '#0000FF'
    MAZE_LAYOUT.forEach((row, y) => {
      row.forEach((cell, x) => {
        if (cell === 1) {
          ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE)
        }
      })
    })
    
    // Draw dots
    ctx.fillStyle = '#FFFF00'
    gameState.dots.forEach((row, y) => {
      row.forEach((dot, x) => {
        if (dot) {
          ctx.beginPath()
          ctx.arc(x * CELL_SIZE + CELL_SIZE/2, y * CELL_SIZE + CELL_SIZE/2, 2, 0, Math.PI * 2)
          ctx.fill()
        }
      })
    })
    
    // Draw power pellets
    ctx.fillStyle = '#FFFF00'
    gameState.powerPellets.forEach(pellet => {
      ctx.beginPath()
      ctx.arc(pellet.x * CELL_SIZE + CELL_SIZE/2, pellet.y * CELL_SIZE + CELL_SIZE/2, 6, 0, Math.PI * 2)
      ctx.fill()
    })
    
    // Draw Pacman
    ctx.fillStyle = '#FFFF00'
    ctx.beginPath()
    const pacX = gameState.pacman.x * CELL_SIZE + CELL_SIZE/2
    const pacY = gameState.pacman.y * CELL_SIZE + CELL_SIZE/2
    ctx.arc(pacX, pacY, CELL_SIZE/2 - 2, 0, Math.PI * 2)
    ctx.fill()
    
    // Draw ghosts
    gameState.ghosts.forEach(ghost => {
      ctx.fillStyle = ghost.mode === 'frightened' ? '#0000FF' : ghost.color
      const ghostX = ghost.x * CELL_SIZE + CELL_SIZE/2
      const ghostY = ghost.y * CELL_SIZE + CELL_SIZE/2
      ctx.beginPath()
      ctx.arc(ghostX, ghostY, CELL_SIZE/2 - 2, 0, Math.PI * 2)
      ctx.fill()
      
      // Ghost eyes
      ctx.fillStyle = '#FFFFFF'
      ctx.beginPath()
      ctx.arc(ghostX - 4, ghostY - 2, 2, 0, Math.PI * 2)
      ctx.arc(ghostX + 4, ghostY - 2, 2, 0, Math.PI * 2)
      ctx.fill()
    })
  }, [gameState])

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (gameState.gameStatus !== 'playing') return
      
      switch (event.key.toLowerCase()) {
        case 'w':
        case 'arrowup':
          event.preventDefault()
          setNextDirection('up')
          break
        case 's':
        case 'arrowdown':
          event.preventDefault()
          setNextDirection('down')
          break
        case 'a':
        case 'arrowleft':
          event.preventDefault()
          setNextDirection('left')
          break
        case 'd':
        case 'arrowright':
          event.preventDefault()
          setNextDirection('right')
          break
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [gameState.gameStatus])

  useEffect(() => {
    if (gameState.gameStatus === 'playing') {
      gameLoopRef.current = setInterval(gameLoop, 150)
      return () => {
        if (gameLoopRef.current) clearInterval(gameLoopRef.current)
      }
    }
  }, [gameLoop, gameState.gameStatus])

  useEffect(() => {
    draw()
  }, [draw])

  const startNewGame = () => {
    initializeGame()
  }

  const pauseGame = () => {
    setGameState(prev => ({ 
      ...prev, 
      gameStatus: prev.gameStatus === 'playing' ? 'paused' : 'playing' 
    }))
  }

  const nextLevel = () => {
    setGameState(prev => ({
      ...prev,
      pacman: { x: 12, y: 15 },
      ghosts: [
        { x: 12, y: 9, direction: 'up', color: '#FF0000', mode: 'chase', modeTimer: 0 },
        { x: 11, y: 10, direction: 'up', color: '#FFB8FF', mode: 'scatter', modeTimer: 0 },
        { x: 12, y: 10, direction: 'down', color: '#00FFFF', mode: 'scatter', modeTimer: 0 },
        { x: 13, y: 10, direction: 'down', color: '#FFB852', mode: 'scatter', modeTimer: 0 }
      ],
      dots: MAZE_LAYOUT.map(row => row.map(cell => cell === 2)),
      powerPellets: MAZE_LAYOUT.reduce((pellets, row, y) => {
        row.forEach((cell, x) => {
          if (cell === 3) pellets.push({ x, y })
        })
        return pellets
      }, [] as Position[]),
      gameStatus: 'playing',
      frightenedTimer: 0
    }))
    setDirection('right')
    setNextDirection('right')
  }

  return (
    <div className="min-h-screen bg-black text-yellow-400 p-4">
      <Card className="bg-gray-900 border-yellow-400 mx-auto max-w-4xl">
        <CardHeader>
          <CardTitle className="text-center text-yellow-400 text-2xl font-bold">
            🟡 PACMAN
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Game Stats */}
          <div className="flex justify-between items-center bg-gray-800 p-4 rounded">
            <div className="text-lg">Score: {gameState.score}</div>
            <div className="text-lg">Lives: {'❤️'.repeat(gameState.lives)}</div>
            <div className="text-lg">Level: {gameState.level}</div>
          </div>

          {/* Game Canvas */}
          <div className="flex justify-center bg-black p-4 rounded">
            <canvas
              ref={canvasRef}
              width={MAZE_WIDTH * CELL_SIZE}
              height={MAZE_HEIGHT * CELL_SIZE}
              className="border-2 border-yellow-400"
            />
          </div>

          {/* Game Controls */}
          <div className="space-y-4">
            <div className="flex justify-center gap-4">
              {gameState.gameStatus === 'gameOver' ? (
                <Button onClick={startNewGame} className="bg-yellow-600 hover:bg-yellow-700">
                  New Game
                </Button>
              ) : gameState.gameStatus === 'levelComplete' ? (
                <Button onClick={nextLevel} className="bg-green-600 hover:bg-green-700">
                  Next Level
                </Button>
              ) : (
                <>
                  <Button onClick={pauseGame} className="bg-blue-600 hover:bg-blue-700">
                    {gameState.gameStatus === 'paused' ? 'Resume' : 'Pause'}
                  </Button>
                  <Button onClick={startNewGame} className="bg-yellow-600 hover:bg-yellow-700">
                    Restart
                  </Button>
                </>
              )}
            </div>

            {/* Game Status Messages */}
            {gameState.gameStatus === 'gameOver' && (
              <div className="text-center text-2xl text-red-400 font-bold">
                GAME OVER! Final Score: {gameState.score}
              </div>
            )}
            {gameState.gameStatus === 'levelComplete' && (
              <div className="text-center text-2xl text-green-400 font-bold">
                LEVEL COMPLETE! Score: {gameState.score}
              </div>
            )}
            {gameState.gameStatus === 'paused' && (
              <div className="text-center text-2xl text-blue-400 font-bold">
                PAUSED
              </div>
            )}

            {/* Mobile Controls */}
            <div className="block md:hidden">
              <div className="text-center mb-2 text-sm">Mobile Controls:</div>
              <div className="grid grid-cols-3 gap-2 max-w-48 mx-auto">
                <div></div>
                <Button
                  size="sm"
                  onTouchStart={() => setNextDirection('up')}
                  className="bg-gray-700 hover:bg-gray-600"
                >
                  ↑
                </Button>
                <div></div>
                <Button
                  size="sm"
                  onTouchStart={() => setNextDirection('left')}
                  className="bg-gray-700 hover:bg-gray-600"
                >
                  ←
                </Button>
                <div className="text-center text-xs pt-2">🟡</div>
                <Button
                  size="sm"
                  onTouchStart={() => setNextDirection('right')}
                  className="bg-gray-700 hover:bg-gray-600"
                >
                  →
                </Button>
                <div></div>
                <Button
                  size="sm"
                  onTouchStart={() => setNextDirection('down')}
                  className="bg-gray-700 hover:bg-gray-600"
                >
                  ↓
                </Button>
                <div></div>
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-gray-800 p-4 rounded text-sm">
              <h3 className="font-bold mb-2">How to Play:</h3>
              <div className="grid md:grid-cols-2 gap-2">
                <div>• Use WASD or Arrow Keys to move</div>
                <div>• Collect all dots to advance levels</div>
                <div>• Power pellets make ghosts vulnerable</div>
                <div>• Avoid ghosts when they're not blue</div>
                <div>• Eat blue ghosts for bonus points</div>
                <div>• 3 lives to complete as many levels as possible</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default PacmanGame