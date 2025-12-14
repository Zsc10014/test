import { Grid, Direction } from './types';
import { GRID_SIZE } from './constants';

// Deep clone the grid to avoid mutation issues
export const cloneGrid = (grid: Grid): Grid => grid.map(row => [...row]);

// Check if there are any empty cells
export const hasEmptyCell = (grid: Grid): boolean => {
  return grid.some(row => row.some(cell => cell === 0));
};

// Get random empty coordinates
export const getRandomEmptyCell = (grid: Grid): { r: number; c: number } | null => {
  const emptyCells: { r: number; c: number }[] = [];
  grid.forEach((row, r) => {
    row.forEach((cell, c) => {
      if (cell === 0) emptyCells.push({ r, c });
    });
  });

  if (emptyCells.length === 0) return null;
  return emptyCells[Math.floor(Math.random() * emptyCells.length)];
};

// Add a new tile (2 or 4) to the grid
export const addRandomTile = (grid: Grid): Grid => {
  const newGrid = cloneGrid(grid);
  const cell = getRandomEmptyCell(newGrid);
  if (cell) {
    newGrid[cell.r][cell.c] = Math.random() < 0.9 ? 2 : 4;
  }
  return newGrid;
};

// Check if game is over
export const isGameOver = (grid: Grid): boolean => {
  if (hasEmptyCell(grid)) return false;

  // Check for possible merges horizontally and vertically
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const val = grid[r][c];
      if (c < GRID_SIZE - 1 && grid[r][c + 1] === val) return false;
      if (r < GRID_SIZE - 1 && grid[r + 1][c] === val) return false;
    }
  }
  return true;
};

// Helper: Move a single row to the left and merge
const slideRowLeft = (row: number[]): { newRow: number[]; score: number } => {
  // 1. Remove zeros
  let filtered = row.filter(val => val !== 0);
  let score = 0;

  // 2. Merge adjacent equals
  for (let i = 0; i < filtered.length - 1; i++) {
    if (filtered[i] === filtered[i + 1]) {
      filtered[i] *= 2;
      score += filtered[i];
      filtered[i + 1] = 0; // Mark as merged
      i++; // Skip next since it's merged
    }
  }

  // 3. Remove zeros created by merge and pad with zeros
  filtered = filtered.filter(val => val !== 0);
  while (filtered.length < GRID_SIZE) {
    filtered.push(0);
  }

  return { newRow: filtered, score };
};

// Rotate grid 90 degrees clockwise (for reusing slideRowLeft logic)
const rotateGrid = (grid: Grid): Grid => {
  const newGrid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      newGrid[c][GRID_SIZE - 1 - r] = grid[r][c];
    }
  }
  return newGrid;
};

// Rotate grid counter-clockwise
const rotateGridCCW = (grid: Grid): Grid => {
  const newGrid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      newGrid[GRID_SIZE - 1 - c][r] = grid[r][c];
    }
  }
  return newGrid;
};

// Main move function
export const moveGrid = (grid: Grid, direction: Direction): { grid: Grid; score: number; moved: boolean } => {
  let workingGrid = cloneGrid(grid);
  let scoreGained = 0;

  // Rotate grid so we can always slide LEFT
  if (direction === 'RIGHT') {
    workingGrid = workingGrid.map(row => [...row].reverse());
  } else if (direction === 'UP') {
    workingGrid = rotateGridCCW(workingGrid);
  } else if (direction === 'DOWN') {
    workingGrid = rotateGrid(workingGrid);
  }

  // Slide all rows
  let moved = false;
  for (let r = 0; r < GRID_SIZE; r++) {
    const { newRow, score } = slideRowLeft(workingGrid[r]);
    scoreGained += score;
    if (newRow.join(',') !== workingGrid[r].join(',')) {
      moved = true;
    }
    workingGrid[r] = newRow;
  }

  // Rotate back
  if (direction === 'RIGHT') {
    workingGrid = workingGrid.map(row => [...row].reverse());
  } else if (direction === 'UP') {
    workingGrid = rotateGrid(workingGrid);
  } else if (direction === 'DOWN') {
    workingGrid = rotateGridCCW(workingGrid);
  }

  return { grid: workingGrid, score: scoreGained, moved };
};

export const initializeGame = (): Grid => {
  let grid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
  grid = addRandomTile(grid);
  grid = addRandomTile(grid);
  return grid;
};