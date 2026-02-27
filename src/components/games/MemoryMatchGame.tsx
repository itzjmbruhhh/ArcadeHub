'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface GameCard {
  id: number;
  value: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const MemoryMatchGame: React.FC = () => {
  const [cards, setCards] = useState<GameCard[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [gameState, setGameState] = useState<'playing' | 'won'>('playing');
  const [timeElapsed, setTimeElapsed] = useState<number>(0);
  const [isLocked, setIsLocked] = useState<boolean>(false);

  // Card symbols for memory game
  const symbols = ['🎮', '🎯', '🎲', '🎪', '🎨', '🎭', '🎪', '🎨'];

  const initializeGame = useCallback(() => {
    // Create pairs of cards
    const cardPairs = [...symbols, ...symbols];
    
    // Shuffle cards using Fisher-Yates algorithm
    for (let i = cardPairs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cardPairs[i], cardPairs[j]] = [cardPairs[j], cardPairs[i]];
    }

    // Create card objects
    const gameCards: GameCard[] = cardPairs.map((symbol, index) => ({
      id: index,
      value: symbol,
      isFlipped: false,
      isMatched: false
    }));

    setCards(gameCards);
    setFlippedCards([]);
    setMoves(0);
    setScore(0);
    setGameState('playing');
    setTimeElapsed(0);
    setIsLocked(false);
  }, []);

  // Initialize game on mount
  useEffect(() => {
    initializeGame();
  }, [initializeGame]);

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (gameState === 'playing') {
      interval = setInterval(() => {
        setTimeElapsed(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameState]);

  // Handle card flipping
  const flipCard = (cardId: number): void => {
    if (isLocked) return;
    
    const card = cards.find(c => c.id === cardId);
    if (!card || card.isFlipped || card.isMatched) return;

    setCards(prevCards => 
      prevCards.map(c => 
        c.id === cardId ? { ...c, isFlipped: true } : c
      )
    );

    const newFlippedCards = [...flippedCards, cardId];
    setFlippedCards(newFlippedCards);

    if (newFlippedCards.length === 2) {
      setMoves(prev => prev + 1);
      setIsLocked(true);
      
      const [firstId, secondId] = newFlippedCards;
      const firstCard = cards.find(c => c.id === firstId);
      const secondCard = cards.find(c => c.id === secondId);

      if (firstCard?.value === secondCard?.value) {
        // Match found!
        setScore(prev => prev + 100 - Math.min(timeElapsed, 50)); // Bonus for speed
        
        setTimeout(() => {
          setCards(prevCards =>
            prevCards.map(c =>
              c.id === firstId || c.id === secondId
                ? { ...c, isMatched: true }
                : c
            )
          );
          setFlippedCards([]);
          setIsLocked(false);
          
          // Check if game is won
          const remainingCards = cards.filter(c => 
            c.id !== firstId && c.id !== secondId && !c.isMatched
          );
          if (remainingCards.length === 0) {
            setGameState('won');
          }
        }, 1000);
      } else {
        // No match
        setTimeout(() => {
          setCards(prevCards =>
            prevCards.map(c =>
              c.id === firstId || c.id === secondId
                ? { ...c, isFlipped: false }
                : c
            )
          );
          setFlippedCards([]);
          setIsLocked(false);
        }, 1500);
      }
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">🧠 Memory Match</h1>
          <p className="text-gray-600">Find matching pairs of cards!</p>
        </div>

        {/* Game Stats */}
        <div className="flex justify-center gap-4 mb-8">
          <Badge variant="outline" className="text-lg p-3">
            Moves: {moves}
          </Badge>
          <Badge variant="outline" className="text-lg p-3">
            Score: {score}
          </Badge>
          <Badge variant="outline" className="text-lg p-3">
            Time: {formatTime(timeElapsed)}
          </Badge>
        </div>

        {/* Game Board */}
        <Card className="mb-8 bg-white/80 backdrop-blur-sm border-2">
          <CardContent className="p-8">
            <div className="grid grid-cols-4 gap-4 max-w-md mx-auto">
              {cards.map((card) => (
                <div
                  key={card.id}
                  onClick={() => flipCard(card.id)}
                  className={`
                    w-16 h-16 rounded-lg border-2 flex items-center justify-center cursor-pointer
                    transition-all duration-300 text-2xl font-bold
                    ${card.isFlipped || card.isMatched 
                      ? card.isMatched 
                        ? 'bg-green-200 border-green-400 text-green-800 scale-105'
                        : 'bg-blue-200 border-blue-400 text-blue-800'
                      : 'bg-gray-200 border-gray-300 hover:bg-gray-300 hover:scale-105'
                    }
                    ${isLocked && !card.isFlipped ? 'cursor-not-allowed opacity-50' : ''}
                  `}
                >
                  {card.isFlipped || card.isMatched ? card.value : '?'}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Game Over Screen */}
        {gameState === 'won' && (
          <Card className="mb-8 bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-200">
            <CardHeader>
              <CardTitle className="text-center text-2xl text-green-700">
                🎉 Congratulations! 🎉
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-lg text-gray-700">
                You completed the Memory Match game!
              </p>
              <div className="flex justify-center gap-6">
                <Badge variant="outline" className="text-lg p-3">
                  Final Score: {score}
                </Badge>
                <Badge variant="outline" className="text-lg p-3">
                  Moves: {moves}
                </Badge>
                <Badge variant="outline" className="text-lg p-3">
                  Time: {formatTime(timeElapsed)}
                </Badge>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Controls */}
        <div className="text-center">
          <Button 
            onClick={initializeGame}
            className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 text-lg"
          >
            {gameState === 'won' ? 'Play Again' : 'New Game'}
          </Button>
        </div>

        {/* Instructions */}
        <Card className="mt-8 bg-white/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-center text-gray-700">How to Play</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center text-gray-600 space-y-2">
              <p>• Click cards to flip them over</p>
              <p>• Find matching pairs of symbols</p>
              <p>• Complete the game with the fewest moves</p>
              <p>• Faster completion gives bonus points!</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MemoryMatchGame;