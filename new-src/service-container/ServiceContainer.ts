import type { TypesMap } from "./TypesMap";

export interface ServiceContainer {
  register<K extends keyof TypesMap>(
    key: K,
    service: TypesMap[K] | ((locator: ServiceContainer) => TypesMap[K])
  ): void;
  unregister<K extends keyof TypesMap>(key: K): void;
  resolve<K extends keyof TypesMap>(key: K): TypesMap[K];
  backup(): void;
  restore(): void;
}
