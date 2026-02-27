'use client';

import React, { useEffect, useRef } from 'react';
import * as Phaser from 'phaser';
import TetrisScene from './TetrisScene';
import { tetrisConfig } from './tetrisConfig';

let game: Phaser.Game | null = null;

const TetrisPhaserComponent: React.FC = () => {
  const gameContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!game && typeof window !== 'undefined' && gameContainerRef.current) {
      const config = {
        ...tetrisConfig,
        scene: TetrisScene,
        parent: gameContainerRef.current,
      };
      game = new Phaser.Game(config);
    }

    return () => {
      if (game) {
        game.destroy(true);
        game = null;
      }
    };
  }, []);

  return (
    <div ref={gameContainerRef} className="w-full min-h-[640px] lg:h-[640px]" />
  );
};

export default TetrisPhaserComponent;