'use client';

import React, { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';

// Dynamically import PhaserGameComponent only on client
const PhaserGameComponent = dynamic(() => import('./phaser/TetrisPhaserComponent'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center min-h-[640px] lg:h-[640px] bg-gray-100 rounded-lg animate-pulse">
      <div className="text-center">
        <div className="text-4xl mb-2">🎮</div>
        <div className="text-lg font-semibold text-gray-600">Loading Tetris...</div>
        <div className="text-sm text-gray-500 mt-1">Get ready for explosive puzzle fun!</div>
      </div>
    </div>
  ),
});

const TetrisGame: React.FC = () => {
  const [isClient, setIsClient] = React.useState<boolean>(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return (
      <div className="flex items-center justify-center min-h-[640px] lg:h-[640px] bg-gray-100 rounded-lg">
        <div className="text-center">
          <div className="text-4xl mb-2">🧩</div>
          <div className="text-lg font-semibold text-gray-600">Initializing Game...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-4 p-4 bg-purple-50 rounded-lg border border-purple-200">
        <h3 className="font-semibold text-purple-800 mb-2">🎮 Controls & Features:</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <strong>Movement:</strong>
            <ul className="mt-1 text-purple-700">
              <li>• A/D or ← → : Move left/right</li>
              <li>• S or ↓ : Drop faster</li>
            </ul>
          </div>
          <div>
            <strong>Actions:</strong>
            <ul className="mt-1 text-purple-700">
              <li>• W or ↑ : Rotate piece</li>
              <li>• Space : Hard drop</li>
              <li>• C : Hold/Swap piece</li>
            </ul>
          </div>
          <div>
            <strong>Features:</strong>
            <ul className="mt-1 text-purple-700">
              <li>• 👻 Ghost piece guide</li>
              <li>• 🔮 Next piece preview</li>
              <li>• 🔄 Piece hold system</li>
            </ul>
          </div>
        </div>
        <div className="mt-3 p-2 bg-purple-100 rounded text-sm">
          <p className="text-purple-800">
            <strong>💡 Pro Tips:</strong> Use the hold feature strategically! Save pieces for when you need them most. The ghost guide shows exactly where pieces will land.
          </p>
        </div>
      </div>
      <div className="border-4 border-purple-200 rounded-lg overflow-hidden shadow-lg">
        <PhaserGameComponent />
      </div>
    </div>
  );
};

export default TetrisGame;