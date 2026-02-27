import * as Phaser from 'phaser';

export const blockBlastConfig: Phaser.Types.Core.GameConfig = {
  width: 480,
  height: 384,
  type: Phaser.AUTO,
  backgroundColor: '#1a1a2e',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 480,
    height: 384
  },
  fps: { target: 60, forceSetTimeOut: true },
  input: {
    keyboard: true,
    mouse: true,
    touch: true
  },
  render: {
    pixelArt: false,
    antialias: true
  }
};