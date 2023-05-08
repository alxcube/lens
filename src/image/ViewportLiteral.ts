/**
 * Plain object, describing image viewport.
 *
 * @category Image Adapter
 * @public
 */
export type ViewportLiteral =
  | {
      x1: number;
      y1: number;
      x2: number;
      y2: number;
    }
  | {
      width: number;
      height: number;
      x?: number;
      y?: number;
    };
