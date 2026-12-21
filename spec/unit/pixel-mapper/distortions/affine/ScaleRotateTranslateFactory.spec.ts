import { beforeEach, describe, it, expect } from "vitest";
import {
  Affine,
  InvalidArgument,
  InvalidArgumentsLength,
  ScaleRotateTranslateFactory,
  Viewport,
  type ScaleRotateTranslateDistortionArgs,
} from "../../../../../src";

describe("ScaleRotateTranslateFactory class", () => {
  let factory: ScaleRotateTranslateFactory;
  let viewport: Viewport;

  beforeEach(() => {
    factory = new ScaleRotateTranslateFactory();
    // 100x60 image
    viewport = new Viewport(0, 0, 99, 59);
  });

  const expectMatrix = (actual: number[], expected: number[]) => {
    expect(actual.length).toBe(expected.length);
    actual.forEach((value, i) => expect(value).toBeCloseTo(expected[i], 4));
  };

  describe("create() method", () => {
    it("should create Affine instance", () => {
      expect(factory.create([30], viewport)).toBeInstanceOf(Affine);
    });

    // Expected values: reverse affine coefficients printed by
    // `magick -size 100x60 xc:red -verbose -distort SRT '<args>' null:` (IM 7.1.2-38).
    it("should rotate around image center when only angle given", () => {
      expectMatrix(
        factory.create([45], viewport).matrix,
        [0.707107, 0.707107, -6.568542, -0.707107, 0.707107, 44.14214]
      );
    });

    it("should take image viewport offset into account for default center", () => {
      // magick -size 100x60 xc:red -page +7+3 -verbose -distort SRT '45' null:
      const matrix = factory.create([45], new Viewport(7, 3, 106, 62)).matrix;
      expect(matrix[0]).toBeCloseTo(0.707107, 5);
      expect(matrix[1]).toBeCloseTo(0.707107, 5);
      expect(matrix[2]).toBeCloseTo(-6.63961, 4);
    });

    it("should handle [x, y, scaleX, scaleY, angle, newX, newY] form", () => {
      expectMatrix(
        factory.create([20, 30, 1.5, 0.5, 33, 70, 10], viewport).matrix,
        [0.559114, 0.363093, -22.7689, -1.08928, 1.67734, 89.4761]
      );
    });

    it("should treat argument forms as in ImageMagick", () => {
      const forms: [ScaleRotateTranslateDistortionArgs, number[]][] = [
        // [scale, angle]: center 50,30
        [
          [2, 90],
          [0, 0.5, 35, -0.5, 0, 55],
        ],
        // [x, y, angle]
        [
          [10, 20, 90],
          [0, 1, -10, -1, 0, 30],
        ],
        // [x, y, scale, angle]
        [
          [10, 20, 2, 90],
          [0, 0.5, 0, -0.5, 0, 25],
        ],
        // [x, y, scaleX, scaleY, angle]
        [
          [10, 20, 2, 4, 0],
          [0.5, 0, 5, 0, 0.25, 15],
        ],
        // [x, y, scale, angle, newX, newY]
        [
          [10, 20, 2, 0, 30, 40],
          [0.5, 0, -5, 0, 0.5, 0],
        ],
      ];

      forms.forEach(([args, expected]) => {
        expectMatrix(factory.create(args, viewport).matrix, expected);
      });
    });

    it("should map new center to given center", () => {
      const mapper = factory.create([20, 30, 1.5, 0.5, 33, 70, 10], viewport);
      const [u, v] = mapper.reverseMap(70, 10);
      expect(u).toBeCloseTo(20, 10);
      expect(v).toBeCloseTo(30, 10);
    });

    it("should throw InvalidArgumentsLength when no arguments given", () => {
      expect(() =>
        factory.create([] as unknown as [number], viewport)
      ).toThrowError(InvalidArgumentsLength);
    });

    it("should throw InvalidArgumentsLength when more than 7 arguments given", () => {
      expect(() =>
        factory.create(
          [1, 2, 3, 4, 5, 6, 7, 8] as unknown as [number],
          viewport
        )
      ).toThrowError(InvalidArgumentsLength);
    });

    it("should throw InvalidArgument when zero scale given", () => {
      expect(() => factory.create([0, 30], viewport)).toThrowError(
        InvalidArgument
      );
      expect(() => factory.create([10, 10, 1, 0, 30], viewport)).toThrowError(
        InvalidArgument
      );
    });
  });
});
