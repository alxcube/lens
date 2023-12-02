import { beforeEach, describe, expect, it } from "vitest";
import { RepageProxy, SuperSamplingProxy } from "../../new-src";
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

    it("should return SuperSamplingProxy instance if 'outputScaling' option other than 1 was passed", () => {
      expect(factory.create({ outputScaling: 2 })).toBeInstanceOf(
        SuperSamplingProxy
      );
    });

    it("should return RepageProxy instance if 'repage' option was set", () => {
      expect(factory.create({ repage: true })).toBeInstanceOf(RepageProxy);
      expect(factory.create({ repage: [1, 3] })).toBeInstanceOf(RepageProxy);
    });

    it("should return RepageProxy if 'repage' option was set, even if 'outputScaling' is set to value other than 1 (it should wrap SuperSamplingProxy)", () => {
      expect(factory.create({ outputScaling: 3, repage: true })).toBeInstanceOf(
        RepageProxy
      );
    });
  });
});
