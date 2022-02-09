import * as utils from '../../src/util';
import {DefaultResampleFilter, EPSILON, FilterName, InvalidArgument} from "../../src";
import expectToBeColor from "../heplers/expectToBeColor";
import {WeightingFunctionName} from "../../src/weightingFunction/WeightingFunctionName";

describe('Utility functions', () => {
    describe('perceptibleReciprocal()', () => {
        it ('Should return 1/x when x >= EPSILON', () => {
            expect(utils.perceptibleReciprocal(2)).toBe(0.5);
            expect(utils.perceptibleReciprocal(-2)).toBe(-0.5);
            expect(utils.perceptibleReciprocal(EPSILON)).toBe(1 / EPSILON);
        });

        it ('Should return (-)1/EPSILON when x < EPSILON', () => {
            expect(utils.perceptibleReciprocal(0.0000000000000002220446049250313080847263336181640625 - 0.0000000000000000000000000000001))
                .toBe(1 / EPSILON);
        });
    });

    describe('blendColors()', () => {
        it ('Should return color', () => {
            const color = utils.blendColors([0, 0, 0, 0], [255, 255, 255, 255]);
            expectToBeColor(color);
        });

        it ('Should return average color when weight arguments are omitted', () => {
            const color = utils.blendColors([0, 0, 0, 255], [255, 255, 255, 255]);
            for (let i = 0; i < 3; i++) {
                expect(color[i]).toBe(128);
            }
            expect(color[3]).toBe(255);
        });

        it ('Should assign weight2 = 1 - weight1 when weight2 is omitted', () => {
            const color = utils.blendColors([0, 0, 0, 0], [100, 100, 100, 100], 0.1);
            color.forEach(channel => {
                expect(channel).toBe(90);
            });
        });

        it ('Should respect color weights when all arguments are passed', () => {
            const color = utils.blendColors([100, 100, 100, 100], [100, 100, 100, 100], 0.2, 0.4);
            color.forEach(channel => {
                expect(channel).toBe(60);
            });
        });
    });

    describe('deg2rad()', () => {
        it ('Should convert degrees to radians', () => {
            const PI = Math.PI;
            [
                [0, 0],
                [15, PI/12],
                [30, PI/6],
                [45, PI/4],
                [60, PI/3],
                [75, 5*PI/12],
                [90, PI/2],
                [120, 2*PI/3],
                [135, 3*PI/4],
                [150, 5*PI/6],
                [180, PI],
                [270, 3*PI/2],
                [360, 2*PI]
            ].forEach(([deg, rad]) => {
                expect(utils.deg2rad(deg)).toBe(rad);
            });
        });
    });

    describe('makeCanvas()', () => {
        it ('Should return canvas with provided dimensions', () => {
            const canvas = utils.makeCanvas(100, 50);
            expect(canvas.width).toBe(100);
            expect(canvas.height).toBe(50);
        });

        it ('Should return offscreen canvas by default', () => {
            expect(utils.makeCanvas(100, 50)).toBeInstanceOf(OffscreenCanvas);
        });

        it ('Should return html5 canvas element when forceOnscreen is set to true', () => {
            expect(utils.makeCanvas(100, 50, true)).toBeInstanceOf(HTMLCanvasElement);
        });
    });

    describe('preloadImg()', () => {
        it ('Should return promise resolving preloaded html image element', () => {
            return utils.preloadImg('base/spec/fixtures/rose.png')
                .then(img => {
                    expect(img).toBeInstanceOf(HTMLImageElement);
                    expect(img.width).not.toBe(0);
                    expect(img.height).not.toBe(0);
                });
        });

        it ('Should preload image into provided img element', () => {
            const img = new Image();
            return utils.preloadImg('base/spec/fixtures/rose.png', img)
                .then(preloaded => {
                    expect(preloaded).toBe(img);
                });
        });

        it ('Should clear onload and onerror listeners after preloading', () => {
            return utils.preloadImg('base/spec/fixtures/rose.png')
                .then(preloaded => {
                    expect(preloaded.onload).toBe(null);
                    expect(preloaded.onerror).toBe(null);
                });
        });

        it ('Should reject promise when image can\'t be loaded', () => {
            return expectAsync(utils.preloadImg('unavailable')).toBeRejectedWithError("Couldn't load image");
        });
    });

    describe('canvasToImg()', () => {
        it ('Should return promise of HTMLImageElement from given HTMLCanvasElement', () => {
            const canvas = document.createElement('canvas');
            canvas.width = 100;
            canvas.height = 50;
            return utils.canvasToImg(canvas).then(img => {
                expect(img).toBeInstanceOf(HTMLImageElement);
                expect(img.width).toBe(canvas.width);
                expect(img.height).toBe(canvas.height);
            });
        });

        it ('Should return promise of HTMLImageElement from given OffscreenCanvas', () => {
            const canvas = new OffscreenCanvas(100, 50);
            return utils.canvasToImg(canvas).then(img => {
                expect(img).toBeInstanceOf(HTMLImageElement);
                expect(img.width).toBe(canvas.width);
                expect(img.height).toBe(canvas.height);
            });
        });

        it ('Should load image from canvas into provided HTMLImageElement', () => {
            const canvas = new OffscreenCanvas(100, 50);
            const preloader = new Image();
            return utils.canvasToImg(canvas, preloader).then(img => {
                expect(img).toBe(preloader);
                expect(img.width).toBe(canvas.width);
                expect(img.height).toBe(canvas.height);
            });
        });
    });

    describe('canvasToBlob()', () => {
        it ('Should return promise of Blob from given HTMLCanvasElement', () => {
            const canvas = document.createElement('canvas');
            canvas.width = 1;
            canvas.height = 1;
            return utils.canvasToBlob(canvas, 'image/png').then(blob => {
                expect(blob).toBeInstanceOf(Blob);
                expect(blob.type).toBe('image/png');
            });
        });

        it ('Should return promise of Blob from given OffscreenCanvas', () => {
            const canvas = new OffscreenCanvas(1, 1);
            canvas.getContext('2d');
            return utils.canvasToBlob(canvas, 'image/jpeg').then(blob => {
                expect(blob).toBeInstanceOf(Blob);
                expect(blob.type).toBe('image/jpeg');
            });
        });
    });

    describe('createWeightingFunction()', () => {
        it ('Should create weighting function using its name and factory arguments', () => {
            const box = utils.createWeightingFunction(WeightingFunctionName.BOX, []);
            expect(typeof box).toBe('function');
            expect(box()).toBe(1);
        });

        it ('Should throw InvalidArgument when unregistered weighting function name was passed', () => {
            expect(() => utils.createWeightingFunction('bad_name', [])).toThrowError(InvalidArgument);
        });
    });

    describe('createResampleFilterUsingPreset()', () => {
        it ('Should create DefaultResampleFilter using preset', () => {
            const filter = utils.createResampleFilterUsingPreset({
                filterFunctionFactory: WeightingFunctionName.BOX,
                filterFunctionFactoryArgs: [],
                windowFunctionFactory: WeightingFunctionName.BOX,
                windowFunctionFactoryArgs: [],
                support: 0.5,
                scale: 0.5
            });

            expect(filter).toBeInstanceOf(DefaultResampleFilter);
        });

        it ('Should throw InvalidArgument when preset contains unregistered weighting function factory name', () => {
            expect(() => {
                utils.createResampleFilterUsingPreset({
                    filterFunctionFactory: 'bad_name',
                    filterFunctionFactoryArgs: [],
                    windowFunctionFactory: 'another_bad_name',
                    windowFunctionFactoryArgs: [],
                    support: 2,
                    scale: 1
                });
            }).toThrowError(InvalidArgument);
        });
    });

    describe('createResampleFilterByPresetName()', () => {
        it ('Should create DefaultResampleFilter using filter preset name', () => {
            const filter = utils.createResampleFilterByPresetName(FilterName.ROBIDOUX);
            expect(filter).toBeInstanceOf(DefaultResampleFilter);
        });

        it ('Should throw InvalidArgument when unregistered preset name is provided', () => {
            expect(() => utils.createResampleFilterByPresetName('bad_preset')).toThrowError(InvalidArgument);
        });
    });
});