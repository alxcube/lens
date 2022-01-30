import {ReversePixelMapperInterface, Viewport} from "../../src";

export default class FakeReversePixelMapper implements ReversePixelMapperInterface {
    readonly hasConstantPartialDerivatives = false;

    static create(): FakeReversePixelMapper {
        return spyOnAllFunctions(new FakeReversePixelMapper());
    }

    reverseMap(x: number, y: number): [number, number] {
        return [x, y];
    }

    getValidity(x: number, y: number, scaling?: number): number {
        return 1;
    }

    getBestFitViewport(viewport: Viewport): Viewport {
        return viewport.clone();
    }
}