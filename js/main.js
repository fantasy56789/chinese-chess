// Entry point: wires input events → game logic → renderer

import { COLOR, TYPE } from './pieces.js';
import { createInitialBoard, getPiece, movePiece, findGeneral } from './board.js';
import { getLegalMoves, isInCheck, hasAnyLegalMove } from './game.js';
import { initCanvas, render, canvasToGrid } from './renderer.js';

const canvas  = document.getElementById('board');
const statusEl = document.getElementById('status');

initCanvas(canvas);

let grid      = createInitialBoard();
let turn      = COLOR.RED;
let selected  = null;
let legalMoves = [];
let gameOver  = false;

const colorName = c => c === COLOR.RED ? '红方' : '黑方';

function setStatus(msg) { statusEl.textContent = msg; }

function repaint() {
  const checkedColor = isInCheck(grid, turn) ? turn : null;
  const inCheckPiece = checkedColor ? { ...findGeneral(grid, checkedColor), type: TYPE.GENERAL, color: checkedColor } : null;
  render(canvas, grid, selected, legalMoves, inCheckPiece);
}

function afterMove() {
  selected = null;
  legalMoves = [];
  turn = turn === COLOR.RED ? COLOR.BLACK : COLOR.RED;

  const checked  = isInCheck(grid, turn);
  const hasMoves = hasAnyLegalMove(grid, turn);

  if (!hasMoves) {
    gameOver = true;
    const winner = turn === COLOR.RED ? '黑方' : '红方';
    setStatus(checked ? `将死！${winner}胜利！` : '困毙！平局！');
  } else {
    setStatus(checked ? `${colorName(turn)} 被将军！` : `${colorName(turn)} 走棋`);
  }

  repaint();
}

canvas.addEventListener('click', e => {
  if (gameOver) return;
  const pos = canvasToGrid(canvas, e.clientX, e.clientY);
  if (!pos) return;

  const { col, row } = pos;
  const piece = getPiece(grid, col, row);

  if (selected) {
    const hit = legalMoves.find(m => m.col === col && m.row === row);
    if (hit) {
      grid = movePiece(grid, selected.col, selected.row, col, row);
      afterMove();
      return;
    }
    selected = null;
    legalMoves = [];
  }

  if (piece?.color === turn) {
    selected   = { col, row };
    legalMoves = getLegalMoves(grid, col, row);
  }

  repaint();
});

document.getElementById('restart').addEventListener('click', () => {
  grid      = createInitialBoard();
  turn      = COLOR.RED;
  selected  = null;
  legalMoves = [];
  gameOver  = false;
  setStatus('红方走棋');
  repaint();
});

setStatus('红方走棋');
repaint();
