import { describe, expect, it } from "vitest";
import { createDeferred } from "../../../new-src";

describe("createDeferred() function", () => {
  it("should return object with `resolve()` and `reject()` methods and `promise` prop", () => {
    const deferred = createDeferred();
    expect(typeof deferred.resolve).toBe("function");
    expect(typeof deferred.reject).toBe("function");
    expect(deferred.promise).toBeInstanceOf(Promise);
  });

  it("should resolve it's promise with concrete value", () => {
    const testValue = {};
    const deferred = createDeferred();
    setTimeout(() => deferred.resolve(testValue), 50);
    return deferred.promise.then((result) => expect(result).toBe(testValue));
  });

  it("should reject it's promise with concrete value", () => {
    const testErr = new Error("Test");
    const deferred = createDeferred();
    setTimeout(() => deferred.reject(testErr), 50);
    return deferred.promise.then(
      () => {
        throw new Error("Promise should be rejected");
      },
      (err) => {
        expect(err).toBe(testErr);
      }
    );
  });
});
