import { describe, expect, it } from "vitest";
import {
  Affine,
  distort,
  FilterName,
  GRID_NODE_STRIDE,
  GridMapper,
  type GridInterpolation,
  type ImageDataLike,
  InvalidArgument,
  InvalidArgumentsLength,
  isEwaReversePixelMapper,
  type PartialDerivatives,
  type ReversePixelMapper,
  VirtualPixelMethod,
} from "../../../../../src";
import {
  EwaFunctionMapper,
  FunctionMapper,
  lambertLike,
  type MappingFunction,
  numericDerivatives,
  random,
  sampleGrid,
} from "../../../../helper/gridMappings";

/**
 * GridMapper of `f` on a grid, with exact derivatives when `exact`.
 */
function gridOf(
  f: MappingFunction,
  origin: [number, number],
  step: [number, number],
  columns: number,
  rows: number,
  interpolation: GridInterpolation,
  derivatives?: (x: number, y: number) => PartialDerivatives
): GridMapper {
  return new GridMapper({
    origin,
    step,
    columns,
    rows,
    interpolation,
    ...sampleGrid(f, origin, step, columns, rows, derivatives),
  });
}

/**
 * Largest source distance between `grid` and `f` at random points of the
 * area `[x0, x1] x [y0, y1]`.
 */
function maxSourceError(
  grid: ReversePixelMapper,
  f: MappingFunction,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  count = 2000
): number {
  const next = random(7);
  let max = 0;
  for (let k = 0; k < count; k++) {
    const x = x0 + next() * (x1 - x0),
      y = y0 + next() * (y1 - y0),
      [u, v] = f(x, y),
      [gu, gv] = grid.reverseMap(x, y);
    max = Math.max(max, Math.hypot(u - gu, v - gv));
  }
  return max;
}

/**
 * Largest error in output pixels (through the inverse Jacobian of f) at
 * random points.
 */
function maxOutputError(
  grid: ReversePixelMapper,
  f: MappingFunction,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  count = 4000
): number {
  const next = random(11);
  let max = 0;
  for (let k = 0; k < count; k++) {
    const x = x0 + next() * (x1 - x0),
      y = y0 + next() * (y1 - y0),
      [u, v] = f(x, y),
      [gu, gv] = grid.reverseMap(x, y),
      [a, b, c, d] = numericDerivatives(f, x, y),
      eu = u - gu,
      ev = v - gv,
      det = a * d - b * c;
    max = Math.max(max, Math.hypot(d * eu - b * ev, a * ev - c * eu) / det);
  }
  return Math.abs(max);
}

describe("GridMapper", () => {
  const places = new Float64Array(8);

  describe("constructor", () => {
    it("should be an EWA mapper with non-constant derivatives", () => {
      const grid = new GridMapper({
        origin: [0, 0],
        step: [1, 1],
        columns: 2,
        rows: 2,
        places,
      });
      expect(isEwaReversePixelMapper(grid)).toBe(true);
      expect(grid.isConstantPartialDerivatives).toBe(false);
      expect(grid.interpolation).toBe("bicubic");
    });

    it.each([
      [{ origin: [0, NaN] }],
      [{ origin: [0] }],
      [{ step: [0, 1] }],
      [{ step: [1, -1] }],
      [{ step: [1, Infinity] }],
      [{ columns: 1, places: new Float64Array(4) }],
      [{ columns: 2.5 }],
      [{ interpolation: "nearest" }],
      [{ places: [0, 0, Infinity, 0, 0, 0, 0, 0] }],
      [{ validity: [0, 1, NaN, 1] }],
      [{ derivatives: new Array(16).fill(NaN) }],
    ])("should throw InvalidArgument for %j", (bad) => {
      expect(
        () =>
          new GridMapper({
            origin: [0, 0],
            step: [1, 1],
            columns: 2,
            rows: 2,
            places,
            ...(bad as object),
          })
      ).toThrow(InvalidArgument);
    });

    it.each([
      [{ places: new Float64Array(6) }],
      [{ derivatives: new Float64Array(8) }],
      [{ validity: [1, 1, 1] }],
    ])("should throw InvalidArgumentsLength for %j", (bad) => {
      expect(
        () =>
          new GridMapper({
            origin: [0, 0],
            step: [1, 1],
            columns: 2,
            rows: 2,
            places,
            ...(bad as object),
          })
      ).toThrow(InvalidArgumentsLength);
    });

    it("should ignore derivatives of nodes without a place", () => {
      expect(
        () =>
          new GridMapper({
            origin: [0, 0],
            step: [1, 1],
            columns: 2,
            rows: 2,
            places: [NaN, NaN, 0, 0, 0, 0, 0, 0],
            derivatives: [NaN, NaN, NaN, NaN, ...new Array(12).fill(0)],
          })
      ).not.toThrow();
    });
  });

  describe("table", () => {
    it("should store places relative to the table origin and derivatives per step", () => {
      // u = 1000 + 2x + 3y, v = 2000 - x + 0.5y
      const f: MappingFunction = (x, y) => [
        1000 + 2 * x + 3 * y,
        2000 - x + 0.5 * y,
      ];
      const grid = gridOf(f, [10, 20], [4, 8], 3, 2, "bicubic");
      const { nodes, placeOrigin, columns, rows } = grid.table;
      expect(nodes.length).toBe(columns * rows * GRID_NODE_STRIDE);
      // Places span u 1000 + 20 + 60 .. +36 + 3 * 28, v ..
      const [u0, v0] = placeOrigin;
      const n = 1 * columns + 2; // node (2, 1): x = 18, y = 28
      const k = n * GRID_NODE_STRIDE;
      expect(nodes[k] + u0).toBeCloseTo(1000 + 36 + 84, 9);
      expect(nodes[k + 4] + v0).toBeCloseTo(2000 - 18 + 14, 9);
      expect(nodes[k + 1]).toBeCloseTo(2 * 4, 9); // u_s
      expect(nodes[k + 2]).toBeCloseTo(3 * 8, 9); // u_t
      expect(nodes[k + 3]).toBeCloseTo(0, 9); // u_st
      expect(nodes[k + 5]).toBeCloseTo(-4, 9); // v_s
      expect(nodes[k + 6]).toBeCloseTo(4, 9); // v_t
      expect(nodes[k + 9]).toBe(1);
      // Table origin: middle of the bounding box of the places.
      expect(u0).toBeCloseTo(1000 + (20 + 60 + 36 + 84) / 2, 9);
    });

    it("should mark nodes without a place with zeros", () => {
      const grid = new GridMapper({
        origin: [0, 0],
        step: [1, 1],
        columns: 2,
        rows: 2,
        places: [NaN, 5, 1, 2, 3, 4, 5, 6],
        validity: [-1, 1, 2, 3],
      });
      const { nodes } = grid.table;
      expect(Array.from(nodes.subarray(0, GRID_NODE_STRIDE))).toEqual([
        0, 0, 0, 0, 0, 0, 0, 0, -1, 0,
      ]);
      expect(grid.table.hasValidity).toBe(true);
    });
  });

  describe("exact reproduction", () => {
    const affine: MappingFunction = (x, y) => [
      12.5 + 1.3 * x - 0.4 * y,
      -7 + 0.2 * x + 0.9 * y,
    ];
    const bilinear: MappingFunction = (x, y) => [
      3 + 0.8 * x + 0.1 * y + 0.004 * x * y,
      5 - 0.3 * x + 1.1 * y - 0.002 * x * y,
    ];
    const cubic: MappingFunction = (x, y) => [
      1 +
        0.9 * x +
        0.2 * y +
        1e-3 * x * x -
        2e-3 * x * y +
        5e-4 * y * y +
        1e-5 * x * x * x +
        2e-5 * x * x * y -
        1e-5 * x * y * y +
        3e-6 * y * y * y,
      2 -
        0.1 * x +
        1.1 * y +
        2e-3 * x * y -
        1e-3 * y * y -
        2e-5 * x * x * x +
        1e-5 * x * x * y +
        2e-6 * x * y * y -
        1e-5 * y * y * y,
    ];
    const cubicDerivatives = (x: number, y: number): PartialDerivatives => [
      0.9 + 2e-3 * x - 2e-3 * y + 3e-5 * x * x + 4e-5 * x * y - 1e-5 * y * y,
      0.2 - 2e-3 * x + 1e-3 * y + 2e-5 * x * x - 2e-5 * x * y + 9e-6 * y * y,
      -0.1 + 2e-3 * y - 6e-5 * x * x + 2e-5 * x * y + 2e-6 * y * y,
      1.1 + 2e-3 * x - 2e-3 * y + 1e-5 * x * x + 4e-6 * x * y - 3e-5 * y * y,
    ];

    function expectExact(
      grid: GridMapper,
      f: MappingFunction,
      df: (x: number, y: number) => PartialDerivatives
    ) {
      const next = random(3);
      for (let k = 0; k < 500; k++) {
        const x = -5 + next() * 70,
          y = 2 + next() * 45;
        const [u, v] = grid.reverseMap(x, y);
        const [eu, ev] = f(x, y);
        expect(u).toBeCloseTo(eu, 9);
        expect(v).toBeCloseTo(ev, 9);
        const d = grid.getPartialDerivatives(x, y);
        const e = df(x, y);
        for (let c = 0; c < 4; c++) {
          expect(d[c]).toBeCloseTo(e[c], 9);
        }
      }
    }

    it.each(["bilinear", "bicubic"] as const)(
      "should reproduce an affine mapping with %s interpolation",
      (interpolation) => {
        const grid = gridOf(affine, [-5, 2], [10, 9], 8, 6, interpolation);
        expectExact(grid, affine, () => [1.3, -0.4, 0.2, 0.9]);
      }
    );

    it("should reproduce the Affine mapper", () => {
      const mapper = new Affine([1.3, -0.4, 12.5, 0.2, 0.9, -7]);
      const grid = GridMapper.fromMapper(mapper, { width: 64, height: 48 });
      expect(
        maxSourceError(grid, (x, y) => mapper.reverseMap(x, y), 0, 0, 64, 48)
      ).toBeLessThan(1e-9);
    });

    it.each(["bilinear", "bicubic"] as const)(
      "should reproduce a bilinear mapping with %s interpolation",
      (interpolation) => {
        const grid = gridOf(bilinear, [-5, 2], [10, 9], 8, 6, interpolation);
        expectExact(grid, bilinear, (x, y) => [
          0.8 + 0.004 * y,
          0.1 + 0.004 * x,
          -0.3 - 0.002 * y,
          1.1 - 0.002 * x,
        ]);
      }
    );

    it("should reproduce a cubic mapping with bicubic interpolation and exact derivatives", () => {
      const grid = gridOf(
        cubic,
        [-5, 2],
        [10, 9],
        8,
        6,
        "bicubic",
        cubicDerivatives
      );
      expectExact(grid, cubic, cubicDerivatives);
    });

    it("should not reproduce a cubic mapping exactly without derivatives", () => {
      const grid = gridOf(cubic, [-5, 2], [10, 9], 8, 6, "bicubic");
      const error = maxSourceError(grid, cubic, -5, 2, 65, 47);
      expect(error).toBeGreaterThan(1e-6);
      expect(error).toBeLessThan(0.1);
    });
  });

  describe("convergence", () => {
    // Area [0, 256]^2 with one ring of nodes beyond it.
    function errorAtStep(
      h: number,
      interpolation: GridInterpolation,
      exactDerivatives: boolean
    ): number {
      const cells = 256 / h + 2;
      const grid = gridOf(
        lambertLike,
        [-h, -h],
        [h, h],
        cells + 1,
        cells + 1,
        interpolation,
        exactDerivatives
          ? (x, y) => numericDerivatives(lambertLike, x, y)
          : undefined
      );
      return maxSourceError(grid, lambertLike, 0, 0, 256, 256);
    }

    it.each([
      ["bilinear", false, 3],
      ["bicubic", false, 7],
      ["bicubic", true, 7],
    ] as const)(
      "should converge with the step (%s, exact derivatives %s)",
      (interpolation, exact, minRatio) => {
        const errors = [32, 16, 8, 4].map((h) =>
          errorAtStep(h, interpolation, exact)
        );
        for (let k = 1; k < errors.length; k++) {
          expect(errors[k - 1] / errors[k]).toBeGreaterThan(minRatio);
        }
      }
    );
  });

  describe("C1 continuity", () => {
    it("should have continuous places and derivatives across cell borders (bicubic)", () => {
      const grid = gridOf(lambertLike, [0, 0], [16, 16], 9, 9, "bicubic");
      const e = 1e-7;
      for (const [x, y] of [
        [32, 21.3],
        [48, 70.1],
        [80, 100],
        [17.2, 64],
        [55.5, 32],
        [64, 64],
      ]) {
        const xe = x % 16 === 0 ? e : 0,
          ye = y % 16 === 0 ? e : 0;
        const a = grid.reverseMap(x - xe, y - ye),
          b = grid.reverseMap(x + xe, y + ye);
        expect(a[0]).toBeCloseTo(b[0], 5);
        expect(a[1]).toBeCloseTo(b[1], 5);
        const da = grid.getPartialDerivatives(x - xe, y - ye),
          db = grid.getPartialDerivatives(x + xe, y + ye);
        for (let c = 0; c < 4; c++) {
          expect(da[c]).toBeCloseTo(db[c], 5);
        }
      }
    });

    it("should have continuous places but not derivatives across cell borders (bilinear)", () => {
      const grid = gridOf(lambertLike, [0, 0], [16, 16], 9, 9, "bilinear");
      const e = 1e-7;
      const a = grid.reverseMap(32 - e, 21.3),
        b = grid.reverseMap(32 + e, 21.3);
      expect(a[0]).toBeCloseTo(b[0], 5);
      const da = grid.getPartialDerivatives(32 - e, 21.3),
        db = grid.getPartialDerivatives(32 + e, 21.3);
      expect(Math.abs(da[0] - db[0])).toBeGreaterThan(1e-4);
    });
  });

  describe("getValidity()", () => {
    const f: MappingFunction = (x, y) => [x, y];

    it("should be 0 outside the grid and 1 inside", () => {
      const grid = gridOf(f, [10, 20], [5, 5], 3, 3, "bicubic");
      expect(grid.getValidity(10, 20, 1)).toBe(1);
      expect(grid.getValidity(20, 30, 1)).toBe(1);
      expect(grid.getValidity(14.5, 27, 1)).toBe(1);
      expect(grid.getValidity(9.99, 25, 1)).toBe(0);
      expect(grid.getValidity(20.01, 25, 1)).toBe(0);
      expect(grid.getValidity(15, 19.99, 1)).toBe(0);
      expect(grid.getValidity(15, 30.01, 1)).toBe(0);
      expect(grid.getValidity(NaN, 25, 1)).toBe(0);
    });

    it("should be 0 in the cells of a node without a place", () => {
      const { places } = sampleGrid(f, [0, 0], [1, 1], 4, 4);
      // Node (1, 1) has no place: cells (0..1, 0..1) are invalid.
      places[2 * 5] = NaN;
      const grid = new GridMapper({
        origin: [0, 0],
        step: [1, 1],
        columns: 4,
        rows: 4,
        places,
      });
      expect(grid.getValidity(0.5, 0.5, 1)).toBe(0);
      expect(grid.getValidity(1.5, 0.5, 1)).toBe(0);
      expect(grid.getValidity(0.5, 1.5, 1)).toBe(0);
      expect(grid.getValidity(1.5, 1.5, 1)).toBe(0);
      expect(grid.getValidity(2.5, 0.5, 1)).toBe(1);
      expect(grid.getValidity(0.5, 2.5, 1)).toBe(1);
      expect(grid.getValidity(2.5, 2.5, 1)).toBe(1);
    });

    it("should estimate derivatives from placed nodes only", () => {
      // u = x^2: one-sided second-order differences are exact for it.
      const g: MappingFunction = (x, y) => [x * x, y];
      const { places } = sampleGrid(g, [0, 0], [1, 1], 6, 2);
      places[2 * 2] = NaN; // node (2, 0)
      const grid = new GridMapper({
        origin: [0, 0],
        step: [1, 1],
        columns: 6,
        rows: 2,
        places,
      });
      // Node (3, 0) has no left neighbour: forward difference over 3, 4, 5.
      const k = 3 * GRID_NODE_STRIDE;
      expect(grid.table.nodes[k + 1]).toBeCloseTo(6, 9);
      expect(grid.reverseMap(3.5, 0.5)[0]).toBeCloseTo(12.25, 9);
    });

    it("should map node validity to a band one output pixel wide", () => {
      const { places } = sampleGrid(f, [0, 0], [4, 4], 5, 3);
      // Distance to the edge x = 6.3, positive to the right.
      const validity = Array.from({ length: 15 }, (_, n) => (n % 5) * 4 - 6.3);
      const grid = new GridMapper({
        origin: [0, 0],
        step: [4, 4],
        columns: 5,
        rows: 3,
        places,
        validity,
      });
      expect(grid.getValidity(6.3, 3, 1)).toBeCloseTo(0.5, 12);
      expect(grid.getValidity(6.05, 3, 1)).toBeCloseTo(0.25, 12);
      expect(grid.getValidity(6.6, 3, 1)).toBeCloseTo(0.8, 12);
      expect(grid.getValidity(6.9, 3, 1)).toBe(1);
      expect(grid.getValidity(5.7, 3, 1)).toBe(0);
      expect(grid.getValidity(1, 3, 1)).toBe(0);
      expect(grid.getValidity(15, 3, 1)).toBe(1);
      // Supersampling 2: the band is half an output pixel wide.
      expect(grid.getValidity(6.425, 3, 0.5)).toBeCloseTo(0.75, 12);
      expect(grid.getValidity(6.6, 3, 0.5)).toBe(1);
    });
  });

  describe("fromMapper()", () => {
    it("should meet maxError at points it didn't check", () => {
      for (const interpolation of ["bicubic", "bilinear"] as const) {
        for (const mapper of [
          new FunctionMapper(lambertLike),
          new EwaFunctionMapper(lambertLike),
        ]) {
          const grid = GridMapper.fromMapper(
            mapper,
            { x: 0, y: 0, width: 256, height: 256 },
            { interpolation }
          );
          expect(grid.interpolation).toBe(interpolation);
          expect(
            maxOutputError(grid, lambertLike, 0, 0, 256, 256)
          ).toBeLessThanOrEqual(0.05);
          expect(
            GridMapper.fromMapper(
              mapper,
              { width: 256, height: 256 },
              {
                interpolation,
                maxError: 0.005,
              }
            ).step[0]
          ).toBeLessThan(grid.step[0]);
        }
      }
    });

    it("should cover the viewport and one ring of nodes beyond it", () => {
      const grid = GridMapper.fromMapper(
        new FunctionMapper(lambertLike),
        { x: 100, y: 50, width: 256, height: 128 },
        { step: 32 }
      );
      expect(grid.origin).toEqual([64, 0]);
      expect(grid.step).toEqual([32, 32]);
      // Area 100 .. 356 x 50 .. 178: nodes 64 .. 416 x 0 .. 224.
      expect(grid.columns).toBe(12);
      expect(grid.rows).toBe(8);
    });

    it("should accept a Viewport instance and a step pair", () => {
      const grid = GridMapper.fromMapper(
        new FunctionMapper(lambertLike),
        { x1: 0, y1: 0, x2: 63, y2: 63 },
        { step: [16, 8], interpolation: "bilinear" }
      );
      expect(grid.step).toEqual([16, 8]);
      expect(grid.rows).toBe(11);
    });

    it("should give nodes where the mapper is invalid no place", () => {
      const mapper = new FunctionMapper(lambertLike, (x) => (x < 50 ? 0 : 1));
      const grid = GridMapper.fromMapper(
        mapper,
        { width: 128, height: 128 },
        {
          step: 16,
        }
      );
      // Nodes at x <= 48 have no place: cells left of x = 64 are invalid.
      expect(grid.getValidity(60, 60, 1)).toBe(0);
      expect(grid.getValidity(66, 60, 1)).toBe(1);
    });

    it("should use estimated derivatives for mappers with constant derivatives", () => {
      // Identity derivatives that are not the Jacobian.
      const mapper = {
        isConstantPartialDerivatives: true,
        reverseMap: (x: number, y: number) => lambertLike(x, y),
        getValidity: () => 1,
        getPartialDerivatives: (): PartialDerivatives => [1, 0, 0, 1],
      };
      const grid = GridMapper.fromMapper(
        mapper,
        { width: 64, height: 64 },
        {
          step: 16,
        }
      );
      const d = grid.table.nodes[GRID_NODE_STRIDE * 8 + 1] / 16;
      expect(d).toBeCloseTo(numericDerivatives(lambertLike, 0, 0)[0], 1);
    });

    it("should not accept a step where the table loses valid area", () => {
      // The projection has no place beyond its edge (rho > 2), outside the
      // tile, but the ring nodes of large steps reach it.
      const mapper = new FunctionMapper((x, y) => lambertLike(x / 2, y / 2));
      expect(mapper.reverseMap(1024, 1024)[0]).toBeNaN();
      const grid = GridMapper.fromMapper(mapper, { width: 512, height: 512 });
      expect(grid.step[0]).toBeLessThanOrEqual(64);
      expect(grid.getValidity(511.5, 511.5, 1)).toBe(1);
    });

    it("should fail on a viewport the mapper's edge crosses", () => {
      const mapper = new FunctionMapper(lambertLike, (x) => (x < 50.3 ? 0 : 1));
      expect(() =>
        GridMapper.fromMapper(mapper, { width: 128, height: 128 })
      ).toThrow(/valid area/);
    });

    it("should throw InvalidArgument when maxNodes is exceeded", () => {
      expect(() =>
        GridMapper.fromMapper(
          new FunctionMapper(lambertLike),
          { width: 256, height: 256 },
          { maxError: 1e-9, maxNodes: 1000 }
        )
      ).toThrow(/maxNodes 1000/);
      expect(() =>
        GridMapper.fromMapper(
          new FunctionMapper(lambertLike),
          { width: 256, height: 256 },
          { step: 1, maxNodes: 1000 }
        )
      ).toThrow(InvalidArgument);
    });

    it.each([
      [{ maxError: 0 }],
      [{ maxNodes: 2 }],
      [{ step: 0 }],
      [{ step: [1, NaN] }],
    ])("should throw InvalidArgument for %j", (options) => {
      expect(() =>
        GridMapper.fromMapper(
          new FunctionMapper(lambertLike),
          { width: 16, height: 16 },
          options as object
        )
      ).toThrow(InvalidArgument);
    });
  });

  describe("seams", () => {
    it.each([
      ["custom mapper", new FunctionMapper(lambertLike)],
      ["EWA mapper", new EwaFunctionMapper(lambertLike)],
    ])(
      "should give identical places and derivatives on the common edge (%s)",
      (_, mapper) => {
        for (const interpolation of ["bicubic", "bilinear"] as const) {
          const left = GridMapper.fromMapper(
            mapper,
            { x: 0, y: 0, width: 256, height: 256 },
            { interpolation }
          );
          const step = left.step[0];
          const right = GridMapper.fromMapper(
            mapper,
            { x: 256, y: 0, width: 256, height: 256 },
            { interpolation, step }
          );
          const below = GridMapper.fromMapper(
            mapper,
            { x: 0, y: 256, width: 256, height: 256 },
            { interpolation, step }
          );
          for (let k = 0; k <= 256; k += 0.75) {
            const a = left.reverseMap(256, k),
              b = right.reverseMap(256, k);
            expect(a[0]).toBeCloseTo(b[0], 9);
            expect(a[1]).toBeCloseTo(b[1], 9);
            const c = left.reverseMap(k, 256),
              d = below.reverseMap(k, 256);
            expect(c[0]).toBeCloseTo(d[0], 9);
            expect(c[1]).toBeCloseTo(d[1], 9);
            if (interpolation === "bicubic") {
              const da = left.getPartialDerivatives(256 - 1e-9, k),
                db = right.getPartialDerivatives(256 + 1e-9, k);
              const dc = left.getPartialDerivatives(k, 256 - 1e-9),
                dd = below.getPartialDerivatives(k, 256 + 1e-9);
              for (let n = 0; n < 4; n++) {
                expect(da[n]).toBeCloseTo(db[n], 6);
                expect(dc[n]).toBeCloseTo(dd[n], 6);
              }
            }
          }
        }
      }
    );
  });

  describe("distort()", () => {
    /**
     * Smooth source image.
     */
    function createWavesImage(size: number): ImageDataLike {
      const data = new Uint8ClampedArray(size * size * 4);
      for (let j = 0; j < size; j++) {
        for (let i = 0; i < size; i++) {
          const o = (j * size + i) * 4;
          data[o] = 128 + 120 * Math.sin(i / 10) * Math.cos(j / 13);
          data[o + 1] = 128 + 120 * Math.sin((i + j) / 17);
          data[o + 2] = 128 + 120 * Math.cos((i - 2 * j) / 15);
          data[o + 3] = 255;
        }
      }
      return { width: size, height: size, data };
    }

    it("should match the analytic mapper within one level with EWA RobidouxSharp", async () => {
      const source = createWavesImage(512);
      const mapper = new EwaFunctionMapper(lambertLike);
      const viewport = { x: 0, y: 0, width: 128, height: 128 };
      const grid = GridMapper.fromMapper(mapper, viewport);
      const options = {
        viewport,
        filter: FilterName.ROBIDOUX_SHARP,
        virtualPixelMethod: VirtualPixelMethod.EDGE,
      };
      const exact = (
        await distort(source, mapper, options)
      ).image.getResource();
      const table = (await distort(source, grid, options)).image.getResource();
      let max = 0;
      for (let k = 0; k < exact.data.length; k++) {
        max = Math.max(max, Math.abs(exact.data[k] - table.data[k]));
      }
      expect(max).toBeLessThanOrEqual(1);
    });
  });
});
