import {
    Canvas,
    Color,
    InterpolationMethod, isImageAdapter,
    makeCanvas,
    NotImplemented,
    preloadHtmlImage,
    Viewport,
    VirtualPixelMethod
} from "../../../src";

const notImplementedInterpolationMethods = [
    InterpolationMethod.BILINEAR,
    InterpolationMethod.BLEND,
    InterpolationMethod.CATROM,
    InterpolationMethod.MESH,
    InterpolationMethod.NEAREST,
    InterpolationMethod.SPLINE
];

describe('Canvas image adapter class', () => {
    describe('Static methods', () => {
        describe('Canvas.createFromImage()', () => {
            it ('Should create Canvas instance from HTMLImageElement', () => {
                return preloadHtmlImage('base/spec/fixtures/rose.png')
                    .then(img => Canvas.createFromImage(img))
                    .then(adapter => {
                        expect(adapter).toBeInstanceOf(Canvas);
                    });
            });

            it ('Should create Canvas instance from HTMLCanvasElement', () => {
                const canvas = document.createElement('canvas');
                canvas.width = 1;
                canvas.height = 1;
                const adapter = Canvas.createFromImage(canvas);
                expect(adapter).toBeInstanceOf(Canvas);
            });

            it ('Should create Canvas instance from OffscreenCanvas', () => {
                const adapter = Canvas.createFromImage(new OffscreenCanvas(1, 1));
                expect(adapter).toBeInstanceOf(Canvas);
            });

            if (typeof createImageBitmap === 'function') {
                it ('Should create Canvas instance from ImageBitmap', () => {
                    return preloadHtmlImage('base/spec/fixtures/rose.png')
                        .then(img => createImageBitmap(img))
                        .then(bitmap => Canvas.createFromImage(bitmap))
                        .then(adapter => {
                            expect(adapter).toBeInstanceOf(Canvas);
                        });
                });
            }
        });

        describe('Canvas.createFromUrl()', () => {
            it('Should create Canvas instance from given url string', () => {
                return Canvas.createFromUrl('base/spec/fixtures/rose.png')
                    .then(adapter => {
                        expect(adapter).toBeInstanceOf(Canvas);
                    });
            });
        });

        describe('Canvas.createFromBlob()', () => {
            it ('Should create Canvas instance from image Blob', () => {
                return fetch('base/spec/fixtures/rose.png')
                    .then(response => response.blob())
                    .then(blob => Canvas.createFromBlob(blob))
                    .then(adapter => {
                        expect(adapter).toBeInstanceOf(Canvas);
                    });
            });
        });
    });

    describe('Canvas constructor', () => {
        it ('Should accept HTMLCanvasElement as argument', () => {
            const canvas = document.createElement('canvas');
            canvas.width = 1;
            canvas.height = 1;
            expect(new Canvas(canvas)).toBeTruthy();
        });

        it ('Should accept OffscreenCanvas as argument', () => {
            expect(new Canvas(new OffscreenCanvas(1, 1))).toBeTruthy();
        });
    });

    describe('Canvas instance', () => {
        let instance: Canvas;

        beforeEach(() => {
            const canvas = makeCanvas(10, 10);
            const ctx = canvas.getContext('2d');
            // Draw simple checker pattern
            ctx!.fillStyle = '#000';
            ctx!.fillRect(0, 0, 10, 10);
            ctx!.fillStyle = '#fff';
            ctx!.fillRect(0, 0, 5, 5);
            ctx!.fillRect(5, 5, 5, 5);
            instance = new Canvas(canvas);
        });

        it ('Should implement ImageAdapter interface', () => {
            expect(isImageAdapter(instance)).toBeTrue();
        });

        it ('Should have width and height', () => {
            expect(typeof instance.width).toBe('number');
            expect(instance.width).toBe(10);
            expect(typeof instance.height).toBe('number');
            expect(instance.height).toBe(10);
        });

        describe('Canvas.getViewport()', () => {
            it ('Should return Viewport object with matching width and height', () => {
                const viewport = instance.getViewport();
                expect(viewport).toBeInstanceOf(Viewport);
                expect(viewport.getWidth()).toBe(instance.width);
                expect(viewport.getHeight()).toBe(instance.height);
            });
        });

        describe('Canvas.setViewport()', () => {
            it ('Should set image virtual viewport and return self for chaining', () => {
                const viewport = new Viewport(10, 10, instance.width + 10 - 1, instance.height + 10 - 1);
                const oldViewport = instance.getViewport();
                const returnVal = instance.setViewport(viewport);
                const newViewport = instance.getViewport();
                expect(newViewport).not.toBe(oldViewport);
                expect(newViewport).toBe(viewport);
                expect(returnVal).toBe(instance);
            });
        });

        describe('Canvas.getBackgroundColor()', () => {
            it ('Should return transparent color by default', () => {
                expect(instance.getBackgroundColor()).toEqual([0, 0, 0, 0]);
            });
        });

        describe('Canvas.setBackgroundColor()', () => {
            it ('Should set image background color and return self for chaining', () => {
                const color: Color = [1, 2, 3, 4];
                const returnVal = instance.setBackgroundColor(color);
                expect(instance.getBackgroundColor()).toEqual(color);
                expect(returnVal).toBe(instance);
                expect(instance.setBackgroundColor([10, 10, 10, 10]).getBackgroundColor())
                    .toEqual([10, 10, 10, 10]);
            });
        });

        describe('Canvas.getVirtualPixelMethod()', () => {
            it ('Should return VirtualPixelMethod.TRANSPARENT by default', () => {
                expect(instance.getVirtualPixelMethod()).toBe(VirtualPixelMethod.TRANSPARENT);
            });
        });

        describe('Canvas.setVirtualPixelMethod()', () => {
            it ('Should set image virtual pixel method and return self for chaining', () => {
                const returnVal = instance.setVirtualPixelMethod(VirtualPixelMethod.TILE);
                expect(instance.getVirtualPixelMethod()).toBe(VirtualPixelMethod.TILE);
                expect(returnVal).toBe(instance);
                expect(instance.setVirtualPixelMethod(VirtualPixelMethod.BACKGROUND).getVirtualPixelMethod())
                    .toBe(VirtualPixelMethod.BACKGROUND);
            });

            it ('Should throw NotImplemented when passing Dither or CheckerTile methods', () => {
                expect(() => instance.setVirtualPixelMethod(VirtualPixelMethod.DITHER)).toThrowError(NotImplemented);
                expect(() => instance.setVirtualPixelMethod(VirtualPixelMethod.CHECKER_TILE)).toThrowError(NotImplemented);
            });
        });

        describe('Canvas.getInterpolationMethod()', () => {
            it ('Should return InterpolationMethod.INTEGER by default', () => {
                expect(instance.getInterpolationMethod()).toBe(InterpolationMethod.INTEGER);
            });
        });

        describe('Canvas.setInterpolationMethod()', () => {
            it ('Should set image color interpolation method and return self for chaining', () => {
                const returnVal = instance.setInterpolationMethod(InterpolationMethod.BACKGROUND);
                expect(instance.getInterpolationMethod()).toBe(InterpolationMethod.BACKGROUND);
                expect(returnVal).toBe(instance);
                expect(instance.setInterpolationMethod(InterpolationMethod.AVERAGE).getInterpolationMethod())
                    .toBe(InterpolationMethod.AVERAGE);
            });

            it ('Should throw NotImplemented when trying to set not implemented interpolation method', () => {
                notImplementedInterpolationMethods.forEach(method => {
                    expect(() => instance.setInterpolationMethod(method)).toThrowError(NotImplemented);
                });
            });
        });

        describe('Canvas.getQuantumRange()', () => {
            it ('Should return 255 in browser environment', () => {
                expect(instance.getQuantumRange()).toBe(255);
            });
        });

        describe('Canvas.getPixelColor()', () => {
            it ('Should return image pixel color', () => {
                // Expect colors from checkers pattern drawn in beforeEach()
                expect(instance.getPixelColor(0, 0)).toEqual([255, 255, 255, 255]);
                expect(instance.getPixelColor(0, 5)).toEqual([0, 0, 0, 255]);
            });

            it ('Should return virtual pixel color', () => {
                expect(instance.getPixelColor(-1, -1)).toEqual([0, 0, 0, 0]); // VirtualPixelMethod.TRANSPARENT by default
                instance.setVirtualPixelMethod(VirtualPixelMethod.BACKGROUND);
                instance.setBackgroundColor([128, 128, 128, 255]);
                expect(instance.getPixelColor(-1, -1)).toEqual([128, 128, 128, 255]); // VirtualPixelMethod.BACKGROUND
                instance.setVirtualPixelMethod(VirtualPixelMethod.TILE);
                expect(instance.getPixelColor(-1, -1)).toEqual([255, 255, 255, 255]); // Expected tile behavior on checker pattern drawn in beforeEach()
            });
        });

        describe('Canvas.setPixelColor()', () => {
            it ('Should set image pixel to given color', () => {
                instance.setPixelColor(0, 0, [0, 0, 0, 0]);
                expect(instance.getPixelColor(0, 0)).toEqual([0, 0, 0, 0]);
                instance.setPixelColor(5, 5, [255, 255, 0, 255]);
                expect(instance.getPixelColor(5, 5)).toEqual([255, 255, 0, 255]);
            });
        });

        describe('Canvas.getAverageColor()', () => {
            it ('Should return average image color', () => {
                expect(instance.getAverageColor()).toEqual([128, 128, 128, 255]);
            });
        });

        describe('Canvas.getBlank()', () => {
            it ('Should return promise of new instance of Canvas with blank image with given viewport', () => {
                const viewport = new Viewport(100, 100, 299, 299);
                return instance.getBlank(viewport)
                    .then(blankInstance => {
                        expect(blankInstance).toBeInstanceOf(Canvas);
                        expect(blankInstance).not.toBe(instance);
                        expect(blankInstance.getViewport()).toBe(viewport);
                        expect(blankInstance.getImagePixelColor(0, 0)).toEqual([0, 0, 0, 0]);
                    });
            });
        });

        describe('Canvas.getInterpolatedPixelColor()', () => {
            it ('Should return interpolated color', () => {
                instance.setInterpolationMethod(InterpolationMethod.AVERAGE_16);
                // expect interpolated color from center checker pattern drawn in beforeEach() with average 16 interpolation
                expect(instance.getInterpolatedPixelColor(5, 5)).toEqual([159, 159, 159, 255]);
            });

            it ('Should accept different interpolation method as third argument', () => {
                // expect interpolated color from center checker pattern drawn in beforeEach() with different interpolation methods
                expect(instance.getInterpolatedPixelColor(5, 5, InterpolationMethod.AVERAGE))
                    .toEqual([255, 255, 255, 255]);
                expect(instance.getInterpolatedPixelColor(5, 5, InterpolationMethod.AVERAGE_9))
                    .toEqual([142, 142, 142, 255]);
            });

            it ('Should throw NotImplemented when not implemented interpolation method was provided', () => {
                notImplementedInterpolationMethods.forEach(method => {
                    expect(() => instance.getInterpolatedPixelColor(0, 0, method)).toThrowError(NotImplemented);
                });
            });
        });

        describe('Canvas.scale()', () => {
            it ('Should return promise of new Canvas instance with appropriately scaled image', () => {
                return instance.scale(0.1).then(scaled => {
                    expect(scaled).toBeInstanceOf(Canvas);
                    expect(scaled).not.toBe(instance);
                    expect(scaled.width).toBe(1);
                    expect(scaled.height).toBe(1);
                });
            });
        });

        describe('Canvas.getResource()', () => {
            it ('Should return promise of OffscreenCanvas', () => {
                return instance.getResource()
                    .then(resource => {
                        expect(resource).toBeInstanceOf(OffscreenCanvas);
                    });
            });
        });

        describe('Canvas.getCanvasElement()', () => {
            it ('Should return promise of HTMLCanvasElement', () => {
                return instance.getCanvasElement()
                    .then(canvas => {
                        expect(canvas).toBeInstanceOf(HTMLCanvasElement);
                    });
            });
        });

        describe('Canvas.getOffscreenCanvas()', () => {
            it ('Should return promise of OffscreenCanvas', () => {
                return instance.getOffscreenCanvas()
                    .then(canvas => {
                        expect(canvas).toBeInstanceOf(OffscreenCanvas);
                    });
            });
        });

        describe('Canvas.getImageElement()', () => {
            it ('Should return promise of HTMLImageElement', () => {
                return instance.getImageElement()
                    .then(canvas => {
                        expect(canvas).toBeInstanceOf(HTMLImageElement);
                    });
            });
        });

        describe('Canvas.getBlob()', () => {
            it ('Should return promise of image Blob', () => {
                return instance.getBlob('image/png')
                    .then(blob => {
                        expect(blob).toBeInstanceOf(Blob);
                        expect(blob.type).toBe('image/png');
                    });
            });
        });

        describe('Canvas.commit()', () => {
            it ('Should return promise of self', () => {
                return instance.commit()
                    .then(instance2 => expect(instance2).toBe(instance));
            });
        });
    });
});