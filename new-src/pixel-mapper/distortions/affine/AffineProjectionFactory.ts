import { Affine, type AffineMatrix } from "./Affine";
import { type ReversePixelMapperFactory } from "../../ReversePixelMapperFactory";

/**
 * Creates affine distortion using forward affine matrix.
 *
 * @param matrix Affine projection coefficients: [sx, ry, rx, sy, tx, ty].
 * @returns Affine instance.
 * @see https://imagemagick.org/api/MagickCore/distort_8c_source.html#l00609 Generating inverted affine distortion matrix from forward affine matrix at ImageMagick source
 * @category Reverse Pixel Mapper Factory
 * @public
 */
export class AffineProjectionFactory
  implements ReversePixelMapperFactory<AffineMatrix>
{
  create([sx, ry, rx, sy, tx, ty]: AffineMatrix): Affine {
    return Affine.fromForwardMatrix([sx, rx, tx, ry, sy, ty]);
  }
}
