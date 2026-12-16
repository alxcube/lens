import { describe, it, expect } from "vitest";
import {
  isBestFitReversePixelMapper,
  isEwaReversePixelMapper,
  M_2PI,
  Polar,
  Viewport,
} from "../../../../../src";

// 70x46 source, Rmax 60, Rmin 20, centre (30, 10), angles -90..90 degrees.
const viewport = new Viewport(0, 0, 69, 45);
const coeffs = [60, 20, 30, 10, -Math.PI / 2, Math.PI / 2] as const;

describe("Polar class", () => {
  it("should be EWA and best-fit mapper", () => {
    const polar = new Polar(viewport, coeffs);
    expect(isEwaReversePixelMapper(polar)).toBe(true);
    expect(polar.isConstantPartialDerivatives).toBe(false);
    expect(isBestFitReversePixelMapper(polar)).toBe(true);
  });

  it("should compute the conversion ratios", () => {
    const polar = new Polar(viewport, coeffs);
    expect(polar.c6).toBeCloseTo(70 / Math.PI, 12);
    expect(polar.c7).toBeCloseTo(46 / 40, 12);
  });

  describe("reverseMap() method", () => {
    it("should map angle to column and radius to row", () => {
      const polar = new Polar(viewport, coeffs);
      // straight down from the centre at radius 40: centre column, middle row
      let [u, v] = polar.reverseMap(30, 50);
      expect(u).toBeCloseTo(35, 10);
      expect(v).toBeCloseTo(23, 10);
      // right of the centre (angle 90): right edge of the source
      [u, v] = polar.reverseMap(90, 10);
      expect(u).toBeCloseTo(70, 10);
      expect(v).toBeCloseTo(46, 10);
      // up (angle 180): wraps to the opposite side, outside the source
      [u, v] = polar.reverseMap(30, -10.000001);
      expect(Math.abs(u - 35)).toBeCloseTo(70, 4);
      expect(v).toBeCloseTo(0, 4);
    });

    it("should match the IM FX equivalent at arbitrary points", () => {
      const polar = new Polar(viewport, coeffs);
      for (const [x, y] of [
        [12.5, 40.5],
        [70.5, 3.5],
        [-5.5, -20.5],
      ]) {
        const ii = x - 30;
        const jj = y - 10;
        let xx = Math.atan2(ii, jj) / M_2PI;
        xx -= Math.round(xx);
        xx = xx * M_2PI * (70 / Math.PI) + 35;
        const yy = (Math.hypot(ii, jj) - 20) * (46 / 40);
        const [u, v] = polar.reverseMap(x, y);
        expect(u).toBeCloseTo(xx, 10);
        expect(v).toBeCloseTo(yy, 10);
      }
    });

    it("should add the source offset", () => {
      const polar = new Polar(new Viewport(10, 5, 79, 50), coeffs);
      const [u, v] = polar.reverseMap(30, 50);
      expect(u).toBeCloseTo(45, 10);
      expect(v).toBeCloseTo(28, 10);
    });
  });

  it("should always be valid", () => {
    expect(new Polar(viewport, coeffs).getValidity()).toBe(1);
  });

  describe("getPartialDerivatives() method", () => {
    it("should return IM's orthogonal scaling vectors", () => {
      const polar = new Polar(viewport, coeffs);
      const [dux, duy, dvx, dvy] = polar.getPartialDerivatives(30, 50);
      expect(dux).toBeCloseTo(polar.c6 / (M_2PI * 40), 12);
      expect(duy).toBe(0);
      expect(dvx).toBe(0);
      expect(dvy).toBeCloseTo(polar.c7, 12);
    });

    it("should use twice the output width at the centre", () => {
      const polar = new Polar(viewport, coeffs);
      expect(polar.getPartialDerivatives(30, 10)).toEqual([
        140,
        0,
        0,
        polar.c7,
      ]);
      polar.getBestFitViewport(viewport); // 122 px wide
      expect(polar.getPartialDerivatives(30, 10)[0]).toBe(244);
    });
  });

  describe("getBestFitViewport() method", () => {
    it("should return the square around the outer circle", () => {
      const vp = new Polar(viewport, coeffs).getBestFitViewport(viewport);
      // IM: +distort Polar '60 20 30 10 -90 90' on rose -> 122x122-31-51
      expect(vp.x1).toBe(-31);
      expect(vp.y1).toBe(-51);
      expect(vp.getWidth()).toBe(122);
      expect(vp.getHeight()).toBe(122);
    });

    it("should move the centre to the origin when asked (fewer than 2 arguments)", () => {
      const polar = new Polar(
        viewport,
        [23, 0, 35, 23, -Math.PI, Math.PI],
        true
      );
      const vp = polar.getBestFitViewport(viewport);
      // IM: +distort Polar 0 on rose -> 48x48-24-24
      expect([vp.x1, vp.y1, vp.getWidth(), vp.getHeight()]).toEqual([
        -24, -24, 48, 48,
      ]);
      expect(polar.c2).toBe(0);
      expect(polar.c3).toBe(0);
      const [u, v] = polar.reverseMap(0, 11.5);
      expect(u).toBeCloseTo(35, 10);
      expect(v).toBeCloseTo(23, 10);
    });

    it("should keep the centre otherwise", () => {
      const polar = new Polar(viewport, coeffs);
      polar.getBestFitViewport(viewport);
      expect(polar.c2).toBe(30);
      expect(polar.c3).toBe(10);
    });
  });
});
