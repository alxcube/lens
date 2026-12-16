import { describe, it, expect } from "vitest";
import {
  Cylinder2Plane,
  InvalidArgument,
  isBestFitReversePixelMapper,
  isEwaReversePixelMapper,
  Plane2Cylinder,
  Viewport,
} from "../../../../../src";

// 70x46 source, like the rose.
const viewport = new Viewport(0, 0, 69, 45);
const deg = Math.PI / 180;

const numericDerivatives = (mapper: Plane2Cylinder, x: number, y: number) => {
  const h = 1e-5;
  const [ux1, vx1] = mapper.reverseMap(x + h, y);
  const [ux0, vx0] = mapper.reverseMap(x - h, y);
  const [uy1, vy1] = mapper.reverseMap(x, y + h);
  const [uy0, vy0] = mapper.reverseMap(x, y - h);
  return [
    (ux1 - ux0) / (2 * h),
    (uy1 - uy0) / (2 * h),
    (vx1 - vx0) / (2 * h),
    (vy1 - vy0) / (2 * h),
  ];
};

describe("Plane2Cylinder class", () => {
  it("should be EWA and best-fit mapper", () => {
    const mapper = new Plane2Cylinder(viewport, 60 * deg);
    expect(isEwaReversePixelMapper(mapper)).toBe(true);
    expect(mapper.isConstantPartialDerivatives).toBe(false);
    expect(isBestFitReversePixelMapper(mapper)).toBe(true);
  });

  it("should compute IM's coefficients", () => {
    // IM: magick rose: -verbose -distort Plane2Cylinder 60 null:
    const mapper = new Plane2Cylinder(viewport, 60 * deg);
    expect(mapper.c0).toBeCloseTo(60 * deg, 12);
    expect(mapper.c1).toBeCloseTo(60.621778, 6);
    expect([mapper.c2, mapper.c3, mapper.c4, mapper.c5]).toEqual([
      35, 23, 35, 23,
    ]);
  });

  describe("reverseMap() method", () => {
    it("should match the IM FX equivalent", () => {
      const mapper = new Plane2Cylinder(viewport, 60 * deg);
      const r = mapper.c1;
      for (const [x, y] of [
        [0.5, 0.5],
        [35, 23],
        [69.5, 45.5],
        [120.5, -10.5],
      ]) {
        const ii = (x - 35) / r;
        const jj = y - 23;
        const [u, v] = mapper.reverseMap(x, y);
        expect(u).toBeCloseTo(r * Math.tan(ii) + 35, 10);
        expect(v).toBeCloseTo(jj / Math.cos(ii) + 23, 10);
      }
    });

    it("should be reversed by Cylinder2Plane", () => {
      const fov = 90 * deg;
      const p2c = new Plane2Cylinder(viewport, fov);
      // Cylinder2Plane uses radius width/fov, so feed it the same radius:
      // a source as wide as the cylinder arc.
      const arcWidth = Math.round(fov * p2c.c1);
      const c2pSame = new Cylinder2Plane(
        new Viewport(35 - arcWidth / 2, 0, 35 + arcWidth / 2 - 1, 45),
        fov
      );
      const [x, y] = [50.5, 10.5];
      const [u, v] = c2pSame.reverseMap(x, y);
      const [x2, y2] = p2c.reverseMap(u, v);
      expect(x2).toBeCloseTo(x, 1);
      expect(y2).toBeCloseTo(y, 1);
    });
  });

  describe("getValidity() method", () => {
    // 120 degrees: r = 20.207259, horizon r*PI/2 = 31.741 from centre 35.
    const mapper = new Plane2Cylinder(viewport, 120 * deg);
    const horizon = mapper.c1 * (Math.PI / 2);

    it("should be IM's (r*PI/2 - |x|)/scaling + 0.5", () => {
      for (const [x, scaling] of [
        [0.5, 1],
        [35, 1],
        [69.5, 2],
        [-20, 1],
      ]) {
        expect(mapper.getValidity(x, 10, scaling)).toBeCloseTo(
          (horizon - Math.abs(x - 35)) / scaling + 0.5,
          12
        );
      }
    });

    it("should be fully valid inside, invalid behind the horizon", () => {
      expect(mapper.getValidity(35, 0, 1)).toBeGreaterThanOrEqual(1);
      expect(mapper.getValidity(35 + horizon - 0.5, 0, 1)).toBeCloseTo(1, 12);
      expect(mapper.getValidity(35 - horizon - 0.5, 0, 1)).toBeCloseTo(0, 12);
      expect(mapper.getValidity(35 + horizon + 1, 0, 1)).toBeLessThan(0);
    });

    it("should blend in a one output pixel wide band at the horizon", () => {
      expect(mapper.getValidity(35 + horizon, 0, 1)).toBeCloseTo(0.5, 12);
      expect(mapper.getValidity(35 + horizon + 0.25, 0, 1)).toBeCloseTo(
        0.25,
        12
      );
      // with supersampling the band is `scaling` pixels of the scaled image
      expect(mapper.getValidity(35 + horizon + 0.5, 0, 2)).toBeCloseTo(
        0.25,
        12
      );
    });

    it("should use the best-fit centre once the best fit was computed", () => {
      const m = new Plane2Cylinder(viewport, 120 * deg);
      m.getBestFitViewport(viewport);
      expect(m.getValidity(21.5, 0, 1)).toBeCloseTo(horizon + 0.5, 12);
    });
  });

  describe("getPartialDerivatives() method", () => {
    it("should be the identity at the centre", () => {
      const d = new Plane2Cylinder(viewport, 60 * deg).getPartialDerivatives(
        35,
        23
      );
      expect(d).toEqual([1, 0, 0, 1]);
    });

    it("should match IM's formula", () => {
      const mapper = new Plane2Cylinder(viewport, 120 * deg);
      const r = mapper.c1;
      const [x, y] = [50.5, 3.5];
      const cx = 1 / Math.cos((x - 35) / r);
      const sy = (y - 23) * cx;
      const d = mapper.getPartialDerivatives(x, y);
      const expected = [cx * cx, 0, (sy * cx) / r, cx];
      d.forEach((value, i) => expect(value).toBeCloseTo(expected[i], 12));
    });

    it("should match the numeric derivatives of reverseMap(), except IM's dv/dx", () => {
      const mapper = new Plane2Cylinder(viewport, 120 * deg);
      for (const [x, y] of [
        [20.5, 0.5],
        [50.5, 40.5],
        [35.5, 10.5],
      ]) {
        const expected = numericDerivatives(mapper, x, y);
        const d = mapper.getPartialDerivatives(x, y);
        for (const i of [0, 1, 3]) {
          expect(d[i]).toBeCloseTo(expected[i], 5);
        }
        // IM uses v*cx/r for dv/dx; the exact value is v*tan(x/r)/r.
        const t = (x - 35) / mapper.c1;
        expect(d[2] * Math.sin(t)).toBeCloseTo(expected[2], 5);
      }
    });
  });

  describe("getBestFitViewport() method", () => {
    it("should return IM's exact geometry and move the destination centre", () => {
      // IM: +distort Plane2Cylinder 60 on rose -> 64x46+0+0, centre 32,23;
      // 120 -> 43x46, centre 21.5,23
      for (const [fov, w, h] of [
        [60, 64, 46],
        [120, 43, 46],
      ]) {
        const mapper = new Plane2Cylinder(viewport, fov * deg);
        const vp = mapper.getBestFitViewport(viewport);
        expect([vp.x1, vp.y1, vp.getWidth(), vp.getHeight()]).toEqual([
          0,
          0,
          w,
          h,
        ]);
        expect([mapper.c4, mapper.c5]).toEqual([w / 2, h / 2]);
      }
    });

    it("should use the offset centre Y for the height, at (0, 0)", () => {
      // IM: rose -repage +10+5 +distort Plane2Cylinder 90 -> 55x56+0+0,
      // centre 27.5,28
      const source = new Viewport(10, 5, 79, 50);
      const mapper = new Plane2Cylinder(source, 90 * deg);
      const vp = mapper.getBestFitViewport(source);
      expect([vp.x1, vp.y1, vp.getWidth(), vp.getHeight()]).toEqual([
        0, 0, 55, 56,
      ]);
      expect([mapper.c4, mapper.c5]).toEqual([27.5, 28]);
      expect([mapper.c2, mapper.c3]).toEqual([45, 28]);
    });

    it("should truncate the height like IM", () => {
      // centre Y 23.25 -> floor(46.5) = 46
      const source = new Viewport(0, 0.25, 69, 45.25);
      const vp = new Plane2Cylinder(source, 60 * deg).getBestFitViewport(
        source
      );
      expect(vp.getHeight()).toBe(46);
    });

    it("should throw InvalidArgument when the height is empty", () => {
      // IM returns the image unchanged
      const source = new Viewport(0, -50, 69, -5);
      expect(() =>
        new Plane2Cylinder(source, 60 * deg).getBestFitViewport(source)
      ).toThrow(InvalidArgument);
    });
  });
});
