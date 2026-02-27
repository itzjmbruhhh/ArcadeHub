'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Users, Star, Clock, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ThemeToggle } from '@/components/theme-toggle';
import TetrisGame from '@/components/games/TetrisGame';
import EightBallPoolGame from '@/components/games/EightBallPoolGame';
import WarshipsGame from '@/components/games/WarshipsGame';
import Connect4Game from '@/components/games/Connect4Game';
import TicTacToeGame from '@/components/games/TicTacToeGame';
import CheckersGame from '@/components/games/CheckersGame';
import MemoryMatchGame from '@/components/games/MemoryMatchGame';
import WordPuzzleGame from '@/components/games/WordPuzzleGame';
import SnakeGame from '@/components/games/SnakeGame';
import SlidingPuzzleGame from '@/components/games/SlidingPuzzleGame';
import PacmanGame from '@/components/games/PacmanGame';
import Game2048 from '@/components/games/Game2048';
import 'animate.css';

interface GameInfo {
  id: string;
  title: string;
  description: string;
  category: string;
  thumbnail: string;
  pixelIcon: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  players: string;
  rating: number;
  plays: number;
  estimatedTime: string;
  rules: string[];
  howToPlay: string[];
  tips: string[];
}

const gamesData: Record<string, GameInfo> = {
  'tetris': {
    id: 'tetris',
    title: 'TETRIS',
    description: 'Classic falling blocks puzzle game with explosive combos. Clear lines by filling horizontal rows completely.',
    category: 'Puzzle',
    thumbnail: '🧩',
    pixelIcon: '▣',
    difficulty: 'Medium',
    players: '1',
    rating: 4.8,
    plays: 15420,
    estimatedTime: '5-15 min',
    rules: [
      '► Blocks fall from the top of the screen',
      '► Use arrow keys or WASD to move and rotate blocks',
      '► Complete horizontal lines to clear them',
      '► Game ends when blocks reach the top'
    ],
    howToPlay: [
      'Move falling blocks left and right',
      'Rotate blocks to fit into gaps',
      'Complete full horizontal lines to clear them',
      'Clear multiple lines at once for bonus points',
      'Try to keep the playing field as low as possible'
    ],
    tips: [
      'Plan ahead - think about where the next piece will go',
      'Keep the sides low and build toward the center',
      'Save the long straight piece for clearing four lines at once',
      'Don\'t rush - take time to position pieces perfectly'
    ]
  },
  '8ball-pool': {
    id: '8ball-pool',
    title: '8-BALL POOL',
    description: 'Classic billiards game - pot your balls then the 8-ball to win.',
    category: 'Casual',
    thumbnail: '🎱',
    pixelIcon: '●',
    difficulty: 'Medium',
    players: '2',
    rating: 4.6,
    plays: 11250,
    estimatedTime: '10-20 min',
    rules: [
      '► Player 1 plays stripes (9-15), Player 2 plays solids (1-7)',
      '► Pocket all your group balls before attempting the 8-ball',
      '► Call your shots when aiming for the 8-ball',
      '► Pocketing the 8-ball early or in wrong pocket loses the game'
    ],
    howToPlay: [
      'Click and drag to aim your shot',
      'Release to shoot the cue ball',
      'Pocket your assigned group of balls first',
      'Once your group is cleared, aim for the 8-ball',
      'Call which pocket you\'ll sink the 8-ball into'
    ],
    tips: [
      'Plan your sequence - think about ball positioning',
      'Use gentle shots for better control',
      'Leave the cue ball in good position for next shot',
      'Play defensively when you don\'t have good shots'
    ]
  },
  'warships': {
    id: 'warships',
    title: 'BATTLESHIP',
    description: 'Naval warfare strategy - sink all enemy ships to victory.',
    category: 'Strategy',
    thumbnail: '🚢',
    pixelIcon: '▬',
    difficulty: 'Medium',
    players: '2',
    rating: 4.7,
    plays: 9890,
    estimatedTime: '10-25 min',
    rules: [
      '► Place 5 ships on your grid: Carrier(5), Battleship(4), Cruiser(3), Submarine(3), Destroyer(2)',
      '► Ships can be placed horizontally or vertically',
      '► Take turns calling coordinates to attack enemy ships',
      '► First player to sink all opponent ships wins'
    ],
    howToPlay: [
      'Drag ships to position them on your grid',
      'Click on opponent\'s grid to attack',
      'Hit markers show successful attacks',
      'Miss markers show unsuccessful attacks',
      'Sink all enemy ships to win'
    ],
    tips: [
      'Spread your ships out to avoid clustered hits',
      'Use systematic search patterns to find ships',
      'Once you hit a ship, attack adjacent squares',
      'Remember previous shots to avoid repeating'
    ]
  },
  'connect4': {
    id: 'connect4',
    title: 'CONNECT 4',
    description: 'Connect four discs in a row to win this classic strategy game.',
    category: 'Strategy',
    thumbnail: '🔴',
    pixelIcon: '●',
    difficulty: 'Medium',
    players: '2',
    rating: 4.5,
    plays: 7650,
    estimatedTime: '5-15 min',
    rules: [
      '► Players take turns dropping colored discs into columns',
      '► Discs fall to the lowest available space in each column',
      '► First to connect four discs wins (horizontal, vertical, or diagonal)',
      '► Game is a draw if the board fills without a winner'
    ],
    howToPlay: [
      'Click on a column to drop your disc',
      'Try to get four of your discs in a row',
      'Block your opponent from getting four in a row',
      'Plan your moves to create multiple winning opportunities',
      'First to connect four discs wins'
    ],
    tips: [
      'Control the center columns for more opportunities',
      'Always block opponent threats immediately',
      'Try to create multiple winning threats at once',
      'Watch for diagonal connections - they\'re easy to miss'
    ]
  },
  'tic-tac-toe': {
    id: 'tic-tac-toe',
    title: 'TIC TAC TOE',
    description: 'The classic strategy game for two players. Get three in a row to win!',
    category: 'Strategy',
    thumbnail: '⭕',
    pixelIcon: '⚬',
    difficulty: 'Easy',
    players: '2',
    rating: 4.5,
    plays: 8950,
    estimatedTime: '1-3 min',
    rules: [
      '► Players take turns placing X and O on a 3x3 grid',
      '► First player to get three in a row wins',
      '► Three in a row can be horizontal, vertical, or diagonal',
      '► If all squares are filled without a winner, it\'s a tie'
    ],
    howToPlay: [
      'Click on any empty square to place your mark',
      'X always goes first',
      'Try to get three of your marks in a row',
      'Block your opponent from getting three in a row',
      'The game ends when someone gets three in a row or the board is full'
    ],
    tips: [
      'Control the center square for the best winning chances',
      'Always block your opponent if they have two in a row',
      'Try to create two winning opportunities at once',
      'Corner squares are generally better than edge squares'
    ]
  },
  'checkers': {
    id: 'checkers',
    title: 'CHECKERS',
    description: 'Traditional board game with strategic piece movement. Capture all opponent pieces to win.',
    category: 'Board Game',
    thumbnail: '🔴',
    pixelIcon: '●',
    difficulty: 'Medium',
    players: '2',
    rating: 4.7,
    plays: 6780,
    estimatedTime: '10-30 min',
    rules: [
      '► Pieces move diagonally on dark squares only',
      '► Regular pieces can only move forward',
      '► Capture opponent pieces by jumping over them',
      '► Pieces that reach the end become kings and can move backward',
      '► Win by capturing all opponent pieces or blocking all their moves'
    ],
    howToPlay: [
      'Click on your piece to select it',
      'Click on a valid square to move',
      'Jump over opponent pieces to capture them',
      'Multiple jumps are required if available',
      'Pieces that reach the opposite end become kings'
    ],
    tips: [
      'Protect your back row to delay opponent kings',
      'Try to get kings early for more mobility',
      'Control the center of the board when possible',
      'Look for opportunities to make multiple captures in one turn'
    ]
  },
  'memory-match': {
    id: 'memory-match',
    title: 'MEMORY MATCH',
    description: 'Test your memory with card matching challenges. Find all pairs to win!',
    category: 'Casual',
    thumbnail: '🧠',
    pixelIcon: '▤',
    difficulty: 'Easy',
    players: '1',
    rating: 4.3,
    plays: 5670,
    estimatedTime: '3-8 min',
    rules: [
      '► Click cards to flip them face up',
      '► Find matching pairs of symbols',
      '► Only two cards can be flipped at once',
      '► Matched pairs stay face up',
      '► Complete when all pairs are matched'
    ],
    howToPlay: [
      'Click on any face-down card to flip it',
      'Click a second card to try matching',
      'If cards match, they stay face up',
      'If no match, cards flip back down',
      'Remember card positions for next attempts'
    ],
    tips: [
      'Start from corners and work systematically',
      'Focus and remember card positions',
      'Work quickly for bonus points',
      'Use visual memory techniques'
    ]
  },
  'word-puzzle': {
    id: 'word-puzzle',
    title: 'WORD PUZZLE',
    description: 'Hangman-style word guessing game. Solve puzzles from different categories.',
    category: 'Puzzle',
    thumbnail: '📝',
    pixelIcon: '≡',
    difficulty: 'Medium',
    players: '1',
    rating: 4.6,
    plays: 4230,
    estimatedTime: '2-10 min',
    rules: [
      '► Guess the word from the given definition',
      '► Click letters or type the full word',
      '► Wrong guesses add to the hangman drawing',
      '► Game ends with 6 wrong guesses',
      '► Win by guessing the complete word'
    ],
    howToPlay: [
      'Read the definition carefully',
      'Click letters to guess one by one',
      'Or type your full word guess',
      'Use hints if you\'re stuck',
      'Solve before making 6 mistakes'
    ],
    tips: [
      'Start with common vowels (A, E, I, O, U)',
      'Try frequent consonants (R, S, T, L, N)',
      'Consider the word category for clues',
      'Use hints wisely - they cost points'
    ]
  },
  'snake': {
    id: 'snake',
    title: 'SNAKE GAME',
    description: 'Classic arcade game - eat food, grow longer, avoid walls and yourself!',
    category: 'Casual',
    thumbnail: '🐍',
    pixelIcon: '∼',
    difficulty: 'Easy',
    players: '1',
    rating: 4.4,
    plays: 9870,
    estimatedTime: '3-15 min',
    rules: [
      '► Control the snake using arrow keys or WASD',
      '► Eat food to grow longer and gain points',
      '► Avoid hitting walls or your own tail',
      '► Game ends when snake crashes',
      '► Score increases with different food types'
    ],
    howToPlay: [
      'Use arrow keys or WASD to change direction',
      'Guide snake to food items on the board',
      'Snake grows longer with each food eaten',
      'Speed increases as you level up',
      'Try to achieve the highest score possible'
    ],
    tips: [
      'Plan your path to avoid getting trapped',
      'Stay near the center when possible',
      'Don\'t rush - control is more important than speed',
      'Look for bonus food for extra points'
    ]
  },
  'puzzle-sliding': {
    id: 'puzzle-sliding',
    title: 'SLIDING PUZZLE',
    description: 'Arrange numbered tiles to complete the sequence. Multiple difficulty levels.',
    category: 'Puzzle',
    thumbnail: '🔢',
    pixelIcon: '▦',
    difficulty: 'Hard',
    players: '1',
    rating: 4.2,
    plays: 3450,
    estimatedTime: '5-30 min',
    rules: [
      '► Click tiles adjacent to empty space to move them',
      '► Arrange tiles in numerical order (1, 2, 3...)',
      '► Empty space should be in bottom-right corner',
      '► Complete puzzle in fewest moves possible',
      '► Choose from 3x3 to 6x6 grid sizes'
    ],
    howToPlay: [
      'Select puzzle size (3x3 to 6x6)',
      'Click Start Game to shuffle tiles',
      'Click tiles next to empty space to move',
      'Green tiles are in correct position',
      'Arrange all tiles in numerical sequence'
    ],
    tips: [
      'Solve top row and left column first',
      'Use corner strategy for complex moves',
      'Work systematically from top to bottom',
      'Practice smaller sizes before attempting larger'
    ]
  },
  'pacman': {
    id: 'pacman',
    title: 'PACMAN',
    description: 'Classic arcade maze game - eat dots, avoid ghosts, and clear all levels!',
    category: 'Casual',
    thumbnail: '🟡',
    pixelIcon: '◐',
    difficulty: 'Medium',
    players: '1',
    rating: 4.8,
    plays: 12500,
    estimatedTime: '5-20 min',
    rules: [
      '► Navigate the maze using WASD or arrow keys',
      '► Eat all dots to advance to the next level',
      '► Power pellets make ghosts vulnerable for a short time',
      '► Avoid ghosts when they are not blue (frightened)',
      '► Earn bonus points by eating frightened ghosts'
    ],
    howToPlay: [
      'Use WASD or arrow keys to move Pacman',
      'Eat dots to score points and clear the level',
      'Collect power pellets to turn ghosts blue',
      'Eat blue ghosts for bonus points',
      'Complete all levels with your 3 lives'
    ],
    tips: [
      'Plan your path to avoid getting cornered',
      'Save power pellets for when you really need them',
      'Learn ghost movement patterns for better strategy',
      'Use tunnels to escape from difficult situations'
    ]
  },
  '2048': {
    id: '2048',
    title: '2048',
    description: 'Addictive number puzzle - combine tiles to reach the magical 2048 tile!',
    category: 'Puzzle',
    thumbnail: '🔢',
    pixelIcon: '■',
    difficulty: 'Medium',
    players: '1',
    rating: 4.7,
    plays: 9800,
    estimatedTime: '5-20 min',
    rules: [
      '► Use WASD or arrow keys to move all tiles in one direction',
      '► When two tiles with the same number touch, they merge into one',
      '► After each move, a new tile (2 or 4) appears randomly',
      '► Goal is to create a tile with the number 2048',
      '► Game ends when no more moves are possible'
    ],
    howToPlay: [
      'Use WASD or arrow keys to slide tiles',
      'Tiles with matching numbers merge when they collide',
      'Plan your moves to create larger number combinations',
      'Try to keep your highest tile in a corner',
      'Reach 2048 to win, but you can continue playing for higher scores'
    ],
    tips: [
      'Keep your highest number tile in one corner',
      'Build numbers in ascending order along one edge',
      'Don\'t move tiles randomly - have a strategy',
      'Focus on merging smaller numbers first'
    ]
  }
};

const GameComponent: React.FC<{ gameId: string }> = ({ gameId }) => {
  switch (gameId) {
    case 'tetris':
      return <TetrisGame />;
    case 'tic-tac-toe':
      return <TicTacToeGame />;
    case 'checkers':
      return <CheckersGame />;
    case 'memory-match':
      return <MemoryMatchGame />;
    case 'word-puzzle':
      return <WordPuzzleGame />;
    case 'snake':
      return <SnakeGame />;
    case 'puzzle-sliding':
      return <SlidingPuzzleGame />;
    case 'pacman':
      return <PacmanGame />;
    case '2048':
      return <Game2048 />;
    case '8ball-pool':
      return <EightBallPoolGame />;
    case 'warships':
      return <WarshipsGame />;
    case 'connect4':
      return <Connect4Game />;
    default:
      return (
        <div className="text-center py-12">
          <div className="text-6xl mb-4 pixelated">🚧</div>
          <h3 className="text-xl font-retro text-retro-text mb-2">COMING SOON</h3>
          <p className="text-retro-muted font-retro-alt">► This game is under development ◄</p>
          <div className="flex justify-center gap-2 mt-4 text-retro-accent">
            <span className="animate-pixel-bounce">●</span>
            <span className="animate-pixel-bounce" style={{animationDelay: '0.2s'}}>●</span>
            <span className="animate-pixel-bounce" style={{animationDelay: '0.4s'}}>●</span>
          </div>
        </div>
      );
  }
};

export default function GamePage({ params }: { params: { gameId: string } }): JSX.Element {
  const gameInfo = gamesData[params.gameId];

  if (!gameInfo) {
    return (
      <main className="min-h-screen bg-retro-bg pt-12 scanlines">
        {/* Theme Toggle */}
        <div className="fixed top-4 right-4 z-50">
          <ThemeToggle />
        </div>
        
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center py-12">
            <div className="text-6xl mb-4 pixelated">🎮</div>
            <h1 className="text-3xl font-retro text-retro-text mb-4 retro-glow">GAME NOT FOUND</h1>
            <p className="text-retro-muted mb-8 font-retro-alt">► The game you're looking for doesn't exist ◄</p>
            <Link href="/">
              <Button className="retro-button bg-retro-accent hover:bg-retro-border text-retro-bg font-retro">
                <ArrowLeft className="w-4 h-4 mr-2" />
                ► BACK TO ARCADE ◄
              </Button>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-retro-bg pt-12 scanlines">
      {/* Theme Toggle */}
      <div className="fixed top-4 right-4 z-50">
        <ThemeToggle />
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-12">
        {/* Navigation */}
        <div className="mb-6 animate__animated animate__fadeInDown">
          <Link href="/">
            <Button className="retro-button bg-retro-surface hover:bg-retro-accent text-retro-text hover:text-retro-bg border-retro-border hover:border-retro-accent font-retro">
              <ArrowLeft className="w-4 h-4 mr-2" />
              ◄ BACK TO ARCADE
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Game Panel */}
          <div className="lg:col-span-2">
            <Card className="retro-card bg-retro-surface border-retro-border shadow-retro animate__animated animate__fadeInLeft">
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="text-4xl pixelated">{gameInfo.thumbnail}</div>
                    <div className="absolute -top-1 -right-1 text-retro-accent text-lg font-retro">
                      {gameInfo.pixelIcon}
                    </div>
                  </div>
                  <div>
                    <CardTitle className="text-2xl font-retro text-retro-text retro-glow">{gameInfo.title}</CardTitle>
                    <p className="text-retro-muted mt-1 font-retro-alt">{gameInfo.description}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <GameComponent gameId={params.gameId} />
              </CardContent>
            </Card>
          </div>

          {/* Game Info Sidebar */}
          <div className="space-y-6 animate__animated animate__fadeInRight">
            {/* Game Stats */}
            <Card className="retro-card bg-retro-surface border-retro-border shadow-retro">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-retro text-retro-text">
                  <Trophy className="w-5 h-5 text-retro-accent animate-pixel-bounce" />
                  GAME STATS
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-retro-warning animate-retro-pulse" />
                    <span className="text-sm font-retro-alt text-retro-muted">Rating</span>
                  </div>
                  <span className="font-retro text-retro-accent">{gameInfo.rating}/5</span>
                </div>
                <Separator className="bg-retro-border" />
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-retro-info animate-retro-pulse" />
                    <span className="text-sm font-retro-alt text-retro-muted">Players</span>
                  </div>
                  <span className="font-retro text-retro-text">{gameInfo.players}</span>
                </div>
                <Separator className="bg-retro-border" />
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-retro-success animate-retro-pulse" />
                    <span className="text-sm font-retro-alt text-retro-muted">Play Time</span>
                  </div>
                  <span className="font-retro text-retro-text">{gameInfo.estimatedTime}</span>
                </div>
                <Separator className="bg-retro-border" />
                <div className="flex items-center justify-between">
                  <span className="text-sm font-retro-alt text-retro-muted">Difficulty</span>
                  <Badge 
                    className={`font-retro border-2 ${
                      gameInfo.difficulty === 'Easy' ? 'border-retro-success text-retro-success bg-transparent' :
                      gameInfo.difficulty === 'Medium' ? 'border-retro-warning text-retro-warning bg-transparent' :
                      'border-retro-error text-retro-error bg-transparent'
                    }`}
                  >
                    {gameInfo.difficulty.toUpperCase()}
                  </Badge>
                </div>
                <Separator className="bg-retro-border" />
                <div className="flex items-center justify-between">
                  <span className="text-sm font-retro-alt text-retro-muted">Total Plays</span>
                  <span className="font-retro text-retro-accent">{gameInfo.plays.toLocaleString()}</span>
                </div>
              </CardContent>
            </Card>

            {/* How to Play */}
            <Card className="retro-card bg-retro-surface border-retro-border shadow-retro">
              <CardHeader>
                <CardTitle className="text-lg font-retro text-retro-text flex items-center gap-2">
                  <span className="text-retro-info animate-pixel-bounce">►</span>
                  HOW TO PLAY
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="space-y-2 text-sm">
                  {gameInfo.howToPlay.map((step: string, index: number) => (
                    <li key={index} className="flex gap-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-retro-accent text-retro-bg border border-retro-border font-retro text-xs font-bold flex items-center justify-center pixelated">
                        {index + 1}
                      </span>
                      <span className="text-retro-muted font-retro-alt">{step}</span>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>

            {/* Game Rules */}
            <Card className="retro-card bg-retro-surface border-retro-border shadow-retro">
              <CardHeader>
                <CardTitle className="text-lg font-retro text-retro-text flex items-center gap-2">
                  <span className="text-retro-warning animate-pixel-bounce">♦</span>
                  GAME RULES
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  {gameInfo.rules.map((rule: string, index: number) => (
                    <li key={index} className="flex gap-3">
                      <span className="flex-shrink-0 w-2 h-2 bg-retro-accent mt-2 pixelated"></span>
                      <span className="text-retro-muted font-retro-alt">{rule}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Tips & Strategy */}
            <Card className="retro-card bg-retro-surface border-retro-border shadow-retro">
              <CardHeader>
                <CardTitle className="text-lg font-retro text-retro-text flex items-center gap-2">
                  <span className="text-retro-warning animate-pixel-bounce">★</span>
                  TIPS & STRATEGY
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  {gameInfo.tips.map((tip: string, index: number) => (
                    <li key={index} className="flex gap-3">
                      <span className="text-retro-warning text-lg animate-pixel-bounce">●</span>
                      <span className="text-retro-muted font-retro-alt">{tip}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Footer decoration */}
        <div className="text-center mt-12 pt-8 border-t-2 border-retro-border">
          <div className="flex justify-center gap-4 text-retro-accent text-xl mb-4">
            <span className="animate-pixel-bounce">◆</span>
            <span className="animate-pixel-bounce" style={{animationDelay: '0.2s'}}>◇</span>
            <span className="animate-pixel-bounce" style={{animationDelay: '0.4s'}}>◆</span>
          </div>
          <p className="font-retro-alt text-sm text-retro-muted">► RETRO GAMING EXPERIENCE ◄</p>
        </div>
      </div>
    </main>
  );
}