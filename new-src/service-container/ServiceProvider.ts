import type { ServiceContainer } from "./ServiceContainer";

export interface ServiceProvider {
  register(container: ServiceContainer): void;
}
