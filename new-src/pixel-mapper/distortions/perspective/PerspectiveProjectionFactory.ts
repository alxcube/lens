import { Perspective, type PerspectiveMatrix } from "./Perspective";
import type { ReversePixelMapperFactory } from "../../ReversePixelMapperFactory";

/**
 * Creates perspective distortion using perspective matrix.
 *
 * @param matrix Perspective matrix.
 * @returns Perspective instance.
 * @see https://imagemagick.org/api/MagickCore/distort_8c_source.html#l00853 Generating inverted perspective distortion matrix from forward perspective matrix at ImageMagick docs
 * @category Reverse Pixel Mapper Factory
 * @public
 */
export class PerspectiveProjectionFactory
  implements ReversePixelMapperFactory<PerspectiveMatrix>
{
  create(args: PerspectiveMatrix): Perspective {
    return Perspective.fromForwardMatrix(args);
  }
}
