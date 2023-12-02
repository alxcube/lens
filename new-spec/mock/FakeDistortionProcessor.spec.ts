import { beforeEach, describe, expect, it } from "vitest";
import { FakeDistortionProcessor } from "./FakeDistortionProcessor";
import { createFakeImage } from "./FakeImage";
import { createFakeImageAdapter } from "./FakeImageAdapter";
import type { FakeImageAdapter } from "./FakeImageAdapter";

describe("FakeDistortionProcessor class", () => {
  let targetImage: FakeImageAdapter;
  let processor: FakeDistortionProcessor;
  beforeEach(() => {
    targetImage = createFakeImageAdapter(createFakeImage(10, 10));
    processor = new FakeDistortionProcessor();
  });

  describe("process() method", () => {
    it("should return promise of target image", async () => {
      expect(await processor.process(targetImage)).toBe(targetImage);
    });
  });
});
