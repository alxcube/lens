import {FilterInterface} from "../../src";

export default class ResampleFilterMock implements FilterInterface {
    support: number = 1;
    scale: number = 1;
    blur: number = 1;
    windowSupport: number = 1;

    static create(): ResampleFilterMock {
        const instance = new ResampleFilterMock();
        [
            'getWeight',
            'filter',
            'window'
        ].forEach(method => {
            // @ts-ignore
            instance[method] = jasmine.createSpy(method, instance[method].bind(instance)).and.callThrough();
        });
        return instance;
    }

    getWeight(x: number): number {
        return x;
    }

    filter(x: number): number {
        return x;
    }

    window(x: number): number {
        return x;
    }
}