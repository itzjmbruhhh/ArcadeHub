import * as Phaser from 'phaser';
import { soundManager } from './helpers/soundManager';

interface TetrominoShape {
  blocks: number[][];
  color: number;
}

const TETROMINO_SHAPES: Record<string, TetrominoShape> = {
  I: {
    blocks: [[1, 1, 1, 1]],
    color: 0x00f0f0
  },
  O: {
    blocks: [
      [1, 1],
      [1, 1]
    ],
    color: 0xf0f000
  },
  T: {
    blocks: [
      [0, 1, 0],
      [1, 1, 1]
    ],
    color: 0xa000f0
  },
  S: {
    blocks: [
      [0, 1, 1],
      [1, 1, 0]
    ],
    color: 0x00f000
  },
  Z: {
    blocks: [
      [1, 1, 0],
      [0, 1, 1]
    ],
    color: 0xf00000
  },
  J: {
    blocks: [
      [1, 0, 0],
      [1, 1, 1]
    ],
    color: 0x0000f0
  },
  L: {
    blocks: [
      [0, 0, 1],
      [1, 1, 1]
    ],
    color: 0xf0a000
  }
};

class Tetromino {
  public x: number = 0;
  public y: number = 0;
  public shape: TetrominoShape;
  public graphics: Phaser.GameObjects.Graphics | null = null;

  constructor(public scene: Phaser.Scene, public type: string) {
    this.shape = TETROMINO_SHAPES[type];
    this.x = Math.floor((10 - this.shape.blocks[0].length) / 2);
    this.y = 0;
    this.createGraphics();
  }

  private createGraphics(): void {
    this.graphics = this.scene.add.graphics();
    this.draw();
  }

  public draw(): void {
    if (!this.graphics) return;
    
    this.graphics.clear();
    this.graphics.fillStyle(this.shape.color, 0.9);
    this.graphics.lineStyle(2, 0xffffff, 0.8);

    for (let row = 0; row < this.shape.blocks.length; row++) {
      for (let col = 0; col < this.shape.blocks[row].length; col++) {
        if (this.shape.blocks[row][col]) {
          const drawX = (this.x + col) * 24 + 120;
          const drawY = (this.y + row) * 24 + 24;
          this.graphics.fillRect(drawX, drawY, 22, 22);
          this.graphics.strokeRect(drawX, drawY, 22, 22);
        }
      }
    }
  }

  public rotate(): void {
    const rotated: number[][] = [];
    const rows = this.shape.blocks.length;
    const cols = this.shape.blocks[0].length;

    for (let i = 0; i < cols; i++) {
      rotated[i] = [];
      for (let j = 0; j < rows; j++) {
        rotated[i][j] = this.shape.blocks[rows - 1 - j][i];
      }
    }

    this.shape.blocks = rotated;
    this.draw();
  }

  public destroy(): void {
    if (this.graphics) {
      this.graphics.destroy();
      this.graphics = null;
    }
  }
}

export default class BlockBlastScene extends Phaser.Scene {
  private grid: number[][] = [];
  private gridGraphics: Phaser.GameObjects.Graphics | null = null;
  private currentPiece: Tetromino | null = null;
  private dropTime: number = 0;
  private dropDelay: number = 800;
  private score: number = 0;
  private lines: number = 0;
  private level: number = 1;
  private scoreText: Phaser.GameObjects.Text | null = null;
  private linesText: Phaser.GameObjects.Text | null = null;
  private levelText: Phaser.GameObjects.Text | null = null;
  private gameOver: boolean = false;
  private gameOverText: Phaser.GameObjects.Text | null = null;
  
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys | null = null;
  private wasdKeys: any = null;
  private spaceKey: Phaser.Input.Keyboard.Key | null = null;

  constructor() {
    super('BlockBlastScene');
  }

  create(): void {
    // Initialize sound
    soundManager.init();

    // Initialize grid
    this.initGrid();
    this.createGridGraphics();

    // Create UI
    this.createUI();

    // Setup input
    this.setupInput();

    // Spawn first piece
    this.spawnNewPiece();
  }

  private initGrid(): void {
    this.grid = [];
    for (let row = 0; row < 18; row++) {
      this.grid[row] = [];
      for (let col = 0; col < 10; col++) {
        this.grid[row][col] = 0;
      }
    }
  }

  private createGridGraphics(): void {
    this.gridGraphics = this.add.graphics();
    this.drawGrid();
  }

  private drawGrid(): void {
    if (!this.gridGraphics) return;

    this.gridGraphics.clear();

    // Draw placed blocks
    for (let row = 0; row < 18; row++) {
      for (let col = 0; col < 10; col++) {
        const x = col * 24 + 120;
        const y = row * 24 + 24;

        if (this.grid[row][col] !== 0) {
          this.gridGraphics.fillStyle(this.grid[row][col], 0.9);
          this.gridGraphics.lineStyle(2, 0xffffff, 0.8);
          this.gridGraphics.fillRect(x, y, 22, 22);
          this.gridGraphics.strokeRect(x, y, 22, 22);
        } else {
          // Draw grid lines
          this.gridGraphics.lineStyle(1, 0x333333, 0.3);
          this.gridGraphics.strokeRect(x, y, 24, 24);
        }
      }
    }

    // Draw border
    this.gridGraphics.lineStyle(3, 0x6a0dad, 0.8);
    this.gridGraphics.strokeRect(119, 23, 242, 434);
  }

  private createUI(): void {
    // Title
    this.add.text(240, 10, 'BLOCK BLAST', {
      fontSize: '24px',
      fontFamily: 'Arial',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    // Score
    this.add.text(50, 60, 'SCORE', {
      fontSize: '16px',
      fontFamily: 'Arial',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    this.scoreText = this.add.text(50, 80, '0', {
      fontSize: '18px',
      fontFamily: 'Arial',
      color: '#00f0f0'
    }).setOrigin(0.5);

    // Lines
    this.add.text(50, 120, 'LINES', {
      fontSize: '16px',
      fontFamily: 'Arial',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    this.linesText = this.add.text(50, 140, '0', {
      fontSize: '18px',
      fontFamily: 'Arial',
      color: '#00f000'
    }).setOrigin(0.5);

    // Level
    this.add.text(50, 180, 'LEVEL', {
      fontSize: '16px',
      fontFamily: 'Arial',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    this.levelText = this.add.text(50, 200, '1', {
      fontSize: '18px',
      fontFamily: 'Arial',
      color: '#f0a000'
    }).setOrigin(0.5);

    // Controls
    this.add.text(390, 60, 'CONTROLS:', {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    this.add.text(390, 90, '← → Move\n↑ Rotate\n↓ Drop\nSPACE Hard Drop', {
      fontSize: '12px',
      fontFamily: 'Arial',
      color: '#cccccc',
      lineSpacing: 5
    }).setOrigin(0.5);
  }

  private setupInput(): void {
    if (!this.input.keyboard) return;

    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasdKeys = this.input.keyboard.addKeys('W,S,A,D');
    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    // Prevent default browser behavior for arrow keys and space
    this.input.keyboard.on('keydown', (event: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
        event.preventDefault();
      }
    });
  }

  private spawnNewPiece(): void {
    const shapes = Object.keys(TETROMINO_SHAPES);
    const randomShape = shapes[Math.floor(Math.random() * shapes.length)];
    this.currentPiece = new Tetromino(this, randomShape);

    // Check for game over
    if (this.checkCollision(this.currentPiece, 0, 0)) {
      this.endGame();
    }
  }

  private checkCollision(piece: Tetromino, deltaX: number, deltaY: number): boolean {
    for (let row = 0; row < piece.shape.blocks.length; row++) {
      for (let col = 0; col < piece.shape.blocks[row].length; col++) {
        if (piece.shape.blocks[row][col]) {
          const newX = piece.x + col + deltaX;
          const newY = piece.y + row + deltaY;

          // Check boundaries
          if (newX < 0 || newX >= 10 || newY >= 18) {
            return true;
          }

          // Check collision with placed blocks
          if (newY >= 0 && this.grid[newY][newX] !== 0) {
            return true;
          }
        }
      }
    }
    return false;
  }

  private placePiece(): void {
    if (!this.currentPiece) return;

    for (let row = 0; row < this.currentPiece.shape.blocks.length; row++) {
      for (let col = 0; col < this.currentPiece.shape.blocks[row].length; col++) {
        if (this.currentPiece.shape.blocks[row][col]) {
          const gridY = this.currentPiece.y + row;
          const gridX = this.currentPiece.x + col;
          if (gridY >= 0) {
            this.grid[gridY][gridX] = this.currentPiece.shape.color;
          }
        }
      }
    }

    this.currentPiece.destroy();
    this.currentPiece = null;
    soundManager.playBlockPlace();
    this.checkLines();
    this.spawnNewPiece();
  }

  private checkLines(): void {
    let linesCleared = 0;
    
    for (let row = 17; row >= 0; row--) {
      let fullLine = true;
      for (let col = 0; col < 10; col++) {
        if (this.grid[row][col] === 0) {
          fullLine = false;
          break;
        }
      }

      if (fullLine) {
        // Remove the line
        this.grid.splice(row, 1);
        // Add empty line at top
        const emptyLine = new Array(10).fill(0);
        this.grid.unshift(emptyLine);
        linesCleared++;
        row++; // Check this row again since we removed one
      }
    }

    if (linesCleared > 0) {
      soundManager.playLineClear();
      this.lines += linesCleared;
      
      // Scoring
      const points = [0, 100, 300, 500, 800];
      this.score += points[linesCleared] * this.level;
      
      // Level progression
      if (this.lines >= this.level * 10) {
        this.level++;
        this.dropDelay = Math.max(100, this.dropDelay - 50);
      }

      this.updateUI();
    }
  }

  private updateUI(): void {
    if (this.scoreText) this.scoreText.setText(this.score.toString());
    if (this.linesText) this.linesText.setText(this.lines.toString());
    if (this.levelText) this.levelText.setText(this.level.toString());
  }

  private endGame(): void {
    this.gameOver = true;
    soundManager.playGameOver();

    this.gameOverText = this.add.text(240, 200, 'GAME OVER\n\nPress R to Restart', {
      fontSize: '24px',
      fontFamily: 'Arial',
      color: '#ff0000',
      fontStyle: 'bold',
      align: 'center'
    }).setOrigin(0.5);

    // Add restart functionality
    const restartKey = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.R);
    restartKey?.on('down', () => {
      this.restartGame();
    });
  }

  private restartGame(): void {
    this.gameOver = false;
    this.score = 0;
    this.lines = 0;
    this.level = 1;
    this.dropDelay = 800;
    
    if (this.gameOverText) {
      this.gameOverText.destroy();
      this.gameOverText = null;
    }
    
    if (this.currentPiece) {
      this.currentPiece.destroy();
      this.currentPiece = null;
    }

    this.initGrid();
    this.updateUI();
    this.spawnNewPiece();
  }

  update(time: number): void {
    if (this.gameOver || !this.currentPiece) return;

    // Handle input
    this.handleInput();

    // Auto-drop pieces
    if (time > this.dropTime) {
      this.dropTime = time + this.dropDelay;
      this.movePiece(0, 1);
    }

    // Update graphics
    this.drawGrid();
  }

  private handleInput(): void {
    if (!this.currentPiece || !this.cursors || !this.wasdKeys || !this.spaceKey) return;

    // Movement
    const leftPressed = Phaser.Input.Keyboard.JustDown(this.cursors.left) || 
                       Phaser.Input.Keyboard.JustDown(this.wasdKeys.A);
    const rightPressed = Phaser.Input.Keyboard.JustDown(this.cursors.right) || 
                        Phaser.Input.Keyboard.JustDown(this.wasdKeys.D);
    const downPressed = this.cursors.down.isDown || this.wasdKeys.S.isDown;
    const rotatePressed = Phaser.Input.Keyboard.JustDown(this.cursors.up) || 
                         Phaser.Input.Keyboard.JustDown(this.wasdKeys.W);
    const hardDropPressed = Phaser.Input.Keyboard.JustDown(this.spaceKey);

    if (leftPressed) {
      this.movePiece(-1, 0);
    }
    if (rightPressed) {
      this.movePiece(1, 0);
    }
    if (downPressed) {
      this.movePiece(0, 1);
    }
    if (rotatePressed) {
      this.rotatePiece();
    }
    if (hardDropPressed) {
      this.hardDrop();
    }
  }

  private movePiece(deltaX: number, deltaY: number): void {
    if (!this.currentPiece) return;

    if (!this.checkCollision(this.currentPiece, deltaX, deltaY)) {
      this.currentPiece.x += deltaX;
      this.currentPiece.y += deltaY;
      this.currentPiece.draw();
      if (deltaX !== 0) soundManager.playMove();
    } else if (deltaY > 0) {
      // Piece hit bottom, place it
      this.placePiece();
    }
  }

  private rotatePiece(): void {
    if (!this.currentPiece) return;

    const originalBlocks = this.currentPiece.shape.blocks.map(row => [...row]);
    this.currentPiece.rotate();

    if (this.checkCollision(this.currentPiece, 0, 0)) {
      // Rotation failed, revert
      this.currentPiece.shape.blocks = originalBlocks;
      this.currentPiece.draw();
    } else {
      soundManager.playRotate();
    }
  }

  private hardDrop(): void {
    if (!this.currentPiece) return;

    while (!this.checkCollision(this.currentPiece, 0, 1)) {
      this.currentPiece.y++;
    }
    this.currentPiece.draw();
    soundManager.playHardDrop();
    this.placePiece();
  }
}