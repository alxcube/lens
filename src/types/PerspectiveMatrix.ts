/**
 * Perspective matrix: [sx, ry, tx, rx, sy, ty, px, py].
 */
export type PerspectiveMatrix = [
    number, number, number,
    number, number, number,
    number, number, 1?
];