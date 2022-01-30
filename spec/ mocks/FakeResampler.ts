import {Color, ResamplerInterface} from "../../src";

export default class FakeResampler implements ResamplerInterface {
    private scaling: number;

    constructor() {
        this.scaling = 1;
    }

    static create() {
        const instance = new FakeResampler();
        spyOnAllFunctions(instance);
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