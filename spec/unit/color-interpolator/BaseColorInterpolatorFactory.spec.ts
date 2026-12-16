import { beforeEach, describe, expect, it } from "vitest";
import {
  AverageInterpolator,
  BackgroundInterpolator,
  BilinearInterpolator,
  BlendInterpolator,
  CatromInterpolator,
  BaseColorInterpolatorFactory,
  IntegerInterpolator,
  InterpolationMethod,
  MeshInterpolator,
  NearestInterpolator,
  SplineInterpolator,
} from "../../../src";

describe("BaseColorInterpolatorFactory class", () => {
  let factory: BaseColorInterpolatorFactory;
  beforeEach(() => {
    factory = new BaseColorInterpolatorFactory();
  });

  describe("create() method", () => {
    it("should create instance of AverageInterpolator when passed InterpolationMethod.AVERAGE", () => {
      expect(factory.create(InterpolationMethod.AVERAGE)).toBeInstanceOf(
        AverageInterpolator
      );
    });

    it("should create instance of AverageInterpolator when passed InterpolationMethod.AVERAGE_9", () => {
      expect(factory.create(InterpolationMethod.AVERAGE_9)).toBeInstanceOf(
        AverageInterpolator
      );
    });

    it("should create instance of AverageInterpolator when passed InterpolationMethod.AVERAGE_16", () => {
      expect(factory.create(InterpolationMethod.AVERAGE_16)).toBeInstanceOf(
        AverageInterpolator
      );
    });

    it("should create instance of BackgroundInterpolator when passed InterpolationMethod.BACKGROUND", () => {
      expect(factory.create(InterpolationMethod.BACKGROUND)).toBeInstanceOf(
        BackgroundInterpolator
      );
    });

    it("should create instance of BilinearInterpolator when passed InterpolationMethod.BILINEAR", () => {
      expect(factory.create(InterpolationMethod.BILINEAR)).toBeInstanceOf(
        BilinearInterpolator
      );
    });

    it("should create instance of IntegerInterpolator when passed InterpolationMethod.INTEGER", () => {
      expect(factory.create(InterpolationMethod.INTEGER)).toBeInstanceOf(
        IntegerInterpolator
      );
    });

    it("should create instance of BlendInterpolator when passed InterpolationMethod.BLEND", () => {
      expect(factory.create(InterpolationMethod.BLEND)).toBeInstanceOf(
        BlendInterpolator
      );
    });

    it("should create instance of CatromInterpolator when passed InterpolationMethod.CATROM", () => {
      expect(factory.create(InterpolationMethod.CATROM)).toBeInstanceOf(
        CatromInterpolator
      );
    });

    it("should create instance of MeshInterpolator when passed InterpolationMethod.MESH", () => {
      expect(factory.create(InterpolationMethod.MESH)).toBeInstanceOf(
        MeshInterpolator
      );
    });

    it("should create instance of NearestInterpolator when passed InterpolationMethod.NEAREST", () => {
      expect(factory.create(InterpolationMethod.NEAREST)).toBeInstanceOf(
        NearestInterpolator
      );
    });

    it("should create instance of SplineInterpolator when passed InterpolationMethod.SPLINE", () => {
      expect(factory.create(InterpolationMethod.SPLINE)).toBeInstanceOf(
        SplineInterpolator
      );
    });

    it("should throw TypeError when passed value other than registered interpolation method", () => {
      // @ts-expect-error Testing error case
      expect(() => factory.create("Average")).toThrow(TypeError);
    });
  });
});
