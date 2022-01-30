import {Arc, Viewport} from "../../../src";

describe('Arc', () => {
    describe('Static methods', () => {
        describe('Arc.fromArguments', () => {
            let viewport: Viewport;

            beforeEach(() => {
                viewport = new Viewport(0, 0, 99, 99);
            });

            it ('should accept 1-4 arguments and create Arc instance', () => {
                [90, 180, 200, 10].reduce((args: number[], argument) => {
                    args.push(argument);
                    // @ts-ignore
                    expect(Arc.fromArguments(viewport, args)).toBeInstanceOf(Arc);
                    return args;
                }, []);
            });
        });
    });

    describe('Arc instance', () => {
        let arc: Arc;
        beforeEach(() => {
            arc = Arc.fromArguments(new Viewport(0, 0, 99, 99), [90]);
        });

        describe('Arc.hasConstantPartialDerivatives', () => {
            it ('should be boolean', () => {
                expect(typeof arc.hasConstantPartialDerivatives).toBe('boolean');
            });

            it ('should be false', () => {
                expect(arc.hasConstantPartialDerivatives).toBe(false);
            });
        });

        describe('Arc.forceBestFit', () => {
            it ('should be boolean', () => {
                expect(typeof arc.forceBestFit).toBe('boolean');
            });

            it ('should be true', () => {
                expect(arc.forceBestFit).toBeTrue();
            });
        });

        ['c0', 'c1', 'c2', 'c3', 'c4'].forEach(prop => {
            describe(`Arc.${prop}`, () => {
                it ('should be number', () => {
                    // @ts-ignore
                    expect(typeof arc[prop]).toBe('number');
                });
            });
        });

        describe('Arc.reverseMap', () => {
            it ('should be function', () => {
                expect(typeof arc.reverseMap).toBe('function');
            });

            it ('should return array representing point coordinates', () => {
                const point = arc.reverseMap(0, 0);
                expect(Array.isArray(point)).toBe(true);
                expect(point.length).toBe(2);
                expect(typeof point[0]).toBe('number');
                expect(typeof point[1]).toBe('number');
            });
        });

        describe('Arc.getValidity', () => {
            it ('should be function',  () => {
                expect(typeof arc.getValidity).toBe('function');
            });

            it ('should always return 1', () => {
                expect(arc.getValidity(0, 0)).toBe(1);
                expect(arc.getValidity(100, 100)).toBe(1);
                expect(arc.getValidity(-100, -100)).toBe(1);
            });
        });

        describe('Arc.getPartialDerivatives', () => {
            it ('should be function',  () => {
                expect(typeof arc.getPartialDerivatives).toBe('function');
            });

            it ('should return array of 4 numbers', () => {
                [
                    [0, 0],
                    [-1, -1],
                    [1295, -0.0015],
                    [0, 0]
                ].forEach(([x, y]) => {
                    const derivatives = arc.getPartialDerivatives(x, y);
                    expect(Array.isArray(derivatives)).toBe(true);
                    expect(derivatives.length).toBe(4);
                    derivatives.forEach(derivative => {
                        expect(typeof derivative).toBe('number');
                    });
                });
            });
        });

        describe('Perspective.getBestFitViewport', () => {
            it ('should be function',  () => {
                expect(typeof arc.getBestFitViewport).toBe('function');
            });

            it ('should accept Viewport as argument and return new Viewport', () => {
                const vp = new Viewport(0, 0, 1, 1);
                const bestFit = arc.getBestFitViewport(vp);
                expect(bestFit).toBeInstanceOf(Viewport);
                expect(bestFit).not.toBe(vp);
            });
        });
    });
});