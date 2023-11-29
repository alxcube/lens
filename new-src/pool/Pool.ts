export interface PoolKeyMap<T> {
  [key: string]: T;
}
export interface Pool<T, M extends PoolKeyMap<T> = PoolKeyMap<T>> {
  has(key: keyof M | string): boolean;
  get<K extends keyof M | string>(key: K): K extends keyof M ? M[K] : T;
  add<K extends keyof M | string>(
    key: K,
    item: K extends keyof M ? M[K] : T,
    replace?: boolean
  ): void;
  remove(key: keyof M | string): void;
  keys(): (keyof M | string)[];
  items(): T[];
}
