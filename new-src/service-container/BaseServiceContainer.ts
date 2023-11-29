import type { ServiceContainer } from "./ServiceContainer";
import type { TypesMap } from "./TypesMap";

export class BaseServiceContainer implements ServiceContainer {
  private services: Map<keyof TypesMap, unknown>;
  private backups: Map<keyof TypesMap, unknown>[];
  constructor() {
    this.services = new Map();
    this.backups = [];
  }
  register<K extends keyof TypesMap>(
    key: K,
    service: TypesMap[K] | ((locator: ServiceContainer) => TypesMap[K])
  ) {
    this.services.set(key, service);
  }

  unregister<K extends keyof TypesMap>(key: K) {
    this.services.delete(key);
  }

  resolve<K extends keyof TypesMap>(key: K): TypesMap[K] {
    const service = this.services.get(key);
    if (service === undefined) {
      throw new RangeError(`Service "${service}" was not found in container.`);
    }
    if (typeof service === "function") {
      return service(this);
    }
    return service as TypesMap[K];
  }

  backup() {
    const backup = new Map(this.services);
    this.backups.push(backup);
  }

  restore() {
    const backup = this.backups.pop();
    if (backup) {
      this.services.clear();
      this.services = backup;
    }
  }
}
