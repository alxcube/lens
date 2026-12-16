import { beforeEach, describe, it, expect } from "vitest";
import {
  DePolar,
  DePolarFactory,
  InvalidArgument,
  InvalidArgumentsLength,
  Polar,
  PolarFactory,
  type PolarDistortionArgs,
  Viewport,
} from "../../../../../src";

const expectCoeffs = (
  mapper: Polar | DePolar,
  expected: [number, number, number, number, number, number, number, number]
) => {
  const actual = [
    mapper.c0,
    mapper.c1,
    mapper.c2,
    mapper.c3,
    mapper.c4,
    mapper.c5,
    mapper.c6,
    mapper.c7,
  ];
  actual.forEach((value, i) => expect(value).toBeCloseTo(expected[i], 6));
};

// Expected values: internal coefficients printed by
// `magick rose: -verbose -distort <Name> '<args>' null:` (IM 7.1.2-38).
describe("PolarFactory class", () => {
  let factory: PolarFactory;
  let viewport: Viewport;

  beforeEach(() => {
    factory = new PolarFactory();
    viewport = new Viewport(0, 0, 69, 45); // 70x46, like the rose
  });

  describe("create() method", () => {
    it("should create Polar instance", () => {
      expect(factory.create([0], viewport)).toBeInstanceOf(Polar);
    });

    it("should fit the closest edge with Rmax 0 or no arguments", () => {
      const expected: Parameters<typeof expectCoeffs>[1] = [
        23, 0, 35, 23, -3.141593, 3.141593, 11.140846, 2,
      ];
      expectCoeffs(factory.create([0], viewport), expected);
      expectCoeffs(factory.create([], viewport), expected);
    });

    it("should use the furthest corner with Rmax -1", () => {
      expectCoeffs(
        factory.create([-1], viewport),
        [41.880783, 0, 35, 23, -3.141593, 3.141593, 11.140846, 1.098356]
      );
    });

    it("should take radii, centre and angle range", () => {
      expectCoeffs(
        factory.create([60, 20, 30, 10, -90, 90], viewport),
        [60, 20, 30, 10, -1.570796, 1.570796, 22.281692, 1.15]
      );
    });

    it("should make a full circle from the start angle alone", () => {
      expectCoeffs(
        factory.create([50, 0, 10, 10, 30], viewport),
        [50, 0, 10, 10, 0.523599, 6.806784, 11.140846, 0.92]
      );
      // Equal angles are a full circle too.
      expect(factory.create([50, 0, 10, 10, 30, 30], viewport).c5).toBeCloseTo(
        6.806784,
        6
      );
    });

    it("should include the source offset in the default centre", () => {
      // magick rose: -repage +10+5 -verbose -distort Polar 0 null:
      expectCoeffs(
        factory.create([0], new Viewport(10, 5, 79, 50)),
        [23, 0, 45, 28, -3.141593, 3.141593, 11.140846, 2]
      );
    });

    it("should throw InvalidArgumentsLength for 3 or more than 6 arguments", () => {
      expect(() =>
        factory.create([1, 2, 3] as unknown as PolarDistortionArgs, viewport)
      ).toThrow(InvalidArgumentsLength);
      expect(() =>
        factory.create(
          [1, 0, 0, 0, 0, 0, 0] as unknown as PolarDistortionArgs,
          viewport
        )
      ).toThrow("Polar : number of arguments");
    });

    it("should throw InvalidArgument for invalid radii", () => {
      // negative Rmax other than -1
      expect(() => factory.create([-2], viewport)).toThrow(InvalidArgument);
      // negative Rmin
      expect(() => factory.create([10, -1], viewport)).toThrow(
        "Polar : Invalid Radius"
      );
      // Rmax <= Rmin
      expect(() => factory.create([10, 10], viewport)).toThrow(InvalidArgument);
      // closest edge distance 0: centre on the image edge
      expect(() => factory.create([0, 0, 0, 23], viewport)).toThrow(
        InvalidArgument
      );
    });
  });
});

describe("DePolarFactory class", () => {
  let factory: DePolarFactory;
  let viewport: Viewport;

  beforeEach(() => {
    factory = new DePolarFactory();
    viewport = new Viewport(0, 0, 69, 45);
  });

  describe("create() method", () => {
    it("should create DePolar instance", () => {
      expect(factory.create([0], viewport)).toBeInstanceOf(DePolar);
    });

    it("should compute coefficients as ImageMagick does", () => {
      expectCoeffs(
        factory.create([0], viewport),
        [23, 0, 35, 23, -3.141593, 3.141593, 0.08976, 0.5]
      );
      expectCoeffs(
        factory.create([40, 10, 30, 20, 45, 270], viewport),
        [40, 10, 30, 20, 0.785398, 4.712389, 0.0561, 0.652174]
      );
    });

    it("should accept and ignore 7 or 8 arguments", () => {
      const args = [40, 10, 30, 20, 45, 270, 100, 50];
      expectCoeffs(
        factory.create(args as unknown as PolarDistortionArgs, viewport),
        [40, 10, 30, 20, 0.785398, 4.712389, 0.0561, 0.652174]
      );
    });

    it("should throw InvalidArgumentsLength for 3 or more than 8 arguments", () => {
      expect(() =>
        factory.create([1, 2, 3] as unknown as PolarDistortionArgs, viewport)
      ).toThrow("DePolar : number of arguments");
      expect(() =>
        factory.create(
          new Array(9).fill(1) as unknown as PolarDistortionArgs,
          viewport
        )
      ).toThrow(InvalidArgumentsLength);
    });

    it("should throw InvalidArgument for invalid radii", () => {
      expect(() => factory.create([5, 10], viewport)).toThrow(
        "DePolar : Invalid Radius"
      );
    });
  });
});
