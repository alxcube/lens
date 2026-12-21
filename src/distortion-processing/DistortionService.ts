import { InterpolationMethod } from "../color-interpolator";
import { isEwaColorResampler } from "../color-resampler";
import type { ColorStringParser } from "../color-string-parser";
import { isImageAdapter } from "../image-adapter";
import {
  type VirtualPixelDecoratorApplicator,
  VirtualPixelMethod,
} from "../pixel-accessor";
import { isReversePixelMapper, isSourceOffsetCorrected } from "../pixel-mapper";
import { isColor } from "../types";
import { InvalidArgument } from "../exception";
import type {
  DistortionController,
  DistortionControllerOptions,
} from "./DistortionController";
import type {
  ReversePixelMapperResolver,
  GetReversePixelMapperFactoryArgs,
  ReversePixelMapperFactoriesPoolKeyMap,
  ReversePixelMapper,
} from "../pixel-mapper";
import type { ImageAdapter, ImageAdapterResolver } from "../image-adapter";
import type {
  ColorResamplerResolver,
  ColorResamplerResolverOptions,
  ColorResampler,
} from "../color-resampler";
import type { Color, Point } from "../types";
import type {
  DistortionBackend,
  GpuBackend,
  GpuFallbackReason,
  GpuOption,
  GpuPreparation,
} from "./GpuBackend";

/**
 * Valid `backend` option values.
 */
const BACKENDS: readonly DistortionBackend[] = ["cpu", "gpu", "auto"];

/**
 * Distortion service options.
 */
export type DistortionServiceOptions = DistortionControllerOptions &
  Omit<ColorResamplerResolverOptions, "matteColor"> & {
    /**
     * Matte color. Used for invalid pixel mappings, for which no real color can be calculated from source image.
     * @default [0, 0, 0, 0]
     */
    matteColor?: Color | string;

    /**
     * Image background color. May be used as virtual pixel color or interpolation color.
     *
     * @default [0, 0, 0, 0] (transparent).
     */
    imageBackgroundColor?: Color | string;

    /**
     * Source image viewport offset, ImageMagick's page offset (`-repage`).
     *
     * Distortion factories always see the offset source viewport, so it
     * affects offset-dependent coefficients such as the default centre. As in
     * ImageMagick, the offset is subtracted from the mapped source coordinates
     * only in a best-fit distortion (`viewport: "bestFit"` or `true` with a
     * distortion that supports best fit), and never for Arc. With the source
     * viewport or a user-provided viewport the source is looked up at the
     * mapped coordinates as they are, and the output viewport starts at
     * `(0, 0)` unless given.
     */
    imageViewportOffset?: Point;

    /**
     * Distortion backend: `"cpu"`, `"gpu"` or `"auto"` (the GPU for outputs
     * large enough to pay off, see DistortionBackend). `"gpu"` and `"auto"`
     * need `registerGpuBackend()` from `@alxcube/lens/gpu` and run on CPU
     * when the GPU can't do the distortion; the result tells which backend
     * ran and why (`backend`, `fallbackReason`).
     *
     * @default "cpu"
     */
    backend?: DistortionBackend;

    /**
     * WebGPU entry point for `backend: "gpu"`: a `GPU` object or a
     * `GPUDevice`. Defaults to `navigator.gpu`. In Node.js, pass `create()`
     * of the `webgpu` package.
     */
    gpu?: GpuOption;
  };

/**
 * Distortion result interface.
 */
export interface DistortionResult<ResourceType> {
  /**
   * Distorted image.
   */
  image: ImageAdapter<ResourceType>;

  /**
   * Reverse pixel mapper instance, used for distortion.
   */
  distortion: ReversePixelMapper;

  /**
   * Distortion process start timestamp.
   */
  startTimestamp: number;

  /**
   * Distortion process end timestamp.
   */
  endTimestamp: number;

  /**
   * Distortion process duration (ms)
   */
  duration: number;

  /**
   * Color weight lookup table used in EWA resampler.
   */
  weightLookupTable?: number[];

  /**
   * Backend the distortion ran on.
   */
  backend: "cpu" | "gpu";

  /**
   * Why a distortion with `backend: "gpu"` or `"auto"` ran on CPU. Undefined
   * when it ran on GPU, or with `backend: "cpu"`.
   */
  fallbackReason?: GpuFallbackReason;
}

/**
 * Distortion service class.
 */
export class DistortionService {
  /**
   * DistortionService constructor.
   *
   * @param reversePixelMapperResolver
   * @param colorResamplerResolver
   * @param distortionController
   * @param imageAdapterResolver
   * @param colorStringParser
   * @param virtualPixelDecoratorApplicator
   * @param gpuBackendLocator Returns the registered GPU backend, if any.
   */
  constructor(
    private readonly reversePixelMapperResolver: ReversePixelMapperResolver,
    private readonly colorResamplerResolver: ColorResamplerResolver,
    private readonly distortionController: DistortionController,
    private readonly imageAdapterResolver: ImageAdapterResolver,
    private readonly colorStringParser: ColorStringParser,
    private readonly virtualPixelDecoratorApplicator: VirtualPixelDecoratorApplicator,
    private readonly gpuBackendLocator: () => GpuBackend | undefined = () =>
      undefined
  ) {}

  /**
   * Distorts image using distortion name and distortion arguments.
   *
   * @param image
   * @param distortion
   * @param args
   * @param options
   */
  distort<ResourceType, K extends keyof ReversePixelMapperFactoriesPoolKeyMap>(
    image: ResourceType | ImageAdapter<ResourceType>,
    distortion: K,
    args: GetReversePixelMapperFactoryArgs<K>,
    options?: DistortionServiceOptions
  ): Promise<DistortionResult<ResourceType>>;

  /**
   * Distorts image using provided ReversePixelMapper.
   *
   * @param image
   * @param reversePixelMapper
   * @param options
   */
  distort<ResourceType>(
    image: ResourceType | ImageAdapter<ResourceType>,
    reversePixelMapper: ReversePixelMapper,
    options?: DistortionServiceOptions
  ): Promise<DistortionResult<ResourceType>>;

  /**
   * Distorts image.
   *
   * @param image
   * @param distortionOrMapper
   * @param argsOrOptions
   * @param mayBeOptions
   */
  distort<ResourceType>(
    image: ResourceType | ImageAdapter<ResourceType>,
    distortionOrMapper:
      keyof ReversePixelMapperFactoriesPoolKeyMap | string | ReversePixelMapper,
    argsOrOptions: number[] | DistortionServiceOptions | undefined,
    mayBeOptions?: DistortionServiceOptions
  ): Promise<DistortionResult<ResourceType>>;

  /**
   * distort method implementation.
   *
   * @param image
   * @param distortionOrMapper
   * @param argsOrOptions
   * @param mayBeOptions
   */
  async distort<ResourceType>(
    image: ResourceType | ImageAdapter<ResourceType>,
    distortionOrMapper:
      keyof ReversePixelMapperFactoriesPoolKeyMap | string | ReversePixelMapper,
    argsOrOptions: number[] | DistortionServiceOptions | undefined,
    mayBeOptions?: DistortionServiceOptions
  ): Promise<DistortionResult<ResourceType>> {
    const [imageAdapter, reversePixelMapper, options] = this.clarifyArguments(
      image,
      distortionOrMapper,
      argsOrOptions,
      mayBeOptions
    );
    const { backend = "cpu" } = options;
    if (!BACKENDS.includes(backend)) {
      throw new InvalidArgument(
        `Unknown backend "${String(backend)}", expected "cpu", "gpu" or "auto"`
      );
    }

    // As in ImageMagick, the source offset (page) is subtracted from the
    // source lookups only in a best-fit distortion other than Arc. Otherwise
    // an offset already set on the adapter's viewport is removed for the
    // duration of the distortion (the mapper was created with it), and
    // restored afterwards.
    const sourceViewport = imageAdapter.getViewport();
    const correctOffset = isSourceOffsetCorrected(
      reversePixelMapper,
      options.viewport
    );
    const removedX = correctOffset ? 0 : sourceViewport.x1;
    const removedY = correctOffset ? 0 : sourceViewport.y1;
    const removeOffset = removedX !== 0 || removedY !== 0;
    if (removeOffset) {
      sourceViewport.offset(-removedX, -removedY);
    }

    let colorResampler: ColorResampler;
    let distortedImage: ImageAdapter<ResourceType>;
    let startTimestamp: number;
    let gpuPreparation: GpuPreparation | undefined;
    let fallbackReason: GpuFallbackReason | undefined;
    try {
      const { matteColor, interpolationMethod, virtualPixelMethod } =
        this.resolveResamplingOptions(imageAdapter, options);
      colorResampler = this.getColorResampler(
        imageAdapter,
        reversePixelMapper,
        options,
        matteColor,
        interpolationMethod,
        virtualPixelMethod
      );

      startTimestamp = Date.now();
      if (backend !== "cpu") {
        const gpuBackend = this.gpuBackendLocator();
        if (!gpuBackend) {
          fallbackReason = "gpu-not-registered";
        } else {
          const prepared = await gpuBackend.prepare(
            {
              source: imageAdapter,
              mapper: reversePixelMapper,
              resampler: colorResampler,
              interpolationMethod,
              virtualPixelMethod,
              matteColor,
              outputScaling: options.outputScaling ?? 1,
              abortSignal: options.abortSignal,
              backend,
            },
            options.gpu
          );
          if ("fallbackReason" in prepared) {
            fallbackReason = prepared.fallbackReason;
          } else {
            gpuPreparation = prepared;
          }
        }
      }

      distortedImage = await this.distortionController.distort(
        imageAdapter,
        reversePixelMapper,
        colorResampler,
        options,
        gpuPreparation?.processorFactory
      );
      if (gpuPreparation) {
        fallbackReason = gpuPreparation.getFallbackReason();
      }
    } finally {
      if (removeOffset) {
        sourceViewport.offset(removedX, removedY);
      }
    }
    const endTimestamp = Date.now();

    const weightLookupTable = isEwaColorResampler(colorResampler)
      ? colorResampler.getWeightLookupTable()
      : undefined;

    return {
      image: distortedImage,
      distortion: reversePixelMapper,
      startTimestamp,
      endTimestamp,
      duration: endTimestamp - startTimestamp,
      weightLookupTable,
      backend: gpuPreparation && !fallbackReason ? "gpu" : "cpu",
      fallbackReason,
    };
  }

  /**
   * Resolves source image adapter for distortion.
   *
   * @param image
   * @private
   */
  private resolveImageAdapter<ResourceType>(
    image: ResourceType | ImageAdapter<ResourceType>
  ): ImageAdapter<ResourceType> {
    if (isImageAdapter(image)) {
      return image;
    }
    return this.imageAdapterResolver.resolve(image);
  }

  /**
   * Clarifies ambiguous arguments, creates the reverse pixel mapper (its
   * factory sees the source viewport with imageViewportOffset applied) and then
   * applies image adapter options.
   *
   * @param image
   * @param distortionOrMapper
   * @param argsOrOptions
   * @param mayBeOptions
   * @private
   */
  private clarifyArguments<ResourceType>(
    image: ResourceType | ImageAdapter<ResourceType>,
    distortionOrMapper:
      keyof ReversePixelMapperFactoriesPoolKeyMap | string | ReversePixelMapper,
    argsOrOptions: number[] | DistortionServiceOptions | undefined,
    mayBeOptions?: DistortionServiceOptions
  ): [
    ImageAdapter<ResourceType>,
    ReversePixelMapper,
    DistortionServiceOptions,
  ] {
    const imageAdapter = this.resolveImageAdapter(image);

    if (isReversePixelMapper(distortionOrMapper)) {
      if (Array.isArray(argsOrOptions)) {
        throw new TypeError(
          "Argument 3 should be options object or undefined when passing ReversePixelMapper as second argument"
        );
      }
      const options = argsOrOptions || {};
      this.setImageAdapterOptions(imageAdapter, distortionOrMapper, options);
      return [imageAdapter, distortionOrMapper, options];
    }

    if (!Array.isArray(argsOrOptions)) {
      throw new TypeError("Missing distortion arguments");
    }
    const options = mayBeOptions || {};

    // Factories get the source viewport as ImageMagick sees it, image page
    // offset included (e.g. the default ScaleRotateTranslate centre depends
    // on it). Resolve against an offset copy, so a factory that throws leaves
    // a user-supplied adapter unchanged; apply the options to the adapter only
    // after the mapper is created.
    const { imageViewportOffset } = options;
    const viewport = imageViewportOffset
      ? imageAdapter
          .getViewport()
          .clone()
          .offset(...imageViewportOffset)
      : imageAdapter.getViewport();

    const reversePixelMapper = this.reversePixelMapperResolver.resolve(
      distortionOrMapper,
      argsOrOptions,
      viewport
    );

    this.setImageAdapterOptions(imageAdapter, reversePixelMapper, options);

    return [imageAdapter, reversePixelMapper, options];
  }

  /**
   * Resolves resampling options shared by CPU and GPU backends, defaults
   * applied.
   *
   * @param image
   * @param options
   * @private
   */
  private resolveResamplingOptions<T>(
    image: ImageAdapter<T>,
    options: DistortionServiceOptions
  ): {
    matteColor: Color;
    interpolationMethod: InterpolationMethod;
    virtualPixelMethod: VirtualPixelMethod;
  } {
    const {
      matteColor,
      virtualPixelMethod = VirtualPixelMethod.TRANSPARENT,
      interpolationMethod = InterpolationMethod.BILINEAR,
    } = options;
    return {
      matteColor: this.resolveColor(matteColor, image.getQuantumRange()),
      interpolationMethod,
      virtualPixelMethod,
    };
  }

  /**
   * Returns color resampler for image distortion.
   *
   * @param image
   * @param reversePixelMapper
   * @param options
   * @param realMatteColor
   * @param interpolationMethod
   * @param virtualPixelMethod
   * @private
   */
  private getColorResampler<T>(
    image: ImageAdapter<T>,
    reversePixelMapper: ReversePixelMapper,
    options: DistortionServiceOptions,
    realMatteColor: Color,
    interpolationMethod: InterpolationMethod,
    virtualPixelMethod: VirtualPixelMethod
  ): ColorResampler {
    const { filter = "RobidouxSharp", preferredResampler } = options;

    // Apply virtual pixel decorator
    const virtualPixelDecoratedImage =
      this.virtualPixelDecoratorApplicator.decorate(image, virtualPixelMethod);

    return this.colorResamplerResolver.resolve(
      virtualPixelDecoratedImage,
      reversePixelMapper,
      {
        preferredResampler,
        matteColor: realMatteColor,
        filter,
        interpolationMethod,
        virtualPixelMethod,
      }
    );
  }

  /**
   * Sets image adapter options (background color, viewport offset) from
   * provided distortion options. Mutates the adapter: call it only after the
   * reverse pixel mapper was created. The background color is resolved before
   * anything is changed, so an invalid color leaves the adapter untouched.
   *
   * The viewport offset is applied to the adapter (so that source lookups
   * subtract it) only where ImageMagick subtracts the page offset: in a
   * best-fit distortion other than Arc (see isSourceOffsetCorrected()).
   * Otherwise it only affects the mapper's coefficients.
   *
   * @param image
   * @param reversePixelMapper
   * @param options
   * @private
   */
  private setImageAdapterOptions<T>(
    image: ImageAdapter<T>,
    reversePixelMapper: ReversePixelMapper,
    options: DistortionServiceOptions
  ): void {
    const { imageBackgroundColor, imageViewportOffset } = options;

    image.setBackgroundColor(
      this.resolveColor(imageBackgroundColor, image.getQuantumRange())
    );
    if (
      imageViewportOffset &&
      isSourceOffsetCorrected(reversePixelMapper, options.viewport)
    ) {
      image.getViewport().offset(...imageViewportOffset);
    }
  }

  /**
   * Resolves color from color options.
   *
   * @param color
   * @param quantumRange
   * @param defaultValue
   * @private
   */
  private resolveColor(
    color: Color | string | undefined,
    quantumRange: number,
    defaultValue: Color = [0, 0, 0, 0]
  ): Color {
    if (color === undefined) {
      return defaultValue;
    }
    if (isColor(color)) {
      return color;
    }
    const parsedColor = this.colorStringParser.parse(color, quantumRange);
    if (!parsedColor) {
      return defaultValue;
    }
    return parsedColor;
  }
}
