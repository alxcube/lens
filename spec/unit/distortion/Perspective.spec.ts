import {InvalidArgumentsLength} from "../../../src/exception/InvalidArgumentsLength";
import {Perspective} from "../../../src/distortion/Perspective";
import {Viewport} from "../../../src/image/Viewport";

describe('Perspective reverse pixel mapper class', () => {
    describe('Static methods', () => {
        describe('Perspective.fromControlPoints()', () => {
            it ('Should create Perspective instance using control points mapping array', () => {
                const perspective = Perspective.fromControlPoints([
                    0, 0, 1, 1,
                    0, 100, 0, 99,
                    100, 100, 99, 98,
                    100, 0, 95, 5
                ]);
                expect(perspective).toBeInstanceOf(Perspective);
            });

            it ('Should throw InvalidArgumentsLength when arguments length is < 16', () => {
                expect(() => Perspective.fromControlPoints([0, 0, 1, 1, 10, 10, 11, 11, 20, 20, 21, 21])).toThrowError(InvalidArgumentsLength);
            });

            it ('Should throw InvalidArgumentsLength when number of arguments isn\'t multiple of 4', () => {
                expect(() => Perspective.fromControlPoints([0, 0, 1, 1, 10, 10, 11, 11, 20, 20, 21, 21, 30, 30, 31, 31, 33])).toThrowError(InvalidArgumentsLength);
            });
        });

        describe('Perspective.fromForwardMatrix()', () => {
            it ('Should create Perspective instance using forward perspective matrix', () => {
                const perspective = Perspective.fromForwardMatrix([1, 0, 0, 0, 1, 0, 0, 0]);
                expect(perspective).toBeInstanceOf(Perspective);
            });

            xit ('Should throw InvalidArgument when matrix has no inverse', () => {
                // TODO: find matrix with no inverse
            });
        });
    });

    describe('Perspective instance', () => {
        let perspective: Perspective;
        beforeEach(() => {
            perspective = Perspective.fromControlPoints([
                0, 0, 1, 1,
                0, 100, 0, 99,
                100, 100, 99, 98,
                100, 0, 95, 5
            ]);
        });

        describe('Perspective.hasConstantPartialDerivatives', () => {
            it ('Should be false', () => {
                expect(perspective.hasConstantPartialDerivatives).toBe(false);
            });
        });

        describe('Perspective.matrix', () => {
            it ('should be array', () => {
                expect(Array.isArray(perspective.matrix)).toBe(true);
            });

            it ('Should have length of 8', () => {
                expect(perspective.matrix.length).toBe(8);
            });
        });

        describe('Perspective.forwardMatrix', () => {
            it ('Should be array', () => {
                expect(Array.isArray(perspective.forwardMatrix)).toBe(true);
            });

            it ('Should have length of 8', () => {
                expect(perspective.forwardMatrix.length).toBe(8);
            });
        });

        describe('Perspective.reverseMap()', () => {
            it ('Should return array representing point coordinates', () => {
                const point = perspective.reverseMap(0, 0);
                expect(Array.isArray(point)).toBe(true);
                expect(point.length).toBe(2);
                expect(typeof point[0]).toBe('number');
                expect(typeof point[1]).toBe('number');
            });

            it ('Result should be inverse of Perspective.forwardMap', () => {
                const point: [number, number] = [0, 0];
                const reversePoint = perspective.forwardMap(...perspective.reverseMap(...point));
                expect(reversePoint[0]).toBeCloseTo(point[0]);
                expect(reversePoint[1]).toBeCloseTo(point[1]);
            });
        });

        describe('Perspective.forwardMap()', () => {
            it ('Should return array representing point coordinates', () => {
                const point = perspective.forwardMap(0, 0);
                expect(Array.isArray(point)).toBe(true);
                expect(point.length).toBe(2);
                expect(typeof point[0]).toBe('number');
                expect(typeof point[1]).toBe('number');
            });

            it ('Result should be inverse of Perspective.reverseMap', () => {
                const point: [number, number] = [0, 0];
                const reversePoint = perspective.reverseMap(...perspective.forwardMap(...point));
                expect(reversePoint[0]).toBeCloseTo(point[0]);
                expect(reversePoint[1]).toBeCloseTo(point[1]);
            });
        });

        describe('Perspective.getValidity()', () => {
            it ('Should return number', () => {
                expect(typeof perspective.getValidity(0, 0, 1)).toBe('number');
                expect(typeof perspective.getValidity(100, 100, 1)).toBe('number');
                expect(typeof perspective.getValidity(-100, -100, 1)).toBe('number');
            });
        });

        describe('Perspective.getPartialDerivatives()', () => {
            it ('Should return array of 4 numbers', () => {
                [
                    [0, 0],
                    [-1, -1],
                    [1295, -0.0015],
                    [0, 0]
                ].forEach(([x, y]) => {
                    const derivatives = perspective.getPartialDerivatives(x, y);
                    expect(Array.isArray(derivatives)).toBe(true);
                    expect(derivatives.length).toBe(4);
                    derivatives.forEach(derivative => {
                        expect(typeof derivative).toBe('number');
                    });
                });
            });
        });

        describe('Perspective.getBestFitViewport()', () => {
            it ('Should accept Viewport as argument and return new Viewport', () => {
                const vp = new Viewport(0, 0, 1, 1);
                const bestFit = perspective.getBestFitViewport(vp);
                expect(bestFit).toBeInstanceOf(Viewport);
                expect(bestFit).not.toBe(vp);
            });

            it ('Should call Perspective.forwardMap() internally', () => {
                const spy = spyOn(perspective, 'forwardMap').and.callThrough();
                perspective.getBestFitViewport(new Viewport(0, 0, 1, 1));
                expect(spy).toHaveBeenCalled();
                expect(spy).toHaveBeenCalledTimes(4);
            });
        });
    });
});