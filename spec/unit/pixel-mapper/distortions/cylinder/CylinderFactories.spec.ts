import { describe, it, expect } from "vitest";
import {
  Cylinder2Plane,
  Cylinder2PlaneFactory,
  type CylinderDistortionArgs,
  InvalidArgument,
  InvalidArgumentsLength,
  Plane2Cylinder,
  Plane2CylinderFactory,
  Viewport,
} from "../../../../../src";

const viewport = new Viewport(0, 0, 69, 45);

describe.each([
  ["Cylinder2Plane", new Cylinder2PlaneFactory(), Cylinder2Plane, 66.845076],
  ["Plane2Cylinder", new Plane2CylinderFactory(), Plane2Cylinder, 60.621778],
] as const)("%sFactory class", (name, factory, mapperClass, radius) => {
  describe("create() method", () => {
    it(`should create ${name} instance with IM's radius`, () => {
      const mapper = factory.create([60], viewport);
      expect(mapper).toBeInstanceOf(mapperClass);
      expect(mapper.c0).toBeCloseTo(Math.PI / 3, 12);
      expect(mapper.c1).toBeCloseTo(radius, 6);
    });

    it("should ignore extra arguments, as IM does", () => {
      const mapper = factory.create(
        [60, 10, 10, 5, 5] as unknown as CylinderDistortionArgs,
        viewport
      );
      expect([mapper.c1, mapper.c2, mapper.c3]).toEqual([
        factory.create([60], viewport).c1,
        35,
        23,
      ]);
    });

    it("should throw InvalidArgumentsLength without arguments", () => {
      expect(() =>
        factory.create([] as unknown as CylinderDistortionArgs, viewport)
      ).toThrow(
        new InvalidArgumentsLength(`${name} : 'Needs at least 1 argument'`)
      );
    });

    it("should accept angles in (0, 160] degrees", () => {
      expect(() => factory.create([160], viewport)).not.toThrow();
      expect(() => factory.create([0.001], viewport)).not.toThrow();
      for (const angle of [0, -10, 160.5, 200]) {
        expect(() => factory.create([angle], viewport)).toThrow(
          new InvalidArgument(`${name} : Invalid FOV Angle`)
        );
      }
    });
  });
});
