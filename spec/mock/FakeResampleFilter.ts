import type { ResampleFilter } from "../../src";

export class FakeResampleFilter implements ResampleFilter {
  constructor(
    private readonly support: number,
    private readonly blur = 1
  ) {}
  getWeight(): number {
    return 1;
  }

  getWorkingSupport(): number {
    return this.support * this.blur;
  }
}
