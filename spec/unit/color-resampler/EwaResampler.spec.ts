import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  type Color,
  type EwaReversePixelMapper,
  type PartialDerivatives,
  type PixelAccessor,
  type Point,
  EwaResampler,
  EwaResamplerFactory,
  isColor,
  isColorResampler,
  isEwaColorResampler,
} from "../../../src";
import { createFakeImage, FakeImage } from "../../mock/FakeImage";
import {
  createFakeImageAdapter,
  FakeImageAdapter,
} from "../../mock/FakeImageAdapter";
import { FakeResampleFilter } from "../../mock/FakeResampleFilter";
import { FakeReversePixelMapper } from "../../mock/FakeReversePixelMapper";
import { testServiceContainer } from "../../testServiceContainer";

/**
 * Identity mapper with a constant offset of the sampling point, a constant
 * scaling of the partial derivatives and a constant validity.
 */
class OffsetReversePixelMapper implements EwaReversePixelMapper {
  readonly isConstantPartialDerivatives = true;

  constructor(
    private readonly du: number,
    private readonly dv: number,
    private readonly scale = 1,
    private readonly validity = 1
  ) {}

  getPartialDerivatives(): PartialDerivatives {
    return [this.scale, 0, 0, this.scale];
  }

  getValidity(): number {
    return this.validity;
  }

  reverseMap(x: number, y: number): Point {
    return [x + this.du, y + this.dv];
  }
}

/**
 * Resample filter with the same weight everywhere.
 */
class ConstantWeightFilter extends FakeResampleFilter {
  constructor(
    support: number,
    private readonly weight: number
  ) {
    super(support);
  }

  getWeight(): number {
    return this.weight;
  }
}

describe("EwaResampler class", () => {
  let image: FakeImage;
  let imageAdapter: FakeImageAdapter;
  let mapper: FakeReversePixelMapper;
  let filter: FakeResampleFilter;
  let factory: EwaResamplerFactory;
  let resampler: EwaResampler;
  beforeEach(() => {
    image = createFakeImage(10, 10);
    imageAdapter = createFakeImageAdapter(image);
    mapper = new FakeReversePixelMapper();
    filter = new FakeResampleFilter(2);
    factory = new EwaResamplerFactory(
      testServiceContainer.resolve("ColorInterpolatorFactory")
    );
    resampler = factory.create(imageAdapter, mapper, {
      resampleFilter: filter,
    });
  });

  it("should be ColorResampler", () => {
    expect(isColorResampler(resampler)).toBe(true);
  });

  it("should be EwaColorResampler", () => {
    expect(isEwaColorResampler(resampler)).toBe(true);
  });

  it("should be able to set and get output scaling", () => {
    resampler.setScaling(10);
    expect(resampler.getScaling()).toBe(10);
  });

  describe("getResampledColor() method", () => {
    it("should return Color", () => {
      expect(isColor(resampler.getResampledColor(0, 0))).toBe(true);
    });

    it("should call getPixelColor() method on image adapter", () => {
      const spy = vi.spyOn(imageAdapter, "getPixelColor");
      resampler.getResampledColor(0, 0);
      expect(spy).toHaveBeenCalled();
    });

    it("should call reverseMap(), getValidity() and getPartialDerivatives() methods on pixel mapper", () => {
      const reverseMapSpy = vi.spyOn(mapper, "reverseMap");
      const getValiditySpy = vi.spyOn(mapper, "getValidity");
      const getPartialDerivativesSpy = vi.spyOn(
        mapper,
        "getPartialDerivatives"
      );
      resampler.getResampledColor(0, 2);
      expect(reverseMapSpy).toHaveBeenCalled();
      expect(getValiditySpy).toHaveBeenCalled();
      expect(getPartialDerivativesSpy).toHaveBeenCalled();
    });
  });

  describe("getWeightLookupTable() method", () => {
    it("should return array of 1024 numbers", () => {
      const table = resampler.getWeightLookupTable();
      expect(Array.isArray(table));
      expect(table.length).toBe(1024);
      table.forEach((n) => expect(n).toBeTypeOf("number"));
    });
  });

  describe("EWA scan (ImageMagick resample.c parity)", () => {
    const opaqueRed: Color = [255, 0, 0, 255];
    const transparent: Color = [0, 0, 0, 0];

    /**
     * Resamples output pixel (4, 4) of an image where only the given source
     * pixels are opaque red.
     */
    function resampleWithOpaquePixels(
      opaque: [number, number][],
      pixelMapper: EwaReversePixelMapper,
      resampleFilter: FakeResampleFilter
    ): { color: Color; visited: Set<string> } {
      const visited = new Set<string>();
      vi.spyOn(
        imageAdapter as PixelAccessor,
        "getPixelColor"
      ).mockImplementation((x: number, y: number) => {
        visited.add(`${x},${y}`);
        return opaque.some(([u, v]) => u === x && v === y)
          ? opaqueRed
          : transparent;
      });
      const ewa = factory.create(imageAdapter, pixelMapper, {
        resampleFilter,
      });
      return { color: ewa.getResampledColor(4, 4), visited };
    }

    it("should include the last scanline of the ellipse bounding parallelogram (v <= v2)", () => {
      // Sampling point u0 = 4, v0 = 4.3, support 2: scanlines v = 3..6 (v2 =
      // floor(6.3) = 6). Pixel (4, 6) is inside the ellipse (Q = 1.7^2 < 4)
      // and only on the last scanline.
      const { color, visited } = resampleWithOpaquePixels(
        [[4, 6]],
        new OffsetReversePixelMapper(0, 0.3),
        new FakeResampleFilter(2)
      );
      expect(visited.has("4,6")).toBe(true);
      expect(color[3]).toBeGreaterThan(0);
      expect(color[0]).toBe(255);
    });

    it("should read only pixels inside the ellipse, up to the last scanline, with a fractional scanline width", () => {
      // Fractional uWidth (2.4 for scaling 1.2): IM scans
      // (ssize_t)(2 * Uwidth) + 1 = 5 pixels per scanline.
      const { visited } = resampleWithOpaquePixels(
        [],
        new OffsetReversePixelMapper(0, 0.3, 1.2),
        new FakeResampleFilter(2)
      );
      for (const key of visited) {
        const [u, v] = key.split(",").map(Number);
        expect((u - 4) ** 2 + (v - 4.3) ** 2).toBeLessThan(2.4 * 2.4);
      }
      expect(visited.has("4,6")).toBe(true);
    });

    it("should fall back to interpolation when the weight sum is not positive (divisor <= MagickEpsilon)", () => {
      // All weights negative: IM falls back to interpolation (resample.c:667)
      // instead of dividing by a negative weight sum. The default fallback is
      // Average of the 4 nearest pixels, which are transparent here. Pixel
      // (3, 3) is inside the ellipse, so the weighted sum would be opaque.
      const { color, visited } = resampleWithOpaquePixels(
        [[3, 3]],
        new OffsetReversePixelMapper(0, 0.3),
        new ConstantWeightFilter(2, -1)
      );
      expect(visited.has("3,3")).toBe(true);
      expect(color[3]).toBe(0);
    });

    it("should blend with matte color by validity, weighting colors by alpha (CompositePixelInfoBlend)", () => {
      vi.spyOn(imageAdapter, "getPixelColor").mockReturnValue([
        200, 100, 50, 255,
      ]);
      const ewa = factory.create(
        imageAdapter,
        new OffsetReversePixelMapper(0, 0, 1, 0.25),
        { resampleFilter: filter, matteColor: [0, 0, 0, 0] }
      );
      // Transparent matte lowers alpha only, the color is kept.
      expect(ewa.getResampledColor(4, 4)).toEqual([200, 100, 50, 64]);
    });
  });
});
