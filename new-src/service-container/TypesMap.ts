import type { DistortionProcessorFactory } from "../distortion-processing/DistortionProcessorFactory";
import { DistortionController } from "../distortion-processing/DistortionController";
import { DistortionService } from "../distortion-processing/DistortionService";
import type { OutputViewportResolver } from "../output-viewport-strategy/OutputViewportResolver";
import type { OutputViewportStrategiesPool } from "../output-viewport-strategy/OutputViewportStrategiesPool";
import type { ReversePixelMapperFactoriesPool } from "../pixel-mapper/ReversePixelMapperFactoriesPool";
import type { ReversePixelMapperResolver } from "../pixel-mapper/ReversePixelMapperResolver";
import type { ResampleFilterResolver } from "../resample-filter/ResampleFilterResolver";
import type { ResampleFilterFactory } from "../resample-filter/ResampleFilterFactory";
import type { ResampleFilterPresetsPool } from "../resample-filter/ResampleFilterPresetsPool";
import type { ColorResamplerFactoriesPool } from "../color-resampler/ColorResamplerFactoriesPool";
import type { ColorResamplerResolver } from "../color-resampler/ColorResamplerResolver";
import type { WeightingFunctionFactoriesPool } from "../weighting-function/WeightingFunctionFactoriesPool";
import type { ImageAdapterFactoriesPool } from "../image-adapter/ImageAdapterFactoriesPool";
import type { ImageAdapterResolver } from "../image-adapter/ImageAdapterResolver";

export interface TypesMap {
  DistortionProcessorFactory: DistortionProcessorFactory;
  DistortionController: DistortionController;
  DistortionService: DistortionService;
  OutputViewportResolver: OutputViewportResolver;
  OutputViewportStrategiesPool: OutputViewportStrategiesPool;
  ReversePixelMapperFactoriesPool: ReversePixelMapperFactoriesPool;
  ReversePixelMapperResolver: ReversePixelMapperResolver;
  ResampleFilterFactory: ResampleFilterFactory;
  ResampleFilterPresetsPool: ResampleFilterPresetsPool;
  ResampleFilterResolver: ResampleFilterResolver;
  ColorResamplerFactoriesPool: ColorResamplerFactoriesPool;
  ColorResamplerResolver: ColorResamplerResolver;
  WeightingFunctionFactoriesPool: WeightingFunctionFactoriesPool;
  ImageAdapterFactoriesPool: ImageAdapterFactoriesPool;
  ImageAdapterResolver: ImageAdapterResolver;
}
