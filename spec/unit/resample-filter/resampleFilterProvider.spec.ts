/* eslint-disable no-loss-of-precision -- IM constants, verbatim */
import { describe, expect, it } from "vitest";
import { FilterName, serviceContainer } from "../../../src";
import type { ResampleFilterPreset } from "../../../src";
import imWeights from "../../fixtures/im-cylindrical-filter-weights.json";

// Expected values follow AcquireResizeFilter() in ImageMagick 7.1.2
// MagickCore/resize.c for cylindrical (EWA) use, and match what
// `magick ... -filter <name> -define filter:verbose=1 -distort ...` prints.
const J3 = 3.2383154841662362; // jinc_zeros[2], 3 lobes
const J2 = 2.2331305943815286; // jinc_zeros[1], 2 lobes
const J1 = 1.2196698912665045; // jinc_zeros[0], Jinc window first crossing

type Expected = [
  filter: string,
  filterArgs: number[],
  window: string,
  windowArgs: number[],
  support: number,
  scale: number,
  blur: number,
];

const box = (support: number) => 0.5 * (1 / support);
const jincWindowed = (window: string, args: number[], crossing = 1) =>
  ["Jinc", [], window, args, J3, crossing * (1 / J3), 1] as Expected;

const expected: Record<FilterName, Expected> = {
  [FilterName.ROBIDOUX]: [
    "CubicBC",
    [0.37821575509399867, 0.31089212245300067],
    "Box",
    [],
    2,
    box(2),
    1,
  ],
  [FilterName.ROBIDOUX_SHARP]: [
    "CubicBC",
    [0.2620145123990142, 0.3689927438004929],
    "Box",
    [],
    2,
    box(2),
    1,
  ],
  [FilterName.BOX]: ["Box", [], "Box", [], Math.SQRT1_2, box(Math.SQRT1_2), 1],
  [FilterName.TRIANGLE]: ["Triangle", [], "Box", [], 1, box(1), 1],
  [FilterName.HERMITE]: ["CubicBC", [0, 0], "Box", [], 1, box(1), 1],
  [FilterName.HANN]: jincWindowed("Hann", []),
  [FilterName.HAMMING]: jincWindowed("Hamming", []),
  [FilterName.BLACKMAN]: jincWindowed("Blackman", []),
  [FilterName.GAUSSIAN]: ["Gaussian", [0.5], "Box", [], 2, box(2), 1],
  [FilterName.QUADRATIC]: ["Quadratic", [], "Box", [], 1.5, box(1.5), 1],
  [FilterName.CUBIC]: ["CubicBC", [1, 0], "Box", [], 2, box(2), 1],
  [FilterName.CATROM]: ["CubicBC", [0, 0.5], "Box", [], 2, box(2), 1],
  [FilterName.MITCHELL]: ["CubicBC", [1 / 3, 1 / 3], "Box", [], 2, box(2), 1],
  [FilterName.JINC]: ["Jinc", [], "Box", [], J3, box(J3), 1],
  [FilterName.SINC]: ["Sinc", [], "Box", [], 4, box(4), 1],
  [FilterName.SINC_FAST]: ["SincFast", [], "Box", [], 4, box(4), 1],
  [FilterName.KAISER]: jincWindowed("Kaiser", [6.5]),
  [FilterName.WELCH]: ["Jinc", [], "Jinc", [], J3, J1 * (1 / J3), 1],
  [FilterName.PARZEN]: jincWindowed("CubicBC", [1, 0], 2),
  [FilterName.BOHMAN]: jincWindowed("Bohman", []),
  [FilterName.BARTLETT]: jincWindowed("Triangle", []),
  [FilterName.LAGRANGE]: ["Lagrange", [], "Box", [], 2, box(2), 1],
  [FilterName.LANCZOS]: ["Jinc", [], "Jinc", [], J3, J1 * (1 / J3), 1],
  [FilterName.LANCZOS_SHARP]: [
    "Jinc",
    [],
    "Jinc",
    [],
    J3,
    J1 * (1 / J3),
    0.9812505644269356,
  ],
  [FilterName.LANCZOS_2]: ["Jinc", [], "Jinc", [], J2, J1 * (1 / J2), 1],
  [FilterName.LANCZOS_2_SHARP]: [
    "Jinc",
    [],
    "Jinc",
    [],
    J2,
    J1 * (1 / J2),
    0.9549963639785485,
  ],
  [FilterName.COSINE]: ["Jinc", [], "Jinc", [], J3, J1 * (1 / J3), 1],
  [FilterName.SPLINE]: ["CubicBC", [1, 0], "Box", [], 2, box(2), 1],
  [FilterName.LANCZOS_RADIUS]: [
    "Jinc",
    [],
    "Jinc",
    [],
    J3,
    J1 * (1 / J3),
    3 / J3,
  ],
  [FilterName.CUBIC_SPLINE]: ["CubicSpline", [], "Box", [], 2, box(2), 1],
};

describe("resampleFilterProvider filter presets", () => {
  const presets = serviceContainer.resolve("ResampleFilterPresetsPool");
  const resolver = serviceContainer.resolve("ResampleFilterResolver");

  it("should register a preset for every FilterName", () => {
    for (const name of Object.values(FilterName)) {
      expect(presets.has(name)).toBe(true);
    }
  });

  describe.each(Object.values(FilterName))("%s", (name) => {
    const [filter, filterArgs, window, windowArgs, support, scale, blur] =
      expected[name];
    let preset: ResampleFilterPreset;

    it("should have IM's cylindrical filter, window, support, scale and blur", () => {
      preset = presets.get(name);
      expect(preset.filterFunctionFactory).toBe(filter);
      expect(preset.filterFunctionFactoryArgs).toEqual(filterArgs);
      expect(preset.windowFunctionFactory).toBe(window);
      expect(preset.windowFunctionFactoryArgs).toEqual(windowArgs);
      expect(preset.support).toBe(support);
      expect(preset.scale).toBe(scale);
      expect(preset.blur ?? 1).toBe(blur);
      expect(preset.windowSupport).toBeUndefined();
    });

    it("should have IM's practical working support (support * blur)", () => {
      expect(resolver.resolve(name).getWorkingSupport()).toBe(support * blur);
    });

    // Weights printed by IM's "filter:verbose" (6 significant digits).
    it("should give the weights ImageMagick prints with filter:verbose", () => {
      const filter = resolver.resolve(name);
      const points = (imWeights as Record<string, number[][]>)[name];
      expect(points.length).toBeGreaterThan(4);
      for (const [x, weight] of points) {
        expect(
          Math.abs(filter.getWeight(x) - weight),
          `${name} at ${x}`
        ).toBeLessThanOrEqual(6e-6 * Math.abs(weight) + 1e-9);
      }
    });
  });

  describe("blur", () => {
    it("should scale working support by filterBlur", () => {
      const filter = resolver.resolve(FilterName.BOX, { filterBlur: 2 });
      expect(filter.getWorkingSupport()).toBeCloseTo(Math.SQRT2, 15);
    });

    // IM "filter:blur" multiplies the preset's own blur.
    it("should multiply the preset blur by filterBlur", () => {
      const filter = resolver.resolve(FilterName.LANCZOS_SHARP, {
        filterBlur: 2,
      });
      expect(filter.getWorkingSupport()).toBe(J3 * (0.9812505644269356 * 2));
    });
  });
});
