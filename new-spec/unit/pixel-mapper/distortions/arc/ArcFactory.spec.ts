import { beforeEach, describe, expect, it } from "vitest";
import {
  Arc,
  type ArcDistortionArgs,
  ArcFactory,
  Viewport,
} from "../../../../../new-src";

describe("ArcFactory class", () => {
  let factory: ArcFactory;
  beforeEach(() => {
    factory = new ArcFactory();
  });

  describe("create() method", () => {
    it("should accept array of 1-4 arguments and viewport, and return instance of Arc", () => {
      const vp = Viewport.fromLiteral({ width: 100, height: 100 });
      const args = [90, 180, 200, 10];
      do {
        expect(factory.create(args as ArcDistortionArgs, vp)).toBeInstanceOf(
          Arc
        );
        args.pop();
      } while (args.length);
    });
  });
});
