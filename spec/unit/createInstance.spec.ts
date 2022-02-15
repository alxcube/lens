import {createInstance, Lens} from "../../src/index";

describe('createInstance() function', () => {
    it ('Should accept distortion options and return Lens instance with that options set as default', () => {
        const options = {
            asyncTimeout: 107,
            repage: true,
            outputScaling: 11
        };

        const instance = createInstance(options);

        expect(instance).toBeInstanceOf(Lens);
        expect(instance.defaultOptions.asyncTimeout).toBe(107);
        expect(instance.defaultOptions.repage).toBeTrue();
        expect(instance.defaultOptions.outputScaling).toBe(11);
    });
});