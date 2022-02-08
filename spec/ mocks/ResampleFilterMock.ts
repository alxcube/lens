import {ResampleFilter} from "../../src";

export default class ResampleFilterMock implements ResampleFilter {
    support: number = 1;

    static create(): ResampleFilterMock {
        const instance = new ResampleFilterMock();
        [
            'getWorkingSupport',
            'getWeight'
        ].forEach(method => {
            // @ts-ignore
            instance[method] = jasmine.createSpy(method, instance[method].bind(instance)).and.callThrough();
        });
        return instance;
    }

    getWorkingSupport(): number {
        return this.support;
    }

    getWeight(x: number): number {
        return x;
    }
}