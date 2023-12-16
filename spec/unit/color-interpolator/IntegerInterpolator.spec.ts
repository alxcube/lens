import { beforeEach, describe, expect, it } from "vitest";
import { IntegerInterpolator, isColor } from "../../../src";
import { createFakeImage } from "../../mock/FakeImage";
import {
  createFakeImageAdapter,
  type FakeImageAdapter,
} from "../../mock/FakeImageAdapter";

describe("IntegerInterpolator class", () => {
  let adapter: FakeImageAdapter;
  let interpolator: IntegerInterpolator;
  beforeEach(() => {
    adapter = createFakeImageAdapter(createFakeImage(10, 10));
    interpolator = new IntegerInterpolator();
  });

  it("should return Color", () => {
    expect(isColor(interpolator.interpolate(adapter, 0, 0))).toBe(true);
  });
});
