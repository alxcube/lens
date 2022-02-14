import {
    Arc,
    ArcFactory,
    isReversePixelMapper, isReversePixelMapperWithBestFit,
    isReversePixelMapperWithEwaSupport,
    Viewport
} from "../../../../src/index";

describe('Arc reverse pixel mapper class', () => {
    describe('Arc instance', () => {
        let arc: Arc;
        beforeEach(() => {
            arc = ArcFactory([90], new Viewport(0, 0, 99, 99));
        });

        it ('Should implement ReversePixelMapper interface', () => {
            expect(isReversePixelMapper(arc)).toBeTrue();
        });

        it ('Should implement ReversePixelMapperWithEwaSupport( interface', () => {
            expect(isReversePixelMapperWithEwaSupport(arc)).toBeTrue();
        });

        it ('Should implement ReversePixelMapperWithBestFit( interface', () => {
            expect(isReversePixelMapperWithBestFit(arc)).toBeTrue();
        });

        describe('Arc.hasConstantPartialDerivatives', () => {
            it ('Should be false', () => {
                expect(arc.hasConstantPartialDerivatives).toBe(false);
            });
        });

        describe('Arc.forceBestFit', () => {
            it ('Should be true', () => {
                expect(arc.forceBestFit).toBeTrue();
            });
        });

        ['c0', 'c1', 'c2', 'c3', 'c4'].forEach(prop => {
            describe(`Arc.${prop}`, () => {
                it ('Should be number', () => {
                    // @ts-ignore
                    expect(typeof arc[prop]).toBe('number');
                });
            });
        });

        describe('Arc.reverseMap()', () => {
            it ('Should return array representing point coordinates', () => {
                const point = arc.reverseMap(0, 0);
                expect(Array.isArray(point)).toBe(true);
                expect(point.length).toBe(2);
                expect(typeof point[0]).toBe('number');
                expect(typeof point[1]).toBe('number');
            });
        });

        describe('Arc.getValidity()', () => {
            it ('should always return 1', () => {
                expect(arc.getValidity(0, 0)).toBe(1);
                expect(arc.getValidity(100, 100)).toBe(1);
                expect(arc.getValidity(-100, -100)).toBe(1);
            });
        });

        describe('Arc.getPartialDerivatives()', () => {
            it ('Should return array of 4 numbers', () => {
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

        describe('Arc.getBestFitViewport()', () => {
            it ('Should accept Viewport as argument and return new Viewport', () => {
                const vp = new Viewport(0, 0, 1, 1);
                const bestFit = arc.getBestFitViewport(vp);
                expect(bestFit).toBeInstanceOf(Viewport);
                expect(bestFit).not.toBe(vp);
            });
        });
    });
});