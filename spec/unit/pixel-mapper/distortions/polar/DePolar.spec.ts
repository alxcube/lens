import { describe, it, expect } from "vitest";
import {
  DePolar,
  InvalidArgument,
  isBestFitReversePixelMapper,
  isEwaReversePixelMapper,
  isOutputViewportAwareReversePixelMapper,
  Viewport,
} from "../../../../../src";

// 70x46 source, Rmax 40, Rmin 10, centre (30, 20), angles 45..270 degrees.
const viewport = new Viewport(0, 0, 69, 45);
const deg = Math.PI / 180;
const coeffs = [40, 10, 30, 20, 45 * deg, 270 * deg] as const;

describe("DePolar class", () => {
  it("should be EWA (constant identity derivatives) and best-fit mapper", () => {
    const dePolar = new DePolar(viewport, coeffs);
    expect(isEwaReversePixelMapper(dePolar)).toBe(true);
    expect(dePolar.isConstantPartialDerivatives).toBe(true);
    expect(dePolar.getPartialDerivatives()).toEqual([1, 0, 0, 1]);
    expect(isBestFitReversePixelMapper(dePolar)).toBe(true);
  });

  it("should compute the conversion ratios from the source size", () => {
    const dePolar = new DePolar(viewport, coeffs);
    expect(dePolar.c6).toBeCloseTo((225 * deg) / 70, 12);
    expect(dePolar.c7).toBeCloseTo(30 / 46, 12);
  });

  describe("reverseMap() method", () => {
    it("should match the IM FX equivalent", () => {
      const dePolar = new DePolar(viewport, coeffs);
      for (const [x, y] of [
        [0.5, 0.5],
        [35.5, 23.5],
        [69.5, 45.5],
        [100.5, -3.5],
      ]) {
        const aa = x * dePolar.c6 + 45 * deg;
        const rr = y * dePolar.c7 + 10;
        const [u, v] = dePolar.reverseMap(x, y);
        expect(u).toBeCloseTo(rr * Math.sin(aa) + 30, 10);
        expect(v).toBeCloseTo(rr * Math.cos(aa) + 20, 10);
      }
    });

    it("should map the left edge to the start angle at Rmin", () => {
      const dePolar = new DePolar(viewport, coeffs);
      const [u, v] = dePolar.reverseMap(0, 0);
      expect(u).toBeCloseTo(30 + 10 * Math.SQRT1_2, 10);
      expect(v).toBeCloseTo(20 + 10 * Math.SQRT1_2, 10);
    });
  });

  describe("setOutputViewport() method", () => {
    it("should map relative to the output origin, ignoring its offset (as IM)", () => {
      const dePolar = new DePolar(viewport, coeffs);
      expect(isOutputViewportAwareReversePixelMapper(dePolar)).toBe(true);
      const expected = dePolar.reverseMap(3.5, 7.5);
      dePolar.setOutputViewport(new Viewport(10, 5, 79, 50));
      const actual = dePolar.reverseMap(13.5, 12.5);
      expect(actual[0]).toBeCloseTo(expected[0], 12);
      expect(actual[1]).toBeCloseTo(expected[1], 12);
    });
  });

  it("should always be valid", () => {
    expect(new DePolar(viewport, coeffs).getValidity()).toBe(1);
  });

  describe("getBestFitViewport() method", () => {
    it("should return IM's exact geometry and rescale the mapping", () => {
      const dePolar = new DePolar(viewport, coeffs);
      const vp = dePolar.getBestFitViewport(viewport);
      // IM: +distort DePolar '40 10 30 20 45 270' on rose -> 59x30+0+0,
      // c6 = 0.066559, c7 = 1
      expect([vp.x1, vp.y1, vp.getWidth(), vp.getHeight()]).toEqual([
        0, 0, 59, 30,
      ]);
      expect(dePolar.c6).toBeCloseTo(0.066559, 6);
      expect(dePolar.c7).toBe(1);
    });

    it("should be at (0, 0) for an offset source", () => {
      const vp = new DePolar(
        new Viewport(10, 5, 79, 50),
        coeffs
      ).getBestFitViewport(new Viewport(10, 5, 79, 50));
      expect([vp.x1, vp.y1]).toEqual([0, 0]);
    });

    it("should throw InvalidArgument when the width is empty", () => {
      // end angle below the start angle: IM computes width 0 and fails
      const dePolar = new DePolar(viewport, [
        23,
        0,
        35,
        23,
        90 * deg,
        -90 * deg,
      ]);
      expect(() => dePolar.getBestFitViewport(viewport)).toThrow(
        InvalidArgument
      );
    });
  });
});
