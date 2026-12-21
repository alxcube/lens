import { beforeEach, describe, expect, it } from "vitest";
import {
  BaseDistortionProcessorFactory,
  RepageProxy,
  ReversePixelMappingProcessor,
  SuperSamplingProxy,
} from "../../../src";

describe("BaseDistortionProcessorFactory", () => {
  let factory: BaseDistortionProcessorFactory;
  beforeEach(() => {
    factory = new BaseDistortionProcessorFactory();
  });

  describe("create() method", () => {
    it("should return ReversePixelMappingProcessor instance if no 'repage' and 'outputScaling' options were passed", () => {
      expect(factory.create()).toBeInstanceOf(ReversePixelMappingProcessor);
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

    it("should create the inner processor with given function, passing asyncTimeout and abortSignal", () => {
      const inner = new ReversePixelMappingProcessor(1);
      const calls: unknown[][] = [];
      const custom = new BaseDistortionProcessorFactory((...args) => {
        calls.push(args);
        return inner;
      });
      const signal = new AbortController().signal;
      expect(custom.create({ asyncTimeout: 7, abortSignal: signal })).toBe(
        inner
      );
      expect(calls).toEqual([[7, signal]]);
      expect(custom.create({ repage: true })).toBeInstanceOf(RepageProxy);
    });

    it("should not use SuperSamplingProxy if 'outputScaling' option is set to 1", () => {
      expect(factory.create({ outputScaling: 1 })).toBeInstanceOf(
        ReversePixelMappingProcessor
      );
    });
  });
});
