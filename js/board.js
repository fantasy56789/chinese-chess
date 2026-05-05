// Board state: pure functions operating on a 10×9 grid (grid[row][col])

import { COLOR, TYPE } from './pieces.js';

export function createInitialBoard() {
  const grid = Array.from({ length: 10 }, () => Array(9).fill(null));
  const place = (col, row, type, color) => { grid[row][col] = { type, color }; };

  // Black (top, rows 0-3)
  [0,8].forEach(c => place(c, 0, TYPE.CHARIOT,  COLOR.BLACK));
  [1,7].forEach(c => place(c, 0, TYPE.HORSE,    COLOR.BLACK));
  [2,6].forEach(c => place(c, 0, TYPE.ELEPHANT, COLOR.BLACK));
  [3,5].forEach(c => place(c, 0, TYPE.ADVISOR,  COLOR.BLACK));
  place(4, 0, TYPE.GENERAL, COLOR.BLACK);
  [1,7].forEach(c => place(c, 2, TYPE.CANNON, COLOR.BLACK));
  [0,2,4,6,8].forEach(c => place(c, 3, TYPE.PAWN, COLOR.BLACK));

  // Red (bottom, rows 6-9)
  [0,8].forEach(c => place(c, 9, TYPE.CHARIOT,  COLOR.RED));
  [1,7].forEach(c => place(c, 9, TYPE.HORSE,    COLOR.RED));
  [2,6].forEach(c => place(c, 9, TYPE.ELEPHANT, COLOR.RED));
  [3,5].forEach(c => place(c, 9, TYPE.ADVISOR,  COLOR.RED));
  place(4, 9, TYPE.GENERAL, COLOR.RED);
  [1,7].forEach(c => place(c, 7, TYPE.CANNON, COLOR.RED));
  [0,2,4,6,8].forEach(c => place(c, 6, TYPE.PAWN, COLOR.RED));

  return grid;
}

export const getPiece = (grid, col, row) =>
  (col >= 0 && col <= 8 && row >= 0 && row <= 9) ? grid[row][col] : null;

export function movePiece(grid, fc, fr, tc, tr) {
  const next = grid.map(r => [...r]);
  next[tr][tc] = next[fr][fc];
  next[fr][fc] = null;
  return next;
}

export function findGeneral(grid, color) {
  for (let r = 0; r < 10; r++)
    for (let c = 0; c < 9; c++)
      if (grid[r][c]?.type === TYPE.GENERAL && grid[r][c]?.color === color)
        return { col: c, row: r };
  return null;
}
