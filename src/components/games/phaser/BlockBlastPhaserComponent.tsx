'use client';

import React, { useEffect, useRef } from 'react';
import * as Phaser from 'phaser';
import BlockBlastScene from './BlockBlastScene';
import { blockBlastConfig } from './blockBlastConfig';

let game: Phaser.Game | null = null;

const BlockBlastPhaserComponent: React.FC = () => {
  const gameContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!game && typeof window !== 'undefined' && gameContainerRef.current) {
      const config = {
        ...blockBlastConfig,
        scene: BlockBlastScene,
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
    <div ref={gameContainerRef} className="w-full h-96" />
  );
};

export default BlockBlastPhaserComponent;