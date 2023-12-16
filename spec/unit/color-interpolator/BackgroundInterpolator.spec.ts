import { beforeEach, describe, expect, it, vi } from "vitest";
import { BackgroundInterpolator, isColor } from "../../../src";
import { createFakeImage } from "../../mock/FakeImage";
import {
  createFakeImageAdapter,
  type FakeImageAdapter,
} from "../../mock/FakeImageAdapter";

describe("BackgroundInterpolator class", () => {
  let adapter: FakeImageAdapter;
  let interpolator: BackgroundInterpolator;

  beforeEach(() => {
    adapter = createFakeImageAdapter(createFakeImage(100, 100));
    interpolator = new BackgroundInterpolator();
  });

  it("should return Color", () => {
    expect(isColor(interpolator.interpolate(adapter))).toBe(true);
  });

  it("should call ImageAdapter.getBackgroundColor()", () => {
    const spy = vi.spyOn(adapter, "getBackgroundColor");
    interpolator.interpolate(adapter);
    expect(spy).toHaveBeenCalled();
  });
});
