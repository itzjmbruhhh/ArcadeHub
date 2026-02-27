'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface WordPuzzle {
  word: string;
  definition: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

const WordPuzzleGame: React.FC = () => {
  const [currentPuzzle, setCurrentPuzzle] = useState<WordPuzzle | null>(null);
  const [userGuess, setUserGuess] = useState<string>('');
  const [guessedLetters, setGuessedLetters] = useState<Set<string>>(new Set());
  const [wrongGuesses, setWrongGuesses] = useState<number>(0);
  const [gameState, setGameState] = useState<'playing' | 'won' | 'lost'>('playing');
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [hintsUsed, setHintsUsed] = useState<number>(0);
  const [showHint, setShowHint] = useState<boolean>(false);

  // Word puzzles database
  const puzzles: WordPuzzle[] = [
    { word: 'JAVASCRIPT', definition: 'Popular programming language for web development', category: 'Technology', difficulty: 'medium' },
    { word: 'RAINBOW', definition: 'Colorful arc in the sky after rain', category: 'Nature', difficulty: 'easy' },
    { word: 'TELESCOPE', definition: 'Instrument used to observe distant objects', category: 'Science', difficulty: 'medium' },
    { word: 'BUTTERFLY', definition: 'Insect with colorful wings that undergoes metamorphosis', category: 'Nature', difficulty: 'medium' },
    { word: 'COMPUTER', definition: 'Electronic device that processes data', category: 'Technology', difficulty: 'easy' },
    { word: 'MOUNTAIN', definition: 'Large natural elevation of the earth\'s surface', category: 'Geography', difficulty: 'easy' },
    { word: 'ORCHESTRA', definition: 'Large group of musicians playing together', category: 'Music', difficulty: 'medium' },
    { word: 'QUANTUM', definition: 'Smallest discrete quantity of physical property', category: 'Science', difficulty: 'hard' },
    { word: 'ADVENTURE', definition: 'Exciting or unusual experience', category: 'General', difficulty: 'medium' },
    { word: 'WISDOM', definition: 'Quality of having experience and good judgment', category: 'General', difficulty: 'medium' },
    { word: 'GALAXY', definition: 'System of millions of stars held together by gravity', category: 'Science', difficulty: 'medium' },
    { word: 'PYRAMID', definition: 'Ancient monument with triangular sides', category: 'History', difficulty: 'easy' }
  ];

  const maxWrongGuesses = 6;

  const getRandomPuzzle = useCallback((): WordPuzzle => {
    return puzzles[Math.floor(Math.random() * puzzles.length)];
  }, []);

  const startNewGame = useCallback(() => {
    const puzzle = getRandomPuzzle();
    setCurrentPuzzle(puzzle);
    setUserGuess('');
    setGuessedLetters(new Set());
    setWrongGuesses(0);
    setGameState('playing');
    setHintsUsed(0);
    setShowHint(false);
  }, [getRandomPuzzle]);

  useEffect(() => {
    startNewGame();
  }, [startNewGame]);

  const guessLetter = (letter: string): void => {
    if (!currentPuzzle || gameState !== 'playing' || guessedLetters.has(letter)) return;

    const newGuessedLetters = new Set(guessedLetters);
    newGuessedLetters.add(letter.toUpperCase());
    setGuessedLetters(newGuessedLetters);

    if (currentPuzzle.word.includes(letter.toUpperCase())) {
      // Check if word is complete
      const isComplete = currentPuzzle.word.split('').every(char => 
        newGuessedLetters.has(char)
      );
      
      if (isComplete) {
        setGameState('won');
        const difficultyBonus = currentPuzzle.difficulty === 'easy' ? 100 : 
                               currentPuzzle.difficulty === 'medium' ? 200 : 300;
        const hintPenalty = hintsUsed * 50;
        const wrongGuessPenalty = wrongGuesses * 25;
        const streakBonus = streak * 25;
        
        const roundScore = Math.max(0, difficultyBonus - hintPenalty - wrongGuessPenalty + streakBonus);
        setScore(prev => prev + roundScore);
        setStreak(prev => prev + 1);
      }
    } else {
      const newWrongGuesses = wrongGuesses + 1;
      setWrongGuesses(newWrongGuesses);
      
      if (newWrongGuesses >= maxWrongGuesses) {
        setGameState('lost');
        setStreak(0);
      }
    }
  };

  const guessWord = (): void => {
    if (!currentPuzzle || gameState !== 'playing') return;

    if (userGuess.toUpperCase() === currentPuzzle.word.toUpperCase()) {
      setGameState('won');
      const difficultyBonus = currentPuzzle.difficulty === 'easy' ? 100 : 
                             currentPuzzle.difficulty === 'medium' ? 200 : 300;
      const wordGuessBonus = 100; // Bonus for guessing the whole word
      const hintPenalty = hintsUsed * 50;
      const streakBonus = streak * 25;
      
      const roundScore = Math.max(0, difficultyBonus + wordGuessBonus - hintPenalty + streakBonus);
      setScore(prev => prev + roundScore);
      setStreak(prev => prev + 1);
    } else {
      const newWrongGuesses = wrongGuesses + 1;
      setWrongGuesses(newWrongGuesses);
      
      if (newWrongGuesses >= maxWrongGuesses) {
        setGameState('lost');
        setStreak(0);
      }
    }
    setUserGuess('');
  };

  const useHint = (): void => {
    if (!currentPuzzle || hintsUsed >= 2) return;
    setHintsUsed(prev => prev + 1);
    setShowHint(true);
  };

  const renderWord = (): string => {
    if (!currentPuzzle) return '';
    
    return currentPuzzle.word.split('').map(letter => 
      guessedLetters.has(letter) ? letter : '_'
    ).join(' ');
  };

  const getHangmanDrawing = (): string => {
    const stages = [
      '  +---+\n  |   |\n      |\n      |\n      |\n      |\n=========',
      '  +---+\n  |   |\n  |   |\n      |\n      |\n      |\n=========',
      '  +---+\n  |   |\n  |   |\n  O   |\n      |\n      |\n=========',
      '  +---+\n  |   |\n  |   |\n  O   |\n  |   |\n      |\n=========',
      '  +---+\n  |   |\n  |   |\n  O   |\n /|   |\n      |\n=========',
      '  +---+\n  |   |\n  |   |\n  O   |\n /|\\  |\n      |\n=========',
      '  +---+\n  |   |\n  |   |\n  O   |\n /|\\  |\n /    |\n=========',
    ];
    return stages[wrongGuesses] || stages[0];
  };

  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  if (!currentPuzzle) return <div>Loading...</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">📝 Word Puzzle</h1>
          <p className="text-gray-600">Guess the word from the definition!</p>
        </div>

        {/* Game Stats */}
        <div className="flex justify-center gap-4 mb-8 flex-wrap">
          <Badge variant="outline" className="text-lg p-3">
            Score: {score}
          </Badge>
          <Badge variant="outline" className="text-lg p-3">
            Streak: {streak}
          </Badge>
          <Badge variant="outline" className="text-lg p-3">
            Wrong: {wrongGuesses}/{maxWrongGuesses}
          </Badge>
          <Badge variant="outline" className="text-lg p-3">
            Category: {currentPuzzle.category}
          </Badge>
          <Badge variant="outline" className={`text-lg p-3 ${
            currentPuzzle.difficulty === 'easy' ? 'bg-green-100' :
            currentPuzzle.difficulty === 'medium' ? 'bg-yellow-100' : 'bg-red-100'
          }`}>
            {currentPuzzle.difficulty.toUpperCase()}
          </Badge>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Left Column - Hangman & Word */}
          <div className="space-y-6">
            {/* Hangman Drawing */}
            <Card className="bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6">
                <pre className="text-center font-mono text-lg leading-tight text-gray-700">
                  {getHangmanDrawing()}
                </pre>
              </CardContent>
            </Card>

            {/* Current Word */}
            <Card className="bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-mono font-bold tracking-wider text-blue-700 mb-4">
                  {renderWord()}
                </div>
                <p className="text-lg text-gray-700 mb-4">
                  <strong>Definition:</strong> {currentPuzzle.definition}
                </p>
                {showHint && (
                  <p className="text-md text-orange-600 bg-orange-50 p-3 rounded-lg">
                    <strong>Hint:</strong> The word has {currentPuzzle.word.length} letters
                    {hintsUsed >= 2 && ` and starts with "${currentPuzzle.word[0]}"`}
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Controls */}
          <div className="space-y-6">
            {/* Letter Buttons */}
            <Card className="bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-center text-gray-700">Choose Letters</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-6 gap-2">
                  {alphabet.map(letter => (
                    <Button
                      key={letter}
                      variant={guessedLetters.has(letter) ? "secondary" : "outline"}
                      className={`h-10 text-sm ${
                        guessedLetters.has(letter)
                          ? currentPuzzle.word.includes(letter)
                            ? 'bg-green-200 text-green-800 border-green-300'
                            : 'bg-red-200 text-red-800 border-red-300'
                          : 'hover:bg-blue-100'
                      }`}
                      disabled={guessedLetters.has(letter) || gameState !== 'playing'}
                      onClick={() => guessLetter(letter)}
                    >
                      {letter}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Word Guess */}
            <Card className="bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-center text-gray-700">Guess the Word</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    value={userGuess}
                    onChange={(e) => setUserGuess(e.target.value)}
                    placeholder="Enter your guess..."
                    className="text-lg"
                    disabled={gameState !== 'playing'}
                    onKeyPress={(e) => e.key === 'Enter' && guessWord()}
                  />
                  <Button 
                    onClick={guessWord}
                    disabled={!userGuess.trim() || gameState !== 'playing'}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    Guess
                  </Button>
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    variant="outline"
                    onClick={useHint}
                    disabled={hintsUsed >= 2 || gameState !== 'playing'}
                    className="flex-1"
                  >
                    Use Hint ({2 - hintsUsed} left)
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={startNewGame}
                    className="flex-1"
                  >
                    New Puzzle
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Game Over Messages */}
        {gameState === 'won' && (
          <Card className="mt-8 bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-200">
            <CardHeader>
              <CardTitle className="text-center text-2xl text-green-700">
                🎉 Excellent! 🎉
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-lg text-gray-700">
                You guessed the word: <strong>{currentPuzzle.word}</strong>
              </p>
              <Button 
                onClick={startNewGame}
                className="bg-green-600 hover:bg-green-700 text-white px-8 py-3"
              >
                Next Puzzle
              </Button>
            </CardContent>
          </Card>
        )}

        {gameState === 'lost' && (
          <Card className="mt-8 bg-gradient-to-r from-red-50 to-pink-50 border-2 border-red-200">
            <CardHeader>
              <CardTitle className="text-center text-2xl text-red-700">
                Game Over 😞
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-lg text-gray-700">
                The word was: <strong>{currentPuzzle.word}</strong>
              </p>
              <Button 
                onClick={startNewGame}
                className="bg-red-600 hover:bg-red-700 text-white px-8 py-3"
              >
                Try Again
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default WordPuzzleGame;