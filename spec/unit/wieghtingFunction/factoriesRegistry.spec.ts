import {
    createWeightingFunction,
    getWeightingFunctionFactory,
    InvalidArgument,
    isRegisteredWeightingFunctionName,
    isReservedWeightingFunctionName,
    NotFound,
    registerWeightingFunctionFactory,
    ReservedName,
    unregisterWeightingFunctionFactory,
    WeightingFunction,
    WeightingFunctionName
} from "../../../src/index";

describe('Weighting function factories registry module', () => {
    const implementedWeightingFunctions = [
        WeightingFunctionName.BOX,
        WeightingFunctionName.CUBIC_BC,
    ];

    const notImplementedWeightingFunctions = Object.values<WeightingFunctionName>(WeightingFunctionName)
        .filter(name => !implementedWeightingFunctions.includes(name));

    let customFactory: (...args: any[]) => WeightingFunction;

    beforeEach(() => {
        customFactory = () => (x: number): number => x;
    });

    it ('Should contain inbuilt weighting function factories', () => {
        implementedWeightingFunctions.forEach(key => {
            expect(isRegisteredWeightingFunctionName(key)).toBeTrue();
        });
    });

    it ('Should register and unregister weighting function factory under given name', () => {
        const name = 'Custom';
        expect(isRegisteredWeightingFunctionName(name)).toBeFalse();
        registerWeightingFunctionFactory(name, customFactory);
        expect(isRegisteredWeightingFunctionName(name)).toBeTrue();
        expect(getWeightingFunctionFactory(name)).toBe(customFactory);
        unregisterWeightingFunctionFactory(name);
        expect(isRegisteredWeightingFunctionName(name)).toBeFalse();
    });

    it (`Should rewrite registered factory when 'replace' param of registerWeightingFunctionFactory() is set to true`, () => {
        const name = 'Custom';
        const altFactory = () => (x: number): number => x * x;

        registerWeightingFunctionFactory(name, customFactory);
        registerWeightingFunctionFactory(name, altFactory, true);
        expect(isRegisteredWeightingFunctionName(name)).toBeTrue();
        expect(getWeightingFunctionFactory(name)).not.toBe(customFactory);
        expect(getWeightingFunctionFactory(name)).toBe(altFactory);
        unregisterWeightingFunctionFactory(name);
    });

    it (`Should throw InvalidArgument when 'replace' param of registerWeightingFunctionFactory() is omitted or set to false, and provided name is already taken`, () => {
        const name = 'Custom';
        const altFactory = () => (x: number): number => x * x;

        registerWeightingFunctionFactory(name, customFactory);
        expect(() => registerWeightingFunctionFactory(name, altFactory)).toThrowError(InvalidArgument);
        expect(() => registerWeightingFunctionFactory(name, altFactory, false)).toThrowError(InvalidArgument);
        unregisterWeightingFunctionFactory(name);
    });

    it ('Should throw NotFound when trying to get factory under unregistered name', () => {
        expect(() => getWeightingFunctionFactory('BadName')).toThrowError(NotFound);
    });

    it ('Should check if given factory name is reserved', () => {
        Object.values<WeightingFunctionName>(WeightingFunctionName).forEach(key => {
            expect(isReservedWeightingFunctionName(key)).toBeTrue();
        });

        expect(isReservedWeightingFunctionName('custom')).toBeFalse();
    });

    it ('Should create weighting function, using its name', () => {
        implementedWeightingFunctions.forEach(name => {
            const fn = createWeightingFunction(name, []);
            expect(typeof fn).toBe('function');
        });
    });

    it ('Should throw NotFound when trying to create weighting function using not implemented reserved function name', () => {
        notImplementedWeightingFunctions.forEach(name => {
            expect(() => createWeightingFunction(name, []))
                .toThrowError(NotFound);
        });
    });

    it ('Should throw ReservedName when trying to register factory under reserved name', () => {
        Object.values<WeightingFunctionName>(WeightingFunctionName).forEach(name => {
            expect(() => registerWeightingFunctionFactory(name, customFactory)).toThrowError(ReservedName);
        });
    });

    it ('Should throw ReservedName when trying to unregister factory under reserved name', () => {
        Object.values<WeightingFunctionName>(WeightingFunctionName).forEach(name => {
            expect(() => unregisterWeightingFunctionFactory(name)).toThrowError(ReservedName);
        });
    });
});