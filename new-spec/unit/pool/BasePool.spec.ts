import { beforeEach, describe, expect, it } from "vitest";
import { BasePool } from "../../../new-src";

describe("BasePool class", () => {
  let pool: BasePool;
  beforeEach(() => {
    pool = new BasePool();
    pool.add("item1", 1);
    pool.add("item2", 2);
    pool.add("item3", 3);
  });

  it("should store items, check existence, return and remove", () => {
    const item = {};
    expect(pool.has("item")).toBe(false);
    pool.add("item", item);
    expect(pool.has("item")).toBe(true);
    expect(pool.get("item")).toBe(item);
    pool.remove("item");
    expect(pool.has("item")).toBe(false);
  });

  it("should throw RangeError when requesting item by key that doesn't exist", () => {
    expect(() => pool.get("item")).toThrow(RangeError);
  });

  it("should throw TypeError when trying to add item by key that is already taken when 'replace' argument isn't true", () => {
    expect(() => pool.add("item1", 2)).toThrow(TypeError);
  });

  it("should replace item at given key by new one, if 'replace' argument is set to true", () => {
    pool.add("item2", 200, true);
    expect(pool.get("item2")).toBe(200);
  });

  it("should return keys", () => {
    expect(pool.keys()).toEqual(["item1", "item2", "item3"]);
  });

  it("should return all stored items", () => {
    expect(pool.items()).toEqual([1, 2, 3]);
  });
});
