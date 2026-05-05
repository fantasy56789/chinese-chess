// Piece constants, labels, and pure movement validators

export const COLOR = { RED: 'red', BLACK: 'black' };

export const TYPE = {
  GENERAL: 'G', ADVISOR: 'A', ELEPHANT: 'E',
  HORSE: 'H', CHARIOT: 'C', CANNON: 'N', PAWN: 'P',
};

export const LABEL = {
  [COLOR.RED]:   { G:'帅', A:'仕', E:'相', H:'马', C:'车', N:'炮', P:'兵' },
  [COLOR.BLACK]: { G:'将', A:'士', E:'象', H:'马', C:'车', N:'炮', P:'卒' },
};

const inPalace = (col, row, color) => {
  const [r0, r1] = color === COLOR.RED ? [7, 9] : [0, 2];
  return col >= 3 && col <= 5 && row >= r0 && row <= r1;
};

const countBetween = (c1, r1, c2, r2, get) => {
  let n = 0;
  if (c1 === c2) {
    for (let r = Math.min(r1,r2)+1; r < Math.max(r1,r2); r++) if (get(c1,r)) n++;
  } else {
    for (let c = Math.min(c1,c2)+1; c < Math.max(c1,c2); c++) if (get(c,r1)) n++;
  }
  return n;
};

// Each validator: (fc, fr, tc, tr, color, getPiece) => boolean
// Assumes target square is empty or enemy (friendly filtering done upstream)
export const MOVES = {
  [TYPE.GENERAL]: (fc, fr, tc, tr, color) => {
    if (!inPalace(tc, tr, color)) return false;
    return Math.abs(tc-fc) + Math.abs(tr-fr) === 1;
  },
  [TYPE.ADVISOR]: (fc, fr, tc, tr, color) => {
    if (!inPalace(tc, tr, color)) return false;
    return Math.abs(tc-fc) === 1 && Math.abs(tr-fr) === 1;
  },
  [TYPE.ELEPHANT]: (fc, fr, tc, tr, color, get) => {
    if (color === COLOR.RED ? tc < 0 || tr < 5 : tr > 4) return false;
    const dc = tc-fc, dr = tr-fr;
    if (Math.abs(dc) !== 2 || Math.abs(dr) !== 2) return false;
    return !get(fc + dc/2, fr + dr/2);
  },
  [TYPE.HORSE]: (fc, fr, tc, tr, _color, get) => {
    const dc = tc-fc, dr = tr-fr;
    if (Math.abs(dc) === 1 && Math.abs(dr) === 2) return !get(fc, fr + Math.sign(dr));
    if (Math.abs(dc) === 2 && Math.abs(dr) === 1) return !get(fc + Math.sign(dc), fr);
    return false;
  },
  [TYPE.CHARIOT]: (fc, fr, tc, tr, _color, get) => {
    if (fc !== tc && fr !== tr) return false;
    return countBetween(fc, fr, tc, tr, get) === 0;
  },
  [TYPE.CANNON]: (fc, fr, tc, tr, _color, get) => {
    if (fc !== tc && fr !== tr) return false;
    const between = countBetween(fc, fr, tc, tr, get);
    return get(tc, tr) ? between === 1 : between === 0;
  },
  [TYPE.PAWN]: (fc, fr, tc, tr, color) => {
    const dc = tc-fc, dr = tr-fr;
    const forward = color === COLOR.RED ? -1 : 1;
    const crossed = color === COLOR.RED ? fr < 5 : fr > 4;
    if (dc === 0 && dr === forward) return true;
    if (crossed && Math.abs(dc) === 1 && dr === 0) return true;
    return false;
  },
};
