import type {
  DistortionServiceOptions,
  ReversePixelMapper,
  ReversePixelMapperFactoriesPoolKeyMap,
} from "../../src";
import type { SourceName } from "../lib/paths";

/**
 * Tolerances a compare case must meet.
 */
export interface CompareTolerance {
  /**
   * Max share of pixels that pixelmatch reports as different (0..1).
   */
  maxMismatchRatio: number;

  /**
   * Max absolute difference of any single channel value (0..255), over all
   * pixels and all four channels.
   */
  maxChannelDiff: number;

  /**
   * Min PSNR in dB (RGBA, 8-bit).
   */
  minPsnr: number;
}

/**
 * A known difference between Lens and ImageMagick: a finding that isn't fixed
 * yet. Cases that hit it get its looser tolerance, and the report lists it.
 */
export interface KnownDeviation {
  /**
   * Short identifier.
   */
  id: string;

  /**
   * What differs and why (with IM source references where known).
   */
  reason: string;

  /**
   * Tolerance that the affected cases meet while the deviation exists.
   */
  tolerance: CompareTolerance;
}

/**
 * One Lens vs ImageMagick comparison.
 */
export interface CompareCase {
  /**
   * Unique id, also the reference file name: `references/<id>.png`.
   * Lowercase letters, digits and dashes.
   */
  id: string;

  /**
   * What the case checks.
   */
  description: string;

  /**
   * Source image.
   */
  source: SourceName;

  /**
   * Lens side: `distort(image, distortion, args, options)`, or
   * `distort(image, mapper(), options)`.
   */
  lens:
    | {
        distortion: keyof ReversePixelMapperFactoriesPoolKeyMap;
        args: number[];
        options: DistortionServiceOptions;
      }
    | {
        /**
         * Creates the reverse pixel mapper for `distort(image, mapper,
         * options)`, for settings a distortion name and arguments can't
         * express (e.g. the Shepards power). Called once per run, as mappers
         * may keep state (best fit).
         */
        mapper: () => ReversePixelMapper;
        options: DistortionServiceOptions;
      };

  /**
   * ImageMagick side: the arguments between the input file and the output
   * file. The generator adds the input path in front and
   * `-print "%g" +repage -depth 8 -strip PNG32:<output>` at the end.
   */
  magick: string[];

  /**
   * Known deviations this case hits. Each loosens the tolerance to its own
   * (the loosest value of each metric wins). Remove an entry once Lens is
   * fixed, so the case is held to the strict default again.
   */
  knownDeviations?: KnownDeviation[];

  /**
   * Tolerance override, applied after the known deviations. Use only with a
   * comment that says why. Defaults to DEFAULT_TOLERANCE.
   */
  tolerance?: Partial<CompareTolerance>;
}
