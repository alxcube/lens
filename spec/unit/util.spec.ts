import {LensException} from "../../src/index";
import * as utils from '../../src/util';
import expectToBeColor from "../heplers/expectToBeColor";

describe('Utility functions', () => {
    describe('blendColors() function', () => {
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

    describe('makeCanvas() function', () => {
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

    describe('preloadHtmlImage() function', () => {
        it ('Should return promise resolving preloaded html image element', () => {
            return utils.preloadHtmlImage('base/spec/fixtures/rose.png')
                .then(img => {
                    expect(img).toBeInstanceOf(HTMLImageElement);
                    expect(img.width).not.toBe(0);
                    expect(img.height).not.toBe(0);
                });
        });

        it ('Should preload image into provided img element', () => {
            const img = new Image();
            return utils.preloadHtmlImage('base/spec/fixtures/rose.png', img)
                .then(preloaded => {
                    expect(preloaded).toBe(img);
                });
        });

        it ('Should clear onload and onerror listeners after preloading', () => {
            return utils.preloadHtmlImage('base/spec/fixtures/rose.png')
                .then(preloaded => {
                    expect(preloaded.onload).toBe(null);
                    expect(preloaded.onerror).toBe(null);
                });
        });

        it ('Should reject promise when image can\'t be loaded', () => {
            return expectAsync(utils.preloadHtmlImage('unavailable')).toBeRejectedWithError("Couldn't load image");
        });
    });

    describe('canvasToImg() function', () => {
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

    describe('canvasToBlob() function', () => {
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

    describe('isOffscreenCanvasSupported() function', () => {
        it('Should return true if OffscreenCanvas is supported', () => {
            expect(utils.isOffscreenCanvasSupported()).toBe(typeof OffscreenCanvas !== 'undefined');
        });
    });

    describe('getCanvas2dContext() function', () => {
        it ('Should return canvas rendering context 2d', () => {
            const canvas = document.createElement('canvas');
            const context = utils.getCanvas2dContext(canvas);
            expect(typeof context.drawImage).toBe('function');
        });

        it ('Should throw LensException when context is null', () => {
            expect(() => {
                // @ts-ignore
                utils.getCanvas2dContext({
                    getContext() {
                        return null
                    }
                })
            }).toThrowError(LensException);
        });
    });

    describe('offscreenCanvasToCanvasElement() function', () => {
        it ('Should accept offscreen canvas and return html canvas element', () => {
            const el = utils.offscreenCanvasToCanvasElement(new OffscreenCanvas(1, 2));
            expect(el).toBeInstanceOf(HTMLCanvasElement);
            expect(el.width).toBe(1);
            expect(el.height).toBe(2);
        });
    });

    describe('canvasElementToOffscreenCanvas() function', () => {
        it ('Should accept html canvas element and return offscreen canvas', () => {
            const canvas = document.createElement('canvas');
            canvas.width = 1;
            canvas.height = 2;
            const offscreen = utils.canvasElementToOffscreenCanvas(canvas);
            expect(offscreen).toBeInstanceOf(OffscreenCanvas);
            expect(offscreen.width).toBe(1);
            expect(offscreen.height).toBe(2);
        });
    });
});