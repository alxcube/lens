import {ReversePixelMapperInterface, Viewport} from "../../src";

export default class ReversePixelMapperMock implements ReversePixelMapperInterface {
    readonly hasConstantPartialDerivatives = false;

    static create(): ReversePixelMapperMock {
        const instance = new ReversePixelMapperMock();
        [
            'reverseMap',
            'getValidity',
            'getPartialDerivatives',
            'getBestFitViewport'
        ].forEach(method => {
            // @ts-ignore
            instance[method] = jasmine.createSpy(method, instance[method].bind(instance)).and.callThrough();
        });
        return instance;
    }

    reverseMap(x: number, y: number): [number, number] {
        return [x, y];
    }

    getValidity(x: number, y: number, scaling?: number): number {
        return 1;
    }

    getPartialDerivatives(x: number, y: number): [number, number, number, number] {
        return [1, 1, 1, 1]
    }

    getBestFitViewport(viewport: Viewport): Viewport {
        return viewport.clone();
    }
}