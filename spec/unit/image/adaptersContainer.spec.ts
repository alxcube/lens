import {Canvas, LensException} from "../../../src";
import {bind, resolve, unbind} from "../../../src/image/adaptersContainer";

describe('Image adapters container', () => {
    it ('Should resolve image adapter by it\'s resource constructor', () => {
        const factory = (canvas: OffscreenCanvas): Canvas => Canvas.createFromImage(canvas);
        bind(OffscreenCanvas, factory);
        const canvas = new OffscreenCanvas(1, 1);
        const adapter = resolve<Canvas>(canvas);
        expect(adapter).toBeInstanceOf(Canvas);
        unbind(OffscreenCanvas);
    });

    it ('Should resolve image adapter for derived classes by it\'s resource constructor', () => {
        const factory = (canvas: OffscreenCanvas): Canvas => Canvas.createFromImage(canvas);
        bind(OffscreenCanvas, factory);
        const CustomOffscreenCanvas = class extends OffscreenCanvas {};
        const canvas = new CustomOffscreenCanvas(1, 1);
        const adapter = resolve<Canvas>(canvas);
        expect(adapter).toBeInstanceOf(Canvas);
        unbind(OffscreenCanvas);
    });

    it ('Should throw LensException when there is no binding for given object constructor', () => {
        unbind(OffscreenCanvas);
        const canvas = new OffscreenCanvas(1, 1);
        expect(() => resolve(canvas)).toThrowError(LensException);
    });
});