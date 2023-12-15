import { bench, describe } from "vitest";
import { InterpolationMethod } from "../../src";
import { AverageInterpolator } from "../../src/color-interpolator/AverageInterpolator";
import { BackgroundInterpolator } from "../../src/color-interpolator/BackgroundInterpolator";
import { IntegerInterpolator } from "../../src/color-interpolator/IntegerInterpolator";
import { createFakeImage } from "../mock/FakeImage";
import { createFakeImageAdapter } from "../mock/FakeImageAdapter";

describe("Test color interpolator speed vs ImageAdapter.getInterpolatedPixelColor speed", () => {
  describe("Average4 Interpolator vs AdapterMethod", () => {
    const adapter = createFakeImageAdapter(createFakeImage(100, 100));
    const average = new AverageInterpolator(2);

    bench("average method", () => {
      adapter.getInterpolatedPixelColor(0, 0, InterpolationMethod.AVERAGE);
    });

    bench("average interpolator", () => {
      average.interpolate(adapter, 0, 0);
    });
  });

  describe("Average9 Interpolator vs AdapterMethod", () => {
    const adapter = createFakeImageAdapter(createFakeImage(100, 100));
    const average = new AverageInterpolator(3);
    bench("average method", () => {
      adapter.getInterpolatedPixelColor(0, 0, InterpolationMethod.AVERAGE_9);
    });

    bench("average interpolator", () => {
      average.interpolate(adapter, 0, 0);
    });
  });

  describe("Average16 Interpolator vs AdapterMethod", () => {
    const adapter = createFakeImageAdapter(createFakeImage(100, 100));
    const average = new AverageInterpolator(4);

    bench("average method", () => {
      adapter.getInterpolatedPixelColor(0, 0, InterpolationMethod.AVERAGE_16);
    });

    bench("average interpolator", () => {
      average.interpolate(adapter, 0, 0);
    });
  });

  describe("Average16 Interpolator vs AdapterMethod with default interpolator", () => {
    const adapter = createFakeImageAdapter(createFakeImage(100, 100));
    adapter.setInterpolationMethod(InterpolationMethod.AVERAGE_16);
    const average = new AverageInterpolator(4);

    bench("average method", () => {
      adapter.getInterpolatedPixelColor(0, 0);
    });

    bench("average interpolator", () => {
      average.interpolate(adapter, 0, 0);
    });
  });

  describe("Background Interpolator vs AdapterMethod", () => {
    const adapter = createFakeImageAdapter(createFakeImage(100, 100));
    const background = new BackgroundInterpolator();

    bench("background method", () => {
      adapter.getInterpolatedPixelColor(0, 0, InterpolationMethod.BACKGROUND);
    });

    bench("background interpolator", () => {
      background.interpolate(adapter);
    });
  });

  describe("Background Interpolator vs AdapterMethod with default value", () => {
    const adapter = createFakeImageAdapter(createFakeImage(100, 100));
    adapter.setInterpolationMethod(InterpolationMethod.BACKGROUND);
    const background = new BackgroundInterpolator();

    bench("background method", () => {
      adapter.getInterpolatedPixelColor(0, 0);
    });

    bench("background interpolator", () => {
      background.interpolate(adapter);
    });
  });

  describe("Integer Interpolator vs AdapterMethod", () => {
    const adapter = createFakeImageAdapter(createFakeImage(100, 100));
    const integer = new IntegerInterpolator();

    bench("integer method", () => {
      adapter.getInterpolatedPixelColor(0, 0, InterpolationMethod.INTEGER);
    });

    bench("integer interpolator", () => {
      integer.interpolate(adapter, 0, 0);
    });
  });

  describe("Integer Interpolator vs AdapterMethod with default value", () => {
    const adapter = createFakeImageAdapter(createFakeImage(100, 100));
    adapter.setInterpolationMethod(InterpolationMethod.INTEGER);
    const integer = new IntegerInterpolator();

    bench("integer method", () => {
      adapter.getInterpolatedPixelColor(0, 0);
    });

    bench("integer interpolator", () => {
      integer.interpolate(adapter, 0, 0);
    });
  });
});
