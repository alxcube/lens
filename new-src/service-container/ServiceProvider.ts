import type { ServiceContainer } from "./ServiceContainer";

/**
 * Service provider interface.
 */
export interface ServiceProvider {
  /**
   * Registers services in container.
   *
   * @param container
   */
  register(container: ServiceContainer): void;
}
