import { beforeEach, describe, expect, it } from "vitest";
import { BaseServiceContainer, type TypesMap } from "../../../new-src";

interface TestTypesMap extends TypesMap {
  MockDependency1: { dependency: string };
  MockDependency2: string;
  MockService: { dependency?: { dependency: string } };
}

describe("BaseServiceContainer class", () => {
  let container: BaseServiceContainer<TestTypesMap>;
  beforeEach(() => {
    container = new BaseServiceContainer();
  });

  it("should register, resolve and remove services", () => {
    const mockService = {};
    container.register("MockService", mockService);
    expect(container.resolve("MockService")).toBe(mockService);
    container.unregister("MockService");
    expect(() => container.resolve("MockService")).toThrow();
  });

  it("should resolve values from factories", () => {
    const mockService = {};
    container.register("MockService", () => mockService);
    expect(container.resolve("MockService")).toBe(mockService);
  });

  it("should be able to resolve services with dependencies", () => {
    const service: { dependency?: { dependency: string } } = {};

    container.register("MockService", (c) => {
      service.dependency = c.resolve("MockDependency1");
      return service;
    });

    container.register("MockDependency1", (c) => ({
      dependency: c.resolve("MockDependency2"),
    }));

    container.register("MockDependency2", "TEST");

    const resolvedService = container.resolve("MockService");
    expect(resolvedService).toBe(service);
    expect(resolvedService.dependency?.dependency).toBe("TEST");
  });

  it("should backup and restore stacked snapshots", () => {
    const service1 = {};
    const service2 = {};
    const service3 = {};

    container.register("MockService", service1);
    expect(container.resolve("MockService")).toBe(service1);

    container.backup();
    expect(container.resolve("MockService")).toBe(service1);

    container.register("MockService", service2);
    expect(container.resolve("MockService")).toBe(service2);

    container.backup();
    container.register("MockService", service3);
    expect(container.resolve("MockService")).toBe(service3);

    container.restore();
    expect(container.resolve("MockService")).toBe(service2);

    container.restore();
    expect(container.resolve("MockService")).toBe(service1);
  });

  it("should resolve service from parent container if it is not found in current container", () => {
    const child = container.createChild();
    container.register("MockDependency2", "test-dependency");
    child.register("MockDependency1", (c) => ({
      dependency: c.resolve("MockDependency2"),
    }));
    child.register("MockService", (c) => ({
      dependency: c.resolve("MockDependency1"),
    }));

    const service = child.resolve("MockService");
    expect(service.dependency?.dependency).toBe("test-dependency");
  });
});
