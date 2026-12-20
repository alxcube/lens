import { describe, expect, it } from "vitest";
import { FilterName, serviceContainer } from "../../../src";

describe("resampleFilterProvider filter presets", () => {
  const presets = serviceContainer.resolve("ResampleFilterPresetsPool");
  const resolver = serviceContainer.resolve("ResampleFilterResolver");

  // Expected values follow AcquireResizeFilter() in ImageMagick's
  // MagickCore/resize.c for cylindrical (EWA) use.
  describe("Box", () => {
    it("should use cylindrical support sqrt(2)/2, as IM does for EWA", () => {
      expect(presets.get(FilterName.BOX).support).toBe(Math.SQRT1_2);
    });

    it("should resolve to a filter with working support sqrt(2)/2 and constant weight 1", () => {
      const filter = resolver.resolve(FilterName.BOX);
      expect(filter.getWorkingSupport()).toBe(Math.SQRT1_2);
      for (const x of [0, 0.25, 0.5, 0.6, Math.SQRT1_2]) {
        expect(filter.getWeight(x)).toBe(1);
      }
    });

    it("should scale working support by blur", () => {
      const filter = resolver.resolve(FilterName.BOX, { filterBlur: 2 });
      expect(filter.getWorkingSupport()).toBeCloseTo(Math.SQRT2, 15);
    });
  });

  describe.each([
    // eslint-disable-next-line @typescript-eslint/no-loss-of-precision
    [FilterName.ROBIDOUX, 0.37821575509399867, 0.31089212245300067],
    [FilterName.ROBIDOUX_SHARP, 0.2620145123990142, 0.3689927438004929],
  ])("%s", (name, b, c) => {
    it("should be an unwindowed CubicBC filter with IM's B, C and support 2", () => {
      const preset = presets.get(name);
      expect(preset.filterFunctionFactory).toBe("CubicBC");
      expect(preset.filterFunctionFactoryArgs).toEqual([b, c]);
      expect(preset.windowFunctionFactory).toBe("Box");
      expect(preset.support).toBe(2);
      expect(preset.blur ?? 1).toBe(1);
      expect(preset.windowSupport).toBeUndefined();
    });

    it("should resolve to a filter with working support 2", () => {
      expect(resolver.resolve(name).getWorkingSupport()).toBe(2);
    });
  });
});
