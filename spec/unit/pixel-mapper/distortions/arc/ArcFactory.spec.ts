import { beforeEach, describe, expect, it } from "vitest";
import {
  Arc,
  type ArcDistortionArgs,
  ArcFactory,
  InvalidArgument,
  Viewport,
} from "../../../../../src";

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

    it("should set the outer radius and scale the radial size when given 3 arguments, as IM", () => {
      const vp = Viewport.fromLiteral({ width: 100, height: 100 });
      const arc = factory.create([90, 0, 200], vp);
      // Without radii: c2 = width / angle + (height - 1) / 2, c3 = height - 1.
      const defaultC2 = 100 / (Math.PI / 2) + 99 / 2;
      expect(arc.c2).toBe(200);
      expect(arc.c3).toBeCloseTo((99 * 200) / defaultC2, 10);
    });

    it("should set outer and inner radius when given 4 arguments", () => {
      const vp = Viewport.fromLiteral({ width: 100, height: 100 });
      const arc = factory.create([90, 0, 200, 50], vp);
      expect(arc.c2).toBe(200);
      expect(arc.c3).toBe(150);
    });

    it("should throw InvalidArgument when inner and outer radius are equal", () => {
      const vp = Viewport.fromLiteral({ width: 100, height: 100 });
      expect(() => factory.create([90, 0, 100, 100], vp)).toThrow(
        InvalidArgument
      );
    });

    it("should throw InvalidArgument when angle or outer radius is below MagickEpsilon (1e-12)", () => {
      const vp = Viewport.fromLiteral({ width: 100, height: 100 });
      expect(() => factory.create([1e-13], vp)).toThrow(InvalidArgument);
      expect(() => factory.create([90, 0, 1e-13], vp)).toThrow(InvalidArgument);
    });
  });
});
