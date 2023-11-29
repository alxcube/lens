import type { ServiceProvider } from "../service-container/ServiceProvider";
import type { ServiceContainer } from "../service-container/ServiceContainer";
import { BaseDistortionProcessorFactory } from "./BaseDistortionProcessorFactory";
import { DistortionController } from "./DistortionController";
import { DistortionService } from "./DistortionService";

export const distortionProcessingProvider: ServiceProvider = {
  register(container: ServiceContainer) {
    container.register(
      "DistortionProcessorFactory",
      () => new BaseDistortionProcessorFactory()
    );

    container.register("DistortionController", (c) => {
      return new DistortionController(
        c.resolve("OutputViewportResolver"),
        c.resolve("DistortionProcessorFactory")
      );
    });

    container.register("DistortionService", (c) => {
      return new DistortionService(
        c.resolve("ReversePixelMapperResolver"),
        c.resolve("ColorResamplerResolver"),
        c.resolve("DistortionController"),
        c.resolve("ImageAdapterResolver")
      );
    });
  },
};
