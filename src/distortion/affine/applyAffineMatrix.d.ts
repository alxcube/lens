import { AffineMatrix } from "./AffineMatrix";
/**
 * Project coordinates using affine projection matrix.
 *
 * @param x X-coordinate.
 * @param y Y-coordinate.
 * @param matrix Affine matrix.
 * @returns Mapped coords pair.
 */
export declare function applyAffineMatrix(x: number, y: number, matrix: AffineMatrix): [number, number];
