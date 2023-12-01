import { beforeEach, describe, it, expect } from "vitest";
import {
  Perspective,
  PerspectiveProjectionFactory,
} from "../../../../../new-src";

describe("PerspectiveProjectionFactory class", () => {
  let factory: PerspectiveProjectionFactory;
  beforeEach(() => {
    factory = new PerspectiveProjectionFactory();
  });

  describe("create() method", () => {
    it("Should create Perspective instance using forward perspective matrix", () => {
      expect(factory.create([1, 0, 0, 0, 0, 1, 0, 0])).toBeInstanceOf(
        Perspective
      );
    });
  });
});
