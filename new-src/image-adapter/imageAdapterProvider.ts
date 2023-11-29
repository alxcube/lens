import type { ServiceProvider, ServiceContainer } from "../service-container";
import type { ImageAdapterFactoriesPool } from "./ImageAdapterFactoriesPool";
import { BasePool } from "../pool";
import { CanvasFactory } from "./CanvasFactory";
import { BaseImageAdapterResolver } from "./BaseImageAdapterResolver";

export const imageAdapterProvider: ServiceProvider = {
  register(container: ServiceContainer) {
    const pool: ImageAdapterFactoriesPool = new BasePool();
    pool.add("BrowserCanvas", new CanvasFactory());
    container.register("ImageAdapterFactoriesPool", pool);

    container.register("ImageAdapterResolver", (c) => {
      return new BaseImageAdapterResolver(
        c.resolve("ImageAdapterFactoriesPool")
      );
    });
  },
};
