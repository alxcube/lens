import type { ServiceContainer, ServiceProvider } from "../service-container";
import { BaseColorInterpolatorFactory } from "./BaseColorInterpolatorFactory";

export const colorInterpolationProvider: ServiceProvider = {
  register(container: ServiceContainer) {
    container.register(
      "ColorInterpolatorFactory",
      new BaseColorInterpolatorFactory()
    );
  },
};
