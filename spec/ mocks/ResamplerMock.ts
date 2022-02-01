import {Color, ResamplerInterface} from "../../src";

export default class ResamplerMock implements ResamplerInterface {
    private scaling: number;

    constructor() {
        this.scaling = 1;
    }

    static create() {
        const instance = new ResamplerMock();
        [
            'getResampledColor',
            'getScaling',
            'setScaling'
        ].forEach(method => {
            // @ts-ignore
            instance[method] = jasmine.createSpy(method, instance[method].bind(instance)).and.callThrough();
        });
        return instance;
    }

    getResampledColor(x: number, y: number): Color {
        return [0, 0, 0, 0];
    }

    getScaling(): number {
        return this.scaling;
    }

    setScaling(scaling: number): any {
        this.scaling = scaling;
        return this;
    }
}