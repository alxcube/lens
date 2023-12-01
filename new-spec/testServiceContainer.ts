import { serviceContainer } from "../new-src";
import { FakeImageAdapterFactory } from "./mock/FakeImageAdapterFactory";

export const TEST_IMAGE_ADAPTER_FACTORY = "test";
const imageAdapterFactoriesPool = serviceContainer.resolve(
  "ImageAdapterFactoriesPool"
);
imageAdapterFactoriesPool.add(
  TEST_IMAGE_ADAPTER_FACTORY,
  new FakeImageAdapterFactory()
);

export { serviceContainer as testServiceContainer };
