import type { TypesMap } from "./TypesMap";

export interface ServiceContainer<M extends TypesMap = TypesMap> {
  register<K extends keyof M>(
    key: K,
    service: M[K] | ((locator: ServiceContainer<M>) => M[K])
  ): void;
  unregister<K extends keyof M>(key: K): void;
  resolve<K extends keyof M>(key: K): M[K];
  backup(): void;
  restore(): void;
  createChild(): ServiceContainer<M>;
}
