import {Affine, InvalidArgumentsLength, Viewport} from "../../../src";

describe('Affine', () => {
    describe('Static methods', () => {
        describe('fromControlPoints', () => {
            it ('should create Affine instance using control points mapping array', () => {
                const affine = Affine.fromControlPoints([0, 0, 1, 1]);
                expect(affine).toBeInstanceOf(Affine);
            });

            it ('should throw InvalidArgumentsLength when arguments length is < 4', () => {
                expect(() => Affine.fromControlPoints([0, 0, 1])).toThrowError(InvalidArgumentsLength);
            });

            it ('should throw InvalidArgumentsLength when number of arguments isn\'t multiple of 4', () => {
                expect(() => Affine.fromControlPoints([0, 0, 1, 1, 2])).toThrowError(InvalidArgumentsLength);
            });
        });

        describe('fromForwardMatrix', () => {
            it ('should create Affine instance using forward affine matrix', () => {
                const affine = Affine.fromForwardMatrix([1, 0, 0, 1, 0, 0]);
                expect(affine).toBeInstanceOf(Affine);
            });

            xit ('should throw InvalidArgument when matrix has no inverse', () => {
                // TODO: find matrix with no inverse
            });
        });
    });

    describe('Affine instance', () => {
        let affine: Affine;
        beforeEach(() => {
            affine = Affine.fromControlPoints([0, 0, 1, 1]);
        });

        describe('Affine.hasConstantPartialDerivatives', () => {
            it ('should be boolean', () => {
                expect(typeof affine.hasConstantPartialDerivatives).toBe('boolean');
            });

            it ('should be true', () => {
                expect(affine.hasConstantPartialDerivatives).toBe(true);
            });
        });

        describe('Affine.matrix', () => {
            it ('should be array', () => {
                expect(Array.isArray(affine.matrix)).toBe(true);
            });

            it ('length should be 6', () => {
                expect(affine.matrix.length).toBe(6);
            });
        });

        describe('Affine.forwardMatrix', () => {
            it ('should be array', () => {
                expect(Array.isArray(affine.forwardMatrix)).toBe(true);
            });

            it ('length should be 6', () => {
                expect(affine.forwardMatrix.length).toBe(6);
            });
        });

        describe('Affine.reverseMap', () => {
            it ('should be function', () => {
                expect(typeof affine.reverseMap).toBe('function');
            });

            it ('should return array representing point coordinates', () => {
                const point = affine.reverseMap(0, 0);
                expect(Array.isArray(point)).toBe(true);
                expect(point.length).toBe(2);
                expect(typeof point[0]).toBe('number');
                expect(typeof point[1]).toBe('number');
            });

            it ('result should be inverse of Affine.forwardMap', () => {
                const point: [number, number] = [0, 0];
                expect(affine.forwardMap(...affine.reverseMap(...point))).toEqual(point);
            });
        });

        describe('Affine.forwardMap', () => {
            it ('should be function', () => {
                expect(typeof affine.forwardMap).toBe('function');
            });

            it ('should return array representing point coordinates', () => {
                const point = affine.forwardMap(0, 0);
                expect(Array.isArray(point)).toBe(true);
                expect(point.length).toBe(2);
                expect(typeof point[0]).toBe('number');
                expect(typeof point[1]).toBe('number');
            });

            it ('result should be inverse of Affine.reverseMap', () => {
                const point: [number, number] = [0, 0];
                expect(affine.reverseMap(...affine.forwardMap(...point))).toEqual(point);
            });
        });

        describe('Affine.getValidity', () => {
            it ('should be function',  () => {
                expect(typeof affine.getValidity).toBe('function');
            });

            it ('should always return 1', () => {
                expect(affine.getValidity(0, 0)).toBe(1);
                expect(affine.getValidity(100, 100)).toBe(1);
                expect(affine.getValidity(-100, -100)).toBe(1);
            });
        });

        describe('Affine.getPartialDerivatives', () => {
            it ('should be function',  () => {
                expect(typeof affine.getPartialDerivatives).toBe('function');
            });

            it ('should return constant partial derivatives', () => {
                [
                    [0, 0],
                    [-1, -1],
                    [1295, -0.0015],
                    [0, 0]
                ].reduce((previousDerivatives, point: [number, number]) => {
                    const derivatives = affine.getPartialDerivatives(...point);
                    if (previousDerivatives !== null) {
                        expect(derivatives).toEqual(previousDerivatives);
                    }
                    return derivatives;
                }, null);
            });
        });

        describe('Affine.getBestFitViewport', () => {
            it ('should be function',  () => {
                expect(typeof affine.getBestFitViewport).toBe('function');
            });

            it ('should accept Viewport as argument and return new Viewport', () => {
                const vp = new Viewport(0, 0, 1, 1);
                const bestFit = affine.getBestFitViewport(vp);
                expect(bestFit).toBeInstanceOf(Viewport);
                expect(bestFit).not.toBe(vp);
            });

            it ('should call Affine.forwardMap internally', () => {
                const spy = spyOn(affine, 'forwardMap').and.callThrough();
                affine.getBestFitViewport(new Viewport(0, 0, 1, 1));
                expect(spy).toHaveBeenCalled();
                expect(spy).toHaveBeenCalledTimes(4);
            });
        });
    });
});