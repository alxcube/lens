import { beforeEach, describe, it, expect } from "vitest";
import {
  Barrel,
  BarrelFactory,
  BarrelInverseFactory,
  type BarrelDistortionArgs,
  InvalidArgumentsLength,
  Viewport,
} from "../../../../../src";

const expectCoeffs = (actual: readonly number[], expected: number[]) => {
  expect(actual.length).toBe(expected.length);
  actual.forEach((value, i) => expect(value).toBeCloseTo(expected[i], 6));
};

describe("BarrelFactory class", () => {
  let factory: BarrelFactory;
  let viewport: Viewport;

  beforeEach(() => {
    factory = new BarrelFactory();
    // 70x46 image (like the rose): the radius is normalised by 46 / 2.
    viewport = new Viewport(0, 0, 69, 45);
  });

  describe("create() method", () => {
    it("should create Barrel instance", () => {
      const barrel = factory.create([0.2, 0, 0], viewport);
      expect(barrel).toBeInstanceOf(Barrel);
      expect(barrel.inverse).toBe(false);
    });

    // Expected values: FX equivalent printed by
    // `magick rose: -verbose -distort Barrel '<args>' null:` (IM 7.1.2-38).
    it("should de-normalise 8 arguments as ImageMagick does", () => {
      const s = 2 / 46;
      expectCoeffs(
        factory.create([0.1, -0.05, 0, 0.95, -0.15, 0.1, 0.05, 1], viewport)
          .coeffs,
        [
          0.1 * s ** 3,
          -0.05 * s ** 2,
          0,
          0.95,
          -0.15 * s ** 3,
          0.1 * s ** 2,
          0.05 * s,
          1,
          35,
          23,
        ]
      );
      const c = factory.create(
        [0.1, -0.05, 0, 0.95, -0.15, 0.1, 0.05, 1],
        viewport
      ).coeffs;
      // IM: 0.000008, -0.000095, 0, 0.95, -0.000012, 0.000189, 0.002174, 1
      expect(c[0]).toBeCloseTo(0.000008, 6);
      expect(c[1]).toBeCloseTo(-0.000095, 6);
      expect(c[4]).toBeCloseTo(-0.000012, 6);
      expect(c[5]).toBeCloseTo(0.000189, 6);
      expect(c[6]).toBeCloseTo(0.002174, 6);
    });

    it("should treat argument forms as in ImageMagick", () => {
      const s = 2 / 46;
      const forms: [BarrelDistortionArgs, number[]][] = [
        // A, B, C: D = 1 - A - B - C, same Y coefficients, image centre
        [
          [0.2, 0.1, -0.1],
          [0.2 * s ** 3, 0.1 * s ** 2, -0.1 * s, 0.8],
        ],
        // A, B, C, D
        [
          [0.2, 0.1, -0.1, 1.5],
          [0.2 * s ** 3, 0.1 * s ** 2, -0.1 * s, 1.5],
        ],
        // A, B, C, X, Y
        [
          [0.2, 0.1, -0.1, 10, 20],
          [0.2 * s ** 3, 0.1 * s ** 2, -0.1 * s, 0.8],
        ],
        // A, B, C, D, X, Y
        [
          [0.2, 0.1, -0.1, 1.5, 10, 20],
          [0.2 * s ** 3, 0.1 * s ** 2, -0.1 * s, 1.5],
        ],
      ];
      for (const [args, x] of forms) {
        const c = factory.create(args, viewport).coeffs;
        const centre = args.length >= 5 ? [10, 20] : [35, 23];
        expectCoeffs(c, [...x, ...x, ...centre]);
      }
    });

    it("should take the 10 argument form centre", () => {
      const c = factory.create(
        [0, 0, 0, 1, 0, 0, 0, 0.5, 12.5, 7.25],
        viewport
      ).coeffs;
      expect(c.slice(7)).toEqual([0.5, 12.5, 7.25]);
    });

    it("should take image viewport offset into account for default centre", () => {
      const c = factory.create([0.2, 0, 0], new Viewport(10, 5, 79, 50)).coeffs;
      expect(c[8]).toBe(45);
      expect(c[9]).toBe(28);
      // The offset doesn't change the normalisation radius.
      expect(c[0]).toBeCloseTo(0.2 * (2 / 46) ** 3, 12);
    });

    it("should throw InvalidArgumentsLength on invalid arguments count", () => {
      for (const n of [0, 1, 2, 7, 9, 11]) {
        const args = new Array(n).fill(0.1) as BarrelDistortionArgs;
        expect(() => factory.create(args, viewport)).toThrow(
          InvalidArgumentsLength
        );
      }
      expect(() =>
        factory.create([1, 2] as unknown as BarrelDistortionArgs, viewport)
      ).toThrow("Barrel : number of arguments");
    });
  });
});

describe("BarrelInverseFactory class", () => {
  let factory: BarrelInverseFactory;
  let viewport: Viewport;

  beforeEach(() => {
    factory = new BarrelInverseFactory();
    viewport = new Viewport(0, 0, 69, 45);
  });

  describe("create() method", () => {
    it("should create Barrel instance in inverse mode", () => {
      const barrel = factory.create([0.2, 0, 0], viewport);
      expect(barrel).toBeInstanceOf(Barrel);
      expect(barrel.inverse).toBe(true);
    });

    it("should compute the same coefficients as BarrelFactory", () => {
      // magick rose: -verbose -distort BarrelInverse '0.2 0 0' null:
      // ii=ii/(0.000016*rr*rr*rr +0*rr*rr +0*rr +0.8)
      const c = factory.create([0.2, 0, 0], viewport).coeffs;
      expect(c[0]).toBeCloseTo(0.000016, 6);
      expect(c[3]).toBeCloseTo(0.8, 12);
      expect(c).toEqual(
        new BarrelFactory().create([0.2, 0, 0], viewport).coeffs
      );
    });

    it("should throw InvalidArgumentsLength on invalid arguments count", () => {
      expect(() =>
        factory.create(
          [1, 2, 3, 4, 5, 6, 7] as unknown as BarrelDistortionArgs,
          viewport
        )
      ).toThrow("BarrelInverse : number of arguments");
    });
  });
});
