import type { ServiceContainer } from "./ServiceContainer";
import type { TypesMap } from "./TypesMap";

export class BaseServiceContainer<M extends TypesMap = TypesMap>
  implements ServiceContainer<M>
{
  protected parent: BaseServiceContainer<M> | null = null;
  protected services: Map<keyof M, unknown>;
  private backups: Map<keyof M, unknown>[];
  constructor() {
    this.services = new Map();
    this.backups = [];
  }
  register<K extends keyof M>(
    key: K,
    service: M[K] | ((locator: ServiceContainer<M>) => M[K])
  ) {
    this.services.set(key, service);
  }

  unregister<K extends keyof M>(key: K) {
    this.services.delete(key);
  }

  resolve<K extends keyof M>(key: K): M[K] {
    const service = this.services.get(key);
    if (service === undefined) {
      if (this.parent) {
        return this.parent.resolve(key);
      }
      throw new RangeError(`Service "${service}" was not found in container.`);
    }
    if (typeof service === "function") {
      return service(this);
    }
    return service as M[K];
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

  createChild(): BaseServiceContainer<M> {
    const child = new BaseServiceContainer<M>();
    child.parent = this;
    return child;
  }
}
