// Game rules: legal move generation, check detection, win condition

import { COLOR, MOVES } from './pieces.js';
import { getPiece, movePiece, findGeneral } from './board.js';

const opponent = color => color === COLOR.RED ? COLOR.BLACK : COLOR.RED;

function isFlyingGeneral(grid) {
  const red = findGeneral(grid, COLOR.RED);
  const black = findGeneral(grid, COLOR.BLACK);
  if (!red || !black || red.col !== black.col) return false;
  const [rMin, rMax] = [Math.min(red.row, black.row), Math.max(red.row, black.row)];
  for (let r = rMin + 1; r < rMax; r++) if (getPiece(grid, red.col, r)) return false;
  return true;
}

function isUnderAttack(grid, col, row, byColor) {
  const get = (c, r) => getPiece(grid, c, r);
  for (let r = 0; r < 10; r++)
    for (let c = 0; c < 9; c++) {
      const p = get(c, r);
      if (p?.color === byColor && MOVES[p.type](c, r, col, row, byColor, get)) return true;
    }
  return false;
}

export function isInCheck(grid, color) {
  if (isFlyingGeneral(grid)) return true;
  const gen = findGeneral(grid, color);
  return gen ? isUnderAttack(grid, gen.col, gen.row, opponent(color)) : false;
}

export function getLegalMoves(grid, fromCol, fromRow) {
  const piece = getPiece(grid, fromCol, fromRow);
  if (!piece) return [];
  const get = (c, r) => getPiece(grid, c, r);
  const moves = [];

  for (let r = 0; r < 10; r++)
    for (let c = 0; c < 9; c++) {
      if (getPiece(grid, c, r)?.color === piece.color) continue;
      if (!MOVES[piece.type](fromCol, fromRow, c, r, piece.color, get)) continue;
      const next = movePiece(grid, fromCol, fromRow, c, r);
      if (!isInCheck(next, piece.color)) moves.push({ col: c, row: r });
    }

  return moves;
}

export function hasAnyLegalMove(grid, color) {
  for (let r = 0; r < 10; r++)
    for (let c = 0; c < 9; c++)
      if (getPiece(grid, c, r)?.color === color && getLegalMoves(grid, c, r).length > 0)
        return true;
  return false;
}
