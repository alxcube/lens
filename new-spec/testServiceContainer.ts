import { serviceContainer } from "../new-src";
import { FakeDistortionProcessorFactory } from "./mock/FakeDistortionProcessorFactory";
import { FakeImageAdapterFactory } from "./mock/FakeImageAdapterFactory";
import { FakeResampleFilterFactory } from "./mock/FakeResampleFilterFactory";
import { FakeReversePixelMapperFactory } from "./mock/FakeReversePixelMapperFactory";

export const testServiceContainer = serviceContainer.createChild();

export const TEST_IMAGE_ADAPTER_FACTORY = "test-image-adapter-factory";
const imageAdapterFactoriesPool = testServiceContainer.resolve(
  "ImageAdapterFactoriesPool"
);
imageAdapterFactoriesPool.add(
  TEST_IMAGE_ADAPTER_FACTORY,
  new FakeImageAdapterFactory()
);

export const TEST_REVERSE_PIXEL_MAPPER_FACTORY = "test-reverse-pixel-mapper";
declare module "../new-src/pixel-mapper/ReversePixelMapperFactoriesPool" {
  export interface ReversePixelMapperFactoriesPoolKeyMap {
    [TEST_REVERSE_PIXEL_MAPPER_FACTORY]: FakeReversePixelMapperFactory;
  }
}
const reversePixelMapperFactoriesPool = testServiceContainer.resolve(
  "ReversePixelMapperFactoriesPool"
);
reversePixelMapperFactoriesPool.add(
  TEST_REVERSE_PIXEL_MAPPER_FACTORY,
  new FakeReversePixelMapperFactory()
);

testServiceContainer.register(
  "ResampleFilterFactory",
  new FakeResampleFilterFactory()
);

testServiceContainer.register(
  "DistortionProcessorFactory",
  new FakeDistortionProcessorFactory()
);
