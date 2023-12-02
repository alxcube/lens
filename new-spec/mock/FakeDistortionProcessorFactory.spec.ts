import { beforeEach, describe, expect, it } from "vitest";
import { FakeDistortionProcessor } from "./FakeDistortionProcessor";
import { FakeDistortionProcessorFactory } from "./FakeDistortionProcessorFactory";

describe("FakeDistortionProcessorFactory class", () => {
  let factory: FakeDistortionProcessorFactory;
  beforeEach(() => {
    factory = new FakeDistortionProcessorFactory();
  });

  describe("create() method", () => {
    it("should return FakeDistortionProcessor", () => {
      expect(factory.create()).toBeInstanceOf(FakeDistortionProcessor);
    });
  });
});
