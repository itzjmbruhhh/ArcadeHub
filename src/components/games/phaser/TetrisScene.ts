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
  public isPreview: boolean = false;

  constructor(public scene: Phaser.Scene, public type: string, isPreview: boolean = false) {
    this.shape = TETROMINO_SHAPES[type];
    this.x = Math.floor((10 - this.shape.blocks[0].length) / 2);
    this.y = 0;
    this.isPreview = isPreview;
    
    // Only create graphics for active playing pieces, not preview pieces
    if (!isPreview) {
      this.createGraphics();
    }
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
          const drawX = (this.x + col) * 30 + 200;
          const drawY = (this.y + row) * 30 + 50;
          this.graphics.fillRect(drawX, drawY, 28, 28);
          this.graphics.strokeRect(drawX, drawY, 28, 28);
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

export default class TetrisScene extends Phaser.Scene {
  private grid: number[][] = [];
  private gridGraphics: Phaser.GameObjects.Graphics | null = null;
  private currentPiece: Tetromino | null = null;
  private nextPiece: Tetromino | null = null;
  private holdPiece: Tetromino | null = null;
  private ghostPieceGraphics: Phaser.GameObjects.Graphics | null = null;
  private nextPieceGraphics: Phaser.GameObjects.Graphics | null = null;
  private holdPieceGraphics: Phaser.GameObjects.Graphics | null = null;
  private canSwap: boolean = true;
  private nextPieceTypes: string[] = [];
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
  private cKey: Phaser.Input.Keyboard.Key | null = null;

  constructor() {
    super('TetrisScene');
  }

  create(): void {
    // Initialize sound
    soundManager.init();

    // Initialize grid
    this.initGrid();
    this.createGridGraphics();

    // Create ghost piece graphics
    this.createGhostPieceGraphics();

    // Create next and hold piece graphics
    this.createNextPieceGraphics();
    this.createHoldPieceGraphics();

    // Initialize piece bag
    this.initializePieceBag();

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
        const x = col * 30 + 200;
        const y = row * 30 + 50;

        if (this.grid[row][col] !== 0) {
          this.gridGraphics.fillStyle(this.grid[row][col], 0.9);
          this.gridGraphics.lineStyle(2, 0xffffff, 0.8);
          this.gridGraphics.fillRect(x, y, 28, 28);
          this.gridGraphics.strokeRect(x, y, 28, 28);
        } else {
          // Draw grid lines
          this.gridGraphics.lineStyle(1, 0x333333, 0.3);
          this.gridGraphics.strokeRect(x, y, 30, 30);
        }
      }
    }

    // Draw border
    this.gridGraphics.lineStyle(4, 0x6a0dad, 0.8);
    this.gridGraphics.strokeRect(199, 49, 302, 542);
  }

  private createUI(): void {
    // Title
    this.add.text(350, 15, 'TETRIS', {
      fontSize: '28px',
      fontFamily: 'Arial',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    // Left sidebar - Stats
    this.add.text(70, 80, 'SCORE', {
      fontSize: '16px',
      fontFamily: 'Arial',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    this.scoreText = this.add.text(70, 105, '0', {
      fontSize: '20px',
      fontFamily: 'Arial',
      color: '#00f0f0'
    }).setOrigin(0.5);

    this.add.text(70, 150, 'LINES', {
      fontSize: '16px',
      fontFamily: 'Arial',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    this.linesText = this.add.text(70, 175, '0', {
      fontSize: '20px',
      fontFamily: 'Arial',
      color: '#00f000'
    }).setOrigin(0.5);

    this.add.text(70, 220, 'LEVEL', {
      fontSize: '16px',
      fontFamily: 'Arial',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    this.levelText = this.add.text(70, 245, '1', {
      fontSize: '20px',
      fontFamily: 'Arial',
      color: '#f0a000'
    }).setOrigin(0.5);

    // Right sidebar - Next piece preview
    this.add.text(570, 80, 'NEXT', {
      fontSize: '18px',
      fontFamily: 'Arial',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    // Next piece box
    const nextBoxGraphics = this.add.graphics();
    nextBoxGraphics.lineStyle(2, 0x6a0dad, 0.8);
    nextBoxGraphics.strokeRect(530, 100, 80, 80);
    nextBoxGraphics.fillStyle(0x1a1a2e, 0.8);
    nextBoxGraphics.fillRect(530, 100, 80, 80);

    // Hold piece area
    this.add.text(570, 200, 'HOLD', {
      fontSize: '18px',
      fontFamily: 'Arial',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    // Hold piece box
    const holdBoxGraphics = this.add.graphics();
    holdBoxGraphics.lineStyle(2, 0x6a0dad, 0.8);
    holdBoxGraphics.strokeRect(530, 220, 80, 80);
    holdBoxGraphics.fillStyle(0x1a1a2e, 0.8);
    holdBoxGraphics.fillRect(530, 220, 80, 80);

    // Controls
    this.add.text(570, 350, 'CONTROLS:', {
      fontSize: '16px',
      fontFamily: 'Arial',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    this.add.text(570, 390, '← → Move\n↑ Rotate\n↓ Drop\nSPACE Hard Drop\nC Hold/Swap', {
      fontSize: '14px',
      fontFamily: 'Arial',
      color: '#cccccc',
      lineSpacing: 8
    }).setOrigin(0.5);
  }

  private setupInput(): void {
    if (!this.input.keyboard) return;

    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasdKeys = this.input.keyboard.addKeys('W,S,A,D');
    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.cKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.C);

    // Prevent default browser behavior for arrow keys and space
    this.input.keyboard.on('keydown', (event: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
        event.preventDefault();
      }
    });
  }

  private spawnNewPiece(): void {
    // Get next piece from the bag
    const nextType = this.getNextPieceType();
    this.currentPiece = new Tetromino(this, nextType);
    
    // Update current piece draw position for larger grid
    if (this.currentPiece.graphics) {
      this.currentPiece.graphics.destroy();
      this.currentPiece.graphics = null;
    }
    this.updateCurrentPieceGraphics();

    // Prepare next piece
    this.prepareNextPiece();
    this.drawNextPiece();

    // Reset swap ability
    this.canSwap = true;

    // Update ghost piece for new piece
    this.updateGhostPiece();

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
    
    // Clear ghost piece when placing
    if (this.ghostPieceGraphics) {
      this.ghostPieceGraphics.clear();
    }
    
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

    // Clear ghost piece
    if (this.ghostPieceGraphics) {
      this.ghostPieceGraphics.clear();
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
    this.updateGhostPiece();
    this.drawNextPiece();
    this.drawHoldPiece();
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
    const holdPressed = Phaser.Input.Keyboard.JustDown(this.cKey);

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
    if (holdPressed) {
      this.holdCurrentPiece();
    }
  }

  private movePiece(deltaX: number, deltaY: number): void {
    if (!this.currentPiece) return;

    if (!this.checkCollision(this.currentPiece, deltaX, deltaY)) {
      this.currentPiece.x += deltaX;
      this.currentPiece.y += deltaY;
      this.currentPiece.draw();
      this.updateGhostPiece();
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
      this.updateGhostPiece();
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

  private createGhostPieceGraphics(): void {
    this.ghostPieceGraphics = this.add.graphics();
  }

  private calculateGhostPiecePosition(): { x: number; y: number } | null {
    if (!this.currentPiece) return null;

    // Create a virtual copy of the current piece to simulate dropping
    let ghostY = this.currentPiece.y;
    const ghostX = this.currentPiece.x;

    // Keep dropping until collision is detected
    while (!this.checkCollisionAtPosition(this.currentPiece, ghostX, ghostY + 1)) {
      ghostY++;
    }

    return { x: ghostX, y: ghostY };
  }

  private checkCollisionAtPosition(piece: Tetromino, x: number, y: number): boolean {
    for (let row = 0; row < piece.shape.blocks.length; row++) {
      for (let col = 0; col < piece.shape.blocks[row].length; col++) {
        if (piece.shape.blocks[row][col]) {
          const newX = x + col;
          const newY = y + row;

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

  private drawGhostPiece(): void {
    if (!this.ghostPieceGraphics || !this.currentPiece) return;

    const ghostPos = this.calculateGhostPiecePosition();
    if (!ghostPos) return;

    // Don't draw ghost piece if it's at the same position as current piece
    if (ghostPos.x === this.currentPiece.x && ghostPos.y === this.currentPiece.y) {
      return;
    }

    this.ghostPieceGraphics.clear();
    
    // Draw ghost piece with low opacity and dashed lines
    this.ghostPieceGraphics.lineStyle(2, this.currentPiece.shape.color, 0.6);

    for (let row = 0; row < this.currentPiece.shape.blocks.length; row++) {
      for (let col = 0; col < this.currentPiece.shape.blocks[row].length; col++) {
        if (this.currentPiece.shape.blocks[row][col]) {
          const drawX = (ghostPos.x + col) * 30 + 200;
          const drawY = (ghostPos.y + row) * 30 + 50;
          
          // Draw outlined ghost piece (no fill, just border)
          this.ghostPieceGraphics.strokeRect(drawX, drawY, 28, 28);
          
          // Add inner dashed lines for better visibility
          this.ghostPieceGraphics.lineStyle(1, this.currentPiece.shape.color, 0.4);
          this.ghostPieceGraphics.strokeRect(drawX + 6, drawY + 6, 16, 16);
          this.ghostPieceGraphics.lineStyle(2, this.currentPiece.shape.color, 0.6);
        }
      }
    }
  }

  private updateGhostPiece(): void {
    this.drawGhostPiece();
  }

  private initializePieceBag(): void {
    this.nextPieceTypes = this.generateNewBag();
  }

  private generateNewBag(): string[] {
    const shapes = Object.keys(TETROMINO_SHAPES);
    const bag = [...shapes];
    
    // Fisher-Yates shuffle
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    
    return bag;
  }

  private getNextPieceType(): string {
    if (this.nextPieceTypes.length === 0) {
      this.nextPieceTypes = this.generateNewBag();
    }
    return this.nextPieceTypes.shift()!;
  }

  private prepareNextPiece(): void {
    if (this.nextPieceTypes.length === 0) {
      this.nextPieceTypes = this.generateNewBag();
    }
    const nextType = this.nextPieceTypes[0];
    if (this.nextPiece) {
      this.nextPiece.destroy();
    }
    // Create as preview piece - won't draw on main grid
    this.nextPiece = new Tetromino(this, nextType, true);
  }

  private createNextPieceGraphics(): void {
    this.nextPieceGraphics = this.add.graphics();
  }

  private createHoldPieceGraphics(): void {
    this.holdPieceGraphics = this.add.graphics();
  }

  private drawNextPiece(): void {
    if (!this.nextPieceGraphics || !this.nextPiece) return;

    this.nextPieceGraphics.clear();
    this.nextPieceGraphics.fillStyle(this.nextPiece.shape.color, 0.9);
    this.nextPieceGraphics.lineStyle(2, 0xffffff, 0.8);

    // Calculate centering offset for the next piece preview
    const blockSize = 18;
    const centerX = 570;
    const centerY = 140;
    const pieceWidth = this.nextPiece.shape.blocks[0].length * blockSize;
    const pieceHeight = this.nextPiece.shape.blocks.length * blockSize;
    const offsetX = centerX - pieceWidth / 2;
    const offsetY = centerY - pieceHeight / 2;

    for (let row = 0; row < this.nextPiece.shape.blocks.length; row++) {
      for (let col = 0; col < this.nextPiece.shape.blocks[row].length; col++) {
        if (this.nextPiece.shape.blocks[row][col]) {
          const drawX = offsetX + col * blockSize;
          const drawY = offsetY + row * blockSize;
          this.nextPieceGraphics.fillRect(drawX, drawY, blockSize - 2, blockSize - 2);
          this.nextPieceGraphics.strokeRect(drawX, drawY, blockSize - 2, blockSize - 2);
        }
      }
    }
  }

  private drawHoldPiece(): void {
    if (!this.holdPieceGraphics) return;

    this.holdPieceGraphics.clear();
    
    if (!this.holdPiece) return;

    const alpha = this.canSwap ? 0.9 : 0.4;
    this.holdPieceGraphics.fillStyle(this.holdPiece.shape.color, alpha);
    this.holdPieceGraphics.lineStyle(2, 0xffffff, alpha);

    // Calculate centering offset for the hold piece preview
    const blockSize = 18;
    const centerX = 570;
    const centerY = 260;
    const pieceWidth = this.holdPiece.shape.blocks[0].length * blockSize;
    const pieceHeight = this.holdPiece.shape.blocks.length * blockSize;
    const offsetX = centerX - pieceWidth / 2;
    const offsetY = centerY - pieceHeight / 2;

    for (let row = 0; row < this.holdPiece.shape.blocks.length; row++) {
      for (let col = 0; col < this.holdPiece.shape.blocks[row].length; col++) {
        if (this.holdPiece.shape.blocks[row][col]) {
          const drawX = offsetX + col * blockSize;
          const drawY = offsetY + row * blockSize;
          this.holdPieceGraphics.fillRect(drawX, drawY, blockSize - 2, blockSize - 2);
          this.holdPieceGraphics.strokeRect(drawX, drawY, blockSize - 2, blockSize - 2);
        }
      }
    }
  }

  private holdCurrentPiece(): void {
    if (!this.canSwap || !this.currentPiece) return;

    if (this.holdPiece) {
      // Swap current piece with hold piece
      const tempType = this.holdPiece.type;
      this.holdPiece.destroy();
      this.holdPiece = new Tetromino(this, this.currentPiece.type, true); // Create as preview piece
      
      this.currentPiece.destroy();
      this.currentPiece = new Tetromino(this, tempType); // Current piece is not preview
    } else {
      // Move current piece to hold
      this.holdPiece = new Tetromino(this, this.currentPiece.type, true); // Create as preview piece
      this.currentPiece.destroy();
      
      // Spawn new piece
      const nextType = this.getNextPieceType();
      this.currentPiece = new Tetromino(this, nextType); // Current piece is not preview
      this.prepareNextPiece();
      this.drawNextPiece();
    }

    // Update current piece graphics
    this.updateCurrentPieceGraphics();
    
    this.canSwap = false;
    this.drawHoldPiece();
    this.updateGhostPiece();
    soundManager.playMove();
  }

  private updateCurrentPieceGraphics(): void {
    if (!this.currentPiece) return;
    
    if (this.currentPiece.graphics) {
      this.currentPiece.graphics.destroy();
    }
    this.currentPiece.graphics = this.add.graphics();
    this.currentPiece.draw();
  }
}