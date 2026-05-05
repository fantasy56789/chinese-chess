// Canvas rendering: board, pieces, selection highlights — no game logic

import { COLOR, LABEL } from './pieces.js';

const CELL = 64;
const MARGIN = 48;
const RADIUS = 27;

export function initCanvas(canvas) {
  canvas.width  = CELL * 8 + MARGIN * 2;
  canvas.height = CELL * 9 + MARGIN * 2;
}

export function render(canvas, grid, selected, legalMoves, inCheck) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBoard(ctx);
  if (legalMoves?.length) drawHints(ctx, legalMoves);
  if (selected) drawSelected(ctx, selected);
  drawPieces(ctx, grid, inCheck);
}

const toPixel = (col, row) => ({ x: MARGIN + col * CELL, y: MARGIN + row * CELL });

function drawBoard(ctx) {
  // Background
  const grad = ctx.createLinearGradient(0, 0, ctx.canvas.width, ctx.canvas.height);
  grad.addColorStop(0, '#f5dda0');
  grad.addColorStop(1, '#e8c870');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  // Grid lines
  ctx.strokeStyle = '#7a4010';
  ctx.lineWidth = 1.2;

  for (let r = 0; r < 10; r++) {
    const { x: x1, y } = toPixel(0, r);
    ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(toPixel(8, r).x, y); ctx.stroke();
  }
  for (let c = 0; c < 9; c++) {
    const x = toPixel(c, 0).x;
    if (c === 0 || c === 8) {
      ctx.beginPath(); ctx.moveTo(x, toPixel(c,0).y); ctx.lineTo(x, toPixel(c,9).y); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(x, toPixel(c,0).y); ctx.lineTo(x, toPixel(c,4).y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, toPixel(c,5).y); ctx.lineTo(x, toPixel(c,9).y); ctx.stroke();
    }
  }

  // Palace diagonals
  drawPalace(ctx, 3, 0, 5, 2);
  drawPalace(ctx, 3, 7, 5, 9);

  // River text
  ctx.fillStyle = '#7a4010';
  ctx.font = 'bold 20px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const riverY = MARGIN + CELL * 4.5;
  ctx.fillText('楚  河', MARGIN + CELL * 2.2, riverY);
  ctx.fillText('汉  界', MARGIN + CELL * 5.8, riverY);

  // Corner marks on key intersections
  drawMarks(ctx);
}

function drawPalace(ctx, c1, r1, c2, r2) {
  const a = toPixel(c1, r1), b = toPixel(c2, r2);
  const c = toPixel(c2, r1), d = toPixel(c1, r2);
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.stroke();
}

function drawMarks(ctx) {
  const marks = [
    [1,2],[7,2],[1,7],[7,7],
    [0,3],[2,3],[4,3],[6,3],[8,3],
    [0,6],[2,6],[4,6],[6,6],[8,6],
  ];
  ctx.strokeStyle = '#7a4010';
  ctx.lineWidth = 1.2;
  marks.forEach(([c, r]) => drawCrosshair(ctx, c, r));
}

function drawCrosshair(ctx, col, row) {
  const { x, y } = toPixel(col, row);
  const s = 5, g = 3;
  const segs = [];
  if (row > 0) segs.push([[x-s,y-g],[x-s,y-s],[x-g,y-s]]);
  if (row > 0) segs.push([[x+g,y-s],[x+s,y-s],[x+s,y-g]]);
  if (row < 9) segs.push([[x-s,y+g],[x-s,y+s],[x-g,y+s]]);
  if (row < 9) segs.push([[x+g,y+s],[x+s,y+s],[x+s,y+g]]);
  segs.forEach(([[x1,y1],[x2,y2],[x3,y3]]) => {
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.lineTo(x3,y3); ctx.stroke();
  });
}

function drawHints(ctx, moves) {
  moves.forEach(({ col, row }) => {
    const { x, y } = toPixel(col, row);
    ctx.fillStyle = 'rgba(50, 200, 80, 0.45)';
    ctx.beginPath(); ctx.arc(x, y, RADIUS, 0, Math.PI * 2); ctx.fill();
  });
}

function drawSelected(ctx, { col, row }) {
  const { x, y } = toPixel(col, row);
  ctx.strokeStyle = '#22cc44';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, RADIUS + 4, 0, Math.PI * 2); ctx.stroke();
}

function drawPieces(ctx, grid, inCheck) {
  for (let r = 0; r < 10; r++)
    for (let c = 0; c < 9; c++) {
      const piece = grid[r][c];
      if (piece) drawPiece(ctx, piece, c, r, inCheck);
    }
}

function drawPiece(ctx, piece, col, row, inCheck) {
  const { x, y } = toPixel(col, row);
  const isRed = piece.color === COLOR.RED;
  const isChecked = inCheck?.type === piece.type && inCheck?.color === piece.color;

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.arc(x+2, y+3, RADIUS, 0, Math.PI*2); ctx.fill();

  // Outer ring — flash red if in check
  ctx.fillStyle = isChecked ? '#ff0000' : (isRed ? '#b80000' : '#1a1a1a');
  ctx.beginPath(); ctx.arc(x, y, RADIUS, 0, Math.PI*2); ctx.fill();

  // Inner disc
  const innerColor = isRed ? '#e63030' : '#2e2e2e';
  ctx.fillStyle = innerColor;
  ctx.beginPath(); ctx.arc(x, y, RADIUS - 4, 0, Math.PI*2); ctx.fill();

  // Thin decorative ring
  ctx.strokeStyle = isRed ? 'rgba(255,200,100,0.6)' : 'rgba(180,180,180,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(x, y, RADIUS - 7, 0, Math.PI*2); ctx.stroke();

  // Label
  ctx.fillStyle = '#ffd700';
  ctx.font = `bold 22px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(LABEL[piece.color][piece.type], x, y + 1);
}

export function canvasToGrid(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const x = (clientX - rect.left) * (canvas.width / rect.width);
  const y = (clientY - rect.top)  * (canvas.height / rect.height);
  const col = Math.round((x - MARGIN) / CELL);
  const row = Math.round((y - MARGIN) / CELL);
  if (col < 0 || col > 8 || row < 0 || row > 9) return null;
  return { col, row };
}
