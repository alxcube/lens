import { beforeEach, describe, expect, it, vi } from "vitest";
import { createFakeImage, FakeImage } from "./FakeImage";

describe("createFakeImage() function", () => {
  it("should create FakeImage instance", () => {
    expect(createFakeImage(10, 10)).toBeInstanceOf(FakeImage);
  });
});

describe("FakeImage class", () => {
  let image: FakeImage;
  const sleep = (msec: number) =>
    new Promise((resolve) => setTimeout(resolve, msec));

  beforeEach(() => {
    image = createFakeImage(10, 10);
  });

  it("should have 'width' property of type number", () => {
    expect(image.width).toBeTypeOf("number");
  });

  it("should have 'height' property of type number", () => {
    expect(image.height).toBeTypeOf("number");
  });

  it("should call function set to its 'onload' property asynchronously after 'scr' property was set to not empty string", async () => {
    const spy = vi.fn();
    image.onload = spy;
    image.src = "src";
    expect(spy).not.toHaveBeenCalled();
    await sleep(1);
    expect(spy).toHaveBeenCalled();
  });

  it("should change its 'complete' property to false while loading", async () => {
    image.setLoadingDuration(50);
    expect(image.complete).toBe(true);
    image.src = "src";
    expect(image.complete).toBe(false);
    await sleep(100);
    expect(image.complete).toBe(true);
  });

  it("should be able to control loading duration time", () => {
    image.onload = vi.fn();
    vi.useFakeTimers();
    image.setLoadingDuration(100);
    image.src = "src";
    vi.advanceTimersByTime(99);
    expect(image.onload).not.toHaveBeenCalled();
    vi.advanceTimersByTime(2);
    expect(image.onload).toHaveBeenCalled();
    vi.useRealTimers();
  });

  it("should set width and height after loading to provided values", async () => {
    image.setWidthAfterLoad(123);
    image.setHeightAfterLoad(321);
    image.src = "src";
    await sleep(10);
    expect(image.width).toBe(123);
    expect(image.height).toBe(321);
  });
});
