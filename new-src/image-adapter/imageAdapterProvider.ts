import type { ServiceProvider } from "../service-container/ServiceProvider";
import type { ServiceContainer } from "../service-container/ServiceContainer";
import type { ImageAdapterFactoriesPool } from "./ImageAdapterFactoriesPool";
import { BasePool } from "../pool/BasePool";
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
