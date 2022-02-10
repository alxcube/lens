import { PerspectiveMatrix } from "./PerspectiveMatrix";
/**
 * Project coordinates using projection matrix.
 *
 * @param x X-coordinate.
 * @param y Y-coordinate.
 * @param matrix Perspective matrix.
 * @returns Mapped coords pair.
 */
export declare function applyPerspectiveMatrix(x: number, y: number, matrix: PerspectiveMatrix): [number, number];
