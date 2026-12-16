import { describe, it, expect } from "vitest";
import {
  Cylinder2Plane,
  InvalidArgument,
  isBestFitReversePixelMapper,
  isEwaReversePixelMapper,
  Viewport,
} from "../../../../../src";

// 70x46 source, like the rose.
const viewport = new Viewport(0, 0, 69, 45);
const deg = Math.PI / 180;

const numericDerivatives = (mapper: Cylinder2Plane, x: number, y: number) => {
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

describe("Cylinder2Plane class", () => {
  it("should be EWA and best-fit mapper", () => {
    const mapper = new Cylinder2Plane(viewport, 60 * deg);
    expect(isEwaReversePixelMapper(mapper)).toBe(true);
    expect(mapper.isConstantPartialDerivatives).toBe(false);
    expect(isBestFitReversePixelMapper(mapper)).toBe(true);
  });

  it("should compute IM's coefficients", () => {
    // IM: magick rose: -verbose -distort Cylinder2Plane 60 null:
    const mapper = new Cylinder2Plane(viewport, 60 * deg);
    expect(mapper.c0).toBeCloseTo(60 * deg, 12);
    expect(mapper.c1).toBeCloseTo(66.845076, 6);
    expect([mapper.c2, mapper.c3, mapper.c4, mapper.c5]).toEqual([
      35, 23, 35, 23,
    ]);
  });

  it("should include the source offset in the centres", () => {
    const mapper = new Cylinder2Plane(new Viewport(10, 5, 79, 50), 90 * deg);
    expect([mapper.c2, mapper.c3, mapper.c4, mapper.c5]).toEqual([
      45, 28, 45, 28,
    ]);
  });

  describe("reverseMap() method", () => {
    it("should match the IM FX equivalent", () => {
      const mapper = new Cylinder2Plane(viewport, 60 * deg);
      const r = mapper.c1;
      for (const [x, y] of [
        [0.5, 0.5],
        [35, 23],
        [69.5, 45.5],
        [120.5, -10.5],
      ]) {
        const ii = x - 35;
        const jj = y - 23;
        const aa = Math.atan(ii / r);
        const [u, v] = mapper.reverseMap(x, y);
        expect(u).toBeCloseTo(r * aa + 35, 10);
        expect(v).toBeCloseTo(jj * Math.cos(aa) + 23, 10);
      }
    });

    it("should keep the centre of distortion", () => {
      const [u, v] = new Cylinder2Plane(viewport, 60 * deg).reverseMap(35, 23);
      expect(u).toBeCloseTo(35, 12);
      expect(v).toBeCloseTo(23, 12);
    });
  });

  it("should always be valid", () => {
    expect(new Cylinder2Plane(viewport, 60 * deg).getValidity()).toBe(1);
  });

  describe("getPartialDerivatives() method", () => {
    it("should be the identity at the centre", () => {
      const d = new Cylinder2Plane(viewport, 60 * deg).getPartialDerivatives(
        35,
        23
      );
      expect(d).toEqual([1, 0, -0, 1]);
    });

    it("should match IM's formula", () => {
      const mapper = new Cylinder2Plane(viewport, 120 * deg);
      const r = mapper.c1;
      const [x, y] = [60.5, 3.5];
      const dx = (x - 35) / r;
      const cx = Math.cos(Math.atan(dx));
      const sy = (y - 23) * cx;
      const d = mapper.getPartialDerivatives(x, y);
      const expected = [1 / (1 + dx * dx), 0, (-dx * sy * cx * cx) / r, cx];
      d.forEach((value, i) => expect(value).toBeCloseTo(expected[i], 12));
    });

    it("should match the numeric derivatives of reverseMap()", () => {
      const mapper = new Cylinder2Plane(viewport, 120 * deg);
      for (const [x, y] of [
        [0.5, 0.5],
        [60.5, 40.5],
        [-30.5, 10.5],
      ]) {
        const expected = numericDerivatives(mapper, x, y);
        mapper
          .getPartialDerivatives(x, y)
          .forEach((value, i) => expect(value).toBeCloseTo(expected[i], 6));
      }
    });
  });

  describe("getBestFitViewport() method", () => {
    it("should return IM's exact geometry and move the destination centre", () => {
      // IM: +distort Cylinder2Plane 60 on rose -> 78x54+0+0, centre 39,27;
      // 120 -> 116x92, centre 58,46
      for (const [fov, w, h] of [
        [60, 78, 54],
        [120, 116, 92],
      ]) {
        const mapper = new Cylinder2Plane(viewport, fov * deg);
        const vp = mapper.getBestFitViewport(viewport);
        expect([vp.x1, vp.y1, vp.getWidth(), vp.getHeight()]).toEqual([
          0,
          0,
          w,
          h,
        ]);
        expect([mapper.c4, mapper.c5]).toEqual([w / 2, h / 2]);
        expect([mapper.c2, mapper.c3]).toEqual([35, 23]);
      }
    });

    it("should use the offset centre Y for the height, at (0, 0)", () => {
      // IM: rose -repage +10+5 +distort Cylinder2Plane 90 -> 90x80+0+0,
      // centre 45,40
      const source = new Viewport(10, 5, 79, 50);
      const mapper = new Cylinder2Plane(source, 90 * deg);
      const vp = mapper.getBestFitViewport(source);
      expect([vp.x1, vp.y1, vp.getWidth(), vp.getHeight()]).toEqual([
        0, 0, 90, 80,
      ]);
      expect([mapper.c4, mapper.c5]).toEqual([45, 40]);
    });

    it("should throw InvalidArgument when the height is empty", () => {
      const source = new Viewport(0, -60, 69, -15);
      expect(() =>
        new Cylinder2Plane(source, 60 * deg).getBestFitViewport(source)
      ).toThrow(InvalidArgument);
    });
  });
});
