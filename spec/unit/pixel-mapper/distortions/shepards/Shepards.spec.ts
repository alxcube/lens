import { describe, it, expect } from "vitest";
import {
  InvalidArgument,
  InvalidArgumentsLength,
  isBestFitReversePixelMapper,
  isEwaReversePixelMapper,
  Shepards,
  SHEPARDS_DEFAULT_POWER,
} from "../../../../../src";

/**
 * Straightforward transcription of IM's per-pixel Shepards code
 * (distort.c DistortImage(), ShepardsDistortion), for comparison.
 */
function imShepards(
  args: number[],
  c0: number,
  dx: number,
  dy: number
): [number, number] {
  let denominator = 0;
  let sx = 0;
  let sy = 0;
  for (let k = 0; k < args.length; k += 4) {
    let weight =
      (dx - args[k + 2]) * (dx - args[k + 2]) +
      (dy - args[k + 3]) * (dy - args[k + 3]);
    weight = Math.pow(weight, c0);
    weight = weight < 1.0 ? 1.0 : 1.0 / weight;
    sx += (args[k] - args[k + 2]) * weight;
    sy += (args[k + 1] - args[k + 3]) * weight;
    denominator += weight;
  }
  return [sx / denominator + dx, sy / denominator + dy];
}

const fourPoints = [
  10, 10, 15, 12, 60, 10, 55, 8, 60, 40, 62, 45, 10, 40, 5, 35,
];

const points = [
  [0.5, 0.5],
  [15, 12],
  [15.4, 12.3],
  [35.5, 23.5],
  [69.5, 45.5],
  [-20.5, 100.5],
];

describe("Shepards class", () => {
  it("should be EWA mapper with constant identity derivatives and no best fit", () => {
    const shepards = new Shepards(fourPoints);
    expect(isEwaReversePixelMapper(shepards)).toBe(true);
    expect(shepards.isConstantPartialDerivatives).toBe(true);
    expect(shepards.getPartialDerivatives()).toEqual([1, 0, 0, 1]);
    expect(isBestFitReversePixelMapper(shepards)).toBe(false);
  });

  it("should default to power 2 and copy the control points", () => {
    const controlPoints = [...fourPoints];
    const shepards = new Shepards(controlPoints);
    controlPoints[0] = 1000;
    expect(SHEPARDS_DEFAULT_POWER).toBe(2);
    expect(shepards.power).toBe(2);
    expect(shepards.controlPoints).toEqual(fourPoints);
  });

  describe("reverseMap() method", () => {
    it.each([2, 1, 3, 0.5, 8])(
      "should match IM's per-pixel code with power %d",
      (power) => {
        const shepards = new Shepards(fourPoints, power);
        for (const [x, y] of points) {
          // Exactly the same floating point operations as IM.
          expect(shepards.reverseMap(x, y)).toEqual(
            imShepards(fourPoints, power / 2, x, y)
          );
        }
      }
    );

    it("should translate the image by the displacement of a single control point", () => {
      const shepards = new Shepards([10, 20, 13, 16]);
      for (const [x, y] of points) {
        const [u, v] = shepards.reverseMap(x, y);
        expect(u).toBeCloseTo(x - 3, 12);
        expect(v).toBeCloseTo(y + 4, 12);
      }
    });

    it("should map a control point close to its source point, without a singularity", () => {
      const shepards = new Shepards(fourPoints);
      // The weight of the control point under the pixel is capped at 1, so
      // the others still pull a little.
      const [u, v] = shepards.reverseMap(15, 12);
      expect(Number.isFinite(u) && Number.isFinite(v)).toBe(true);
      expect(u).toBeCloseTo(10, 0);
      expect(v).toBeCloseTo(10, 0);
    });

    it("should map a control point exactly to its source point when the others are far away", () => {
      const shepards = new Shepards([
        10,
        10,
        15,
        12,
        1e7,
        1e7,
        1e7 + 5,
        1e7 + 5,
      ]);
      const [u, v] = shepards.reverseMap(15, 12);
      expect(u).toBeCloseTo(10, 9);
      expect(v).toBeCloseTo(10, 9);
    });

    it("should give closer control points more weight with a higher power", () => {
      const low = new Shepards(fourPoints, 1).reverseMap(20, 15);
      const high = new Shepards(fourPoints, 8).reverseMap(20, 15);
      // (15, 12) is the closest control point, displacement (-5, -2).
      expect(Math.abs(high[0] - (20 - 5))).toBeLessThan(
        Math.abs(low[0] - (20 - 5))
      );
    });
  });

  it("should always be valid", () => {
    expect(new Shepards(fourPoints).getValidity()).toBe(1);
  });

  describe("constructor", () => {
    it.each([[[]], [[1, 2, 3]], [[1, 2, 3, 4, 5]], [[1, 2, 3, 4, 5, 6, 7]]])(
      "should throw InvalidArgumentsLength for %j",
      (args) => {
        expect(() => new Shepards(args)).toThrow(
          new InvalidArgumentsLength(
            "Shepards : 'requires CP's (4 numbers each)'"
          )
        );
      }
    );

    it.each([0, -1, 1e-12, NaN])(
      "should throw InvalidArgument for power %d",
      (power) => {
        expect(() => new Shepards(fourPoints, power)).toThrow(
          new InvalidArgument(
            "Shepards : Invalid power (-define shepards:power)"
          )
        );
      }
    );

    it("should accept small positive powers", () => {
      expect(() => new Shepards(fourPoints, 1e-6)).not.toThrow();
    });
  });
});
