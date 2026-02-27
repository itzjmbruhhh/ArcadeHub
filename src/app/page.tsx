'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Gamepad2, Trophy, Star, Users, TrendingUp, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ThemeToggle } from '@/components/theme-toggle';
import 'animate.css';
import { sdk } from "@farcaster/miniapp-sdk";

interface Game {
  id: string;
  title: string;
  description: string;
  category: 'puzzle' | 'strategy' | 'board' | 'casual';
  thumbnail: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  players: string;
  rating: number;
  plays: number;
  featured?: boolean;
  trending?: boolean;
  pixelIcon?: string;
}

const games: Game[] = [
  {
    id: 'tetris',
    title: 'Tetris',
    description: 'Classic falling blocks puzzle game with explosive combos',
    category: 'puzzle',
    thumbnail: '🧩',
    pixelIcon: '▣',
    difficulty: 'Medium',
    players: '1',
    rating: 4.8,
    plays: 15420,
    featured: true,
    trending: true
  },
  {
    id: 'tic-tac-toe',
    title: 'Tic Tac Toe',
    description: 'The classic strategy game for two players',
    category: 'strategy',
    thumbnail: '⭕',
    pixelIcon: '⚬',
    difficulty: 'Easy',
    players: '2',
    rating: 4.5,
    plays: 8950,
    featured: true
  },
  {
    id: 'checkers',
    title: 'Checkers',
    description: 'Traditional board game with strategic piece movement',
    category: 'board',
    thumbnail: '🔴',
    pixelIcon: '●',
    difficulty: 'Medium',
    players: '2',
    rating: 4.7,
    plays: 6780,
    featured: true
  },
  {
    id: 'pacman',
    title: 'Pacman',
    description: 'Classic arcade maze game - eat dots and avoid ghosts',
    category: 'casual',
    thumbnail: '🟡',
    pixelIcon: '◐',
    difficulty: 'Medium',
    players: '1',
    rating: 4.8,
    plays: 12500,
    featured: true,
    trending: true
  },
  {
    id: '2048',
    title: '2048',
    description: 'Addictive number puzzle - combine tiles to reach 2048',
    category: 'puzzle',
    thumbnail: '🔢',
    pixelIcon: '■',
    difficulty: 'Medium',
    players: '1',
    rating: 4.7,
    plays: 9800,
    featured: true
  },
  {
    id: '8ball-pool',
    title: '8-Ball Pool',
    description: 'Classic billiards game - pot your balls then the 8-ball to win',
    category: 'casual',
    thumbnail: '🎱',
    pixelIcon: '●',
    difficulty: 'Medium',
    players: '2',
    rating: 4.6,
    plays: 11250,
    featured: true,
    trending: true
  },
  {
    id: 'warships',
    title: 'Battleship',
    description: 'Naval warfare strategy - sink all enemy ships to victory',
    category: 'strategy',
    thumbnail: '🚢',
    pixelIcon: '▬',
    difficulty: 'Medium',
    players: '2',
    rating: 4.7,
    plays: 9890,
    featured: true
  },
  {
    id: 'connect4',
    title: 'Connect 4',
    description: 'Connect four discs in a row to win this classic strategy game',
    category: 'strategy',
    thumbnail: '🔴',
    pixelIcon: '●',
    difficulty: 'Medium',
    players: '2',
    rating: 4.5,
    plays: 7650,
    trending: true
  },
  {
    id: 'memory-match',
    title: 'Memory Match',
    description: 'Test your memory with card matching challenges',
    category: 'casual',
    thumbnail: '🧠',
    pixelIcon: '▤',
    difficulty: 'Easy',
    players: '1',
    rating: 4.3,
    plays: 5670
  },
  {
    id: 'word-puzzle',
    title: 'Word Puzzle',
    description: 'Find hidden words in letter grids',
    category: 'puzzle',
    thumbnail: '📝',
    pixelIcon: '≡',
    difficulty: 'Medium',
    players: '1',
    rating: 4.6,
    plays: 4230
  },
  {
    id: 'snake',
    title: 'Snake Game',
    description: 'Classic arcade game - grow your snake and avoid walls',
    category: 'casual',
    thumbnail: '🐍',
    pixelIcon: '∼',
    difficulty: 'Easy',
    players: '1',
    rating: 4.4,
    plays: 9870
  },
  {
    id: 'puzzle-sliding',
    title: 'Sliding Puzzle',
    description: 'Arrange tiles to complete the picture',
    category: 'puzzle',
    thumbnail: '🔢',
    pixelIcon: '▦',
    difficulty: 'Hard',
    players: '1',
    rating: 4.2,
    plays: 3450
  }
];

const categories = [
  { id: 'all', name: 'ALL GAMES', icon: Gamepad2, pixelIcon: '♦' },
  { id: 'puzzle', name: 'PUZZLES', icon: Search, pixelIcon: '◊' },
  { id: 'strategy', name: 'STRATEGY', icon: Trophy, pixelIcon: '▲' },
  { id: 'board', name: 'BOARD', icon: Star, pixelIcon: '★' },
  { id: 'casual', name: 'CASUAL', icon: Users, pixelIcon: '♠' }
];

const GameCard: React.FC<{ game: Game; index: number }> = ({ game, index }) => {
  const [isHovered, setIsHovered] = useState<boolean>(false);

  return (
    <Card 
      className="group retro-card hover:shadow-retro-hover transition-all duration-200 cursor-pointer bg-retro-surface border-retro-border hover:border-retro-accent animate__animated animate__fadeInUp hover:scale-105 scanlines"
      style={{ animationDelay: `${index * 100}ms` }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="relative">
            <div className={`text-4xl mb-2 transition-all duration-200 ${isHovered ? 'animate-pixel-bounce' : ''} pixelated`}>
              {game.thumbnail}
            </div>
            <div className="absolute -top-1 -right-1 text-retro-accent text-lg font-retro">
              {game.pixelIcon}
            </div>
          </div>
          <div className="flex flex-col gap-1">
            {game.featured && (
              <Badge className="bg-retro-accent text-retro-bg text-xs font-retro border-0 px-2 py-1">
                ★ FEAT
              </Badge>
            )}
            {game.trending && (
              <Badge className="bg-retro-error text-white text-xs font-retro border-0 px-2 py-1 animate-retro-pulse">
                ▲ HOT
              </Badge>
            )}
          </div>
        </div>
        <CardTitle className={`text-lg font-retro text-retro-text group-hover:text-retro-accent transition-colors ${isHovered ? 'retro-glow-animate' : ''}`}>
          {game.title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-retro-muted mb-3 line-clamp-2 font-retro-alt">{game.description}</p>
        <div className="flex items-center justify-between text-xs text-retro-muted mb-4 font-retro-alt">
          <div className="flex items-center gap-2">
            <span className="text-retro-warning">★ {game.rating}</span>
            <span className="text-retro-info">♦ {game.players}P</span>
            <Badge 
              variant="outline" 
              className={`text-xs font-retro border-2 ${
                game.difficulty === 'Easy' ? 'border-retro-success text-retro-success' :
                game.difficulty === 'Medium' ? 'border-retro-warning text-retro-warning' :
                'border-retro-error text-retro-error'
              }`}
            >
              {game.difficulty.toUpperCase()}
            </Badge>
          </div>
          <span className="text-retro-accent font-retro-alt font-bold">{game.plays.toLocaleString()}</span>
        </div>
        <Link href={`/games/${game.id}`} className="w-full">
          <Button className="w-full retro-button bg-retro-accent hover:bg-retro-border text-retro-bg font-retro text-sm hover:shadow-retro-hover transition-all duration-200">
            ► PLAY NOW ◄
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
};

export default function GameHub(): JSX.Element {
    useEffect(() => {
      const initializeFarcaster = async () => {
        try {
          await new Promise(resolve => setTimeout(resolve, 100));
          if (document.readyState !== 'complete') {
            await new Promise(resolve => {
              if (document.readyState === 'complete') {
                resolve(void 0);
              } else {
                window.addEventListener('load', () => resolve(void 0), { once: true });
              }

            });
          }

          await sdk.actions.ready();
          console.log("Farcaster SDK initialized successfully - app fully loaded");
        } catch (error) {
          console.error('Failed to initialize Farcaster SDK:', error);
          setTimeout(async () => {
            try {
              await sdk.actions.ready();
              console.log('Farcaster SDK initialized on retry');
            } catch (retryError) {
              console.error('Farcaster SDK retry failed:', retryError);
            }

          }, 1000);
        }

      };
      initializeFarcaster();
    }, []);
  
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const filteredGames = games.filter((game: Game): boolean => {
    const matchesSearch = searchTerm === '' || 
                         game.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         game.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         game.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         game.difficulty.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || game.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const featuredGames = games.filter((game: Game): boolean => game.featured);
  const trendingGames = games.filter((game: Game): boolean => game.trending);

  return (
    <main className="min-h-screen bg-retro-bg pt-12 scanlines">
      {/* Theme Toggle */}
      <div className="fixed top-4 right-4 z-50">
        <ThemeToggle />
      </div>

      {/* Header */}
      <div className={`text-center py-12 px-4 ${isLoaded ? 'animate__animated animate__fadeInDown' : ''}`}>
        <div className="relative inline-block mb-6">
          <div className="text-6xl mb-4 animate__animated animate__bounceIn animate__delay-1s pixelated">
            🎮
          </div>
          <div className="absolute -top-2 -left-2 text-retro-accent text-2xl font-retro animate-pixel-bounce">
            ◆
          </div>
          <div className="absolute -top-2 -right-2 text-retro-warning text-2xl font-retro animate-pixel-bounce" style={{animationDelay: '0.5s'}}>
            ◇
          </div>
        </div>
        
        <h1 className="text-5xl font-retro text-retro-text mb-4 retro-glow-animate">
          RETRO ARCADE
        </h1>
        <div className="flex items-center justify-center gap-2 mb-4">
          <span className="text-retro-accent text-2xl animate-pixel-bounce">▲</span>
          <h2 className="text-2xl font-retro-alt text-retro-accent">GAME HUB</h2>
          <span className="text-retro-accent text-2xl animate-pixel-bounce" style={{animationDelay: '0.3s'}}>▲</span>
        </div>
        <p className="text-lg text-retro-muted max-w-2xl mx-auto font-retro-alt">
          ► YOUR ULTIMATE DESTINATION FOR PIXEL-PERFECT MINI GAMES ◄
        </p>
        <div className="flex justify-center gap-4 mt-4 text-retro-accent text-sm font-retro-alt">
          <span className="animate-retro-pulse">● PLAY INSTANTLY</span>
          <span className="animate-retro-pulse" style={{animationDelay: '0.5s'}}>● COMPETE ONLINE</span>
          <span className="animate-retro-pulse" style={{animationDelay: '1s'}}>● HAVE FUN</span>
        </div>
      </div>

      {/* Search Bar */}
      <div className={`max-w-md mx-auto px-4 mb-8 ${isLoaded ? 'animate__animated animate__fadeInUp animate__delay-2s' : ''}`}>
        <div className="relative">
          <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 transition-colors duration-200 ${
            searchTerm ? 'text-retro-accent animate-retro-pulse' : 'text-retro-muted'
          }`} />
          <Input
            placeholder="SEARCH GAMES, CATEGORY, DIFFICULTY..."
            value={searchTerm}
            onChange={(e: React.ChangeEvent<HTMLInputElement>): void => setSearchTerm(e.target.value)}
            className="pl-10 pr-10 py-6 text-lg retro-input bg-retro-surface border-2 border-retro-border focus:border-retro-accent text-retro-text font-retro-alt placeholder:text-retro-muted placeholder:font-retro-alt shadow-retro"
          />
          <div className={`absolute right-3 top-1/2 transform -translate-y-1/2 text-lg transition-all duration-200 ${
            searchTerm ? 'text-retro-accent animate-pixel-bounce' : 'text-retro-muted'
          }`}>
            {searchTerm ? '◄' : '►'}
          </div>
          {searchTerm && (
            <div className="absolute -bottom-8 left-0 right-0 text-center">
              <Badge className="bg-retro-accent text-retro-bg text-xs font-retro px-2 py-1">
                {filteredGames.length} RESULT{filteredGames.length !== 1 ? 'S' : ''} FOUND
              </Badge>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-12">
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
          {/* Category Tabs */}
          <div className="w-full mb-8 retro-card bg-retro-surface border-retro-border shadow-retro p-0 overflow-hidden">
            <TabsList className="grid w-full grid-cols-5 h-auto bg-transparent border-0 shadow-none p-0 gap-0">
              {categories.map((category, index) => (
                <TabsTrigger 
                  key={category.id} 
                  value={category.id} 
                  className={`flex flex-col items-center gap-1 py-4 px-2 rounded-none border-0 bg-transparent
                    data-[state=active]:bg-retro-accent data-[state=active]:text-retro-bg 
                    data-[state=inactive]:bg-retro-surface data-[state=inactive]:text-retro-text
                    hover:bg-retro-border hover:text-retro-bg 
                    transition-all duration-200 font-retro-alt text-xs relative
                    ${index !== categories.length - 1 ? 'border-r-2 border-retro-border' : ''}
                  `}
                >
                  <span className="text-lg pixelated">{category.pixelIcon}</span>
                  <span className="text-xs font-bold">{category.name}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <TabsContent value={selectedCategory}>
            {/* Featured Section */}
            {selectedCategory === 'all' && (
              <>
                <div className="mb-12">
                  <div className="flex items-center justify-center gap-4 mb-6">
                    <span className="text-retro-accent text-2xl animate-pixel-bounce">★</span>
                    <h2 className="text-2xl font-retro text-retro-text retro-glow">FEATURED GAMES</h2>
                    <span className="text-retro-accent text-2xl animate-pixel-bounce" style={{animationDelay: '0.3s'}}>★</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {featuredGames.map((game: Game, index: number) => (
                      <GameCard key={game.id} game={game} index={index} />
                    ))}
                  </div>
                </div>

                {/* Trending Section */}
                <div className="mb-12">
                  <div className="flex items-center justify-center gap-4 mb-6">
                    <span className="text-retro-error text-2xl animate-pixel-bounce">▲</span>
                    <h2 className="text-2xl font-retro text-retro-text retro-glow">TRENDING NOW</h2>
                    <span className="text-retro-error text-2xl animate-pixel-bounce" style={{animationDelay: '0.3s'}}>▲</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {trendingGames.map((game: Game, index: number) => (
                      <GameCard key={game.id} game={game} index={index} />
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* All Games */}
            <div>
              <div className="flex items-center justify-center gap-4 mb-6">
                <span className="text-retro-accent text-2xl animate-pixel-bounce">♦</span>
                <h2 className="text-2xl font-retro text-retro-text retro-glow">
                  {selectedCategory === 'all' ? 'ALL GAMES' : categories.find((c) => c.id === selectedCategory)?.name}
                </h2>
                <Badge variant="outline" className="ml-2 border-retro-accent text-retro-accent font-retro">
                  {filteredGames.length} GAMES
                </Badge>
                <span className="text-retro-accent text-2xl animate-pixel-bounce" style={{animationDelay: '0.3s'}}>♦</span>
              </div>
              
              {filteredGames.length === 0 ? (
                <div className="text-center py-12 retro-card bg-retro-surface border-retro-border mx-auto max-w-md">
                  <div className="text-6xl mb-4 pixelated">🔍</div>
                  <h3 className="text-xl font-retro text-retro-text mb-2">NO GAMES FOUND</h3>
                  <p className="text-retro-muted font-retro-alt">► ADJUST YOUR SEARCH OR CATEGORY ◄</p>
                  <div className="flex justify-center gap-2 mt-4 text-retro-accent">
                    <span className="animate-pixel-bounce">●</span>
                    <span className="animate-pixel-bounce" style={{animationDelay: '0.2s'}}>●</span>
                    <span className="animate-pixel-bounce" style={{animationDelay: '0.4s'}}>●</span>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredGames.map((game: Game, index: number) => (
                    <GameCard key={game.id} game={game} index={index} />
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Stats Section */}
      <div className="bg-retro-surface/50 border-t-2 border-retro-border py-12 mt-12 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-retro text-retro-text retro-glow mb-2">ARCADE STATS</h3>
            <div className="flex justify-center gap-2 text-retro-accent">
              <span className="animate-pixel-bounce">▬</span>
              <span className="animate-pixel-bounce" style={{animationDelay: '0.2s'}}>▬</span>
              <span className="animate-pixel-bounce" style={{animationDelay: '0.4s'}}>▬</span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div className="retro-card bg-retro-surface border-retro-border p-4">
              <div className="text-3xl font-retro text-retro-accent animate-retro-pulse pixelated">
                {games.length}
              </div>
              <div className="text-retro-muted font-retro-alt">TOTAL GAMES</div>
              <div className="text-retro-accent text-lg mt-1">♦</div>
            </div>
            <div className="retro-card bg-retro-surface border-retro-border p-4">
              <div className="text-3xl font-retro text-retro-accent animate-retro-pulse pixelated">
                {games.reduce((sum: number, game: Game): number => sum + game.plays, 0).toLocaleString()}
              </div>
              <div className="text-retro-muted font-retro-alt">TOTAL PLAYS</div>
              <div className="text-retro-warning text-lg mt-1">★</div>
            </div>
            <div className="retro-card bg-retro-surface border-retro-border p-4">
              <div className="text-3xl font-retro text-retro-success animate-retro-pulse pixelated">4.6</div>
              <div className="text-retro-muted font-retro-alt">AVG RATING</div>
              <div className="text-retro-success text-lg mt-1">▲</div>
            </div>
            <div className="retro-card bg-retro-surface border-retro-border p-4">
              <div className="text-3xl font-retro text-retro-error animate-retro-pulse pixelated">24/7</div>
              <div className="text-retro-muted font-retro-alt">ALWAYS ON</div>
              <div className="text-retro-error text-lg mt-1">●</div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Decoration */}
      <div className="text-center py-8 text-retro-muted">
        <div className="flex justify-center gap-4 text-retro-accent text-xl mb-4">
          <span className="animate-pixel-bounce">◆</span>
          <span className="animate-pixel-bounce" style={{animationDelay: '0.2s'}}>◇</span>
          <span className="animate-pixel-bounce" style={{animationDelay: '0.4s'}}>◆</span>
          <span className="animate-pixel-bounce" style={{animationDelay: '0.6s'}}>◇</span>
        </div>
        <p className="font-retro-alt text-sm">► RETRO GAMING EXPERIENCE ◄</p>
      </div>
    </main>
  );
}