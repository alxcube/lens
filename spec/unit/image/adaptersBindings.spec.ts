import {Canvas, NotFound} from "../../../src";
import {bindImageAdapterFactory, resolveImageAdapterForResource, unbindImageAdapterFactory} from "../../../src/image/adaptersBindings";

describe('Image adapters container', () => {
    it ('Should resolve image adapter by it\'s resource constructor', () => {
        const factory = (canvas: OffscreenCanvas): Canvas => Canvas.createFromImage(canvas);
        bindImageAdapterFactory(OffscreenCanvas, factory);
        const canvas = new OffscreenCanvas(1, 1);
        const adapter = resolveImageAdapterForResource<Canvas>(canvas);
        expect(adapter).toBeInstanceOf(Canvas);
        unbindImageAdapterFactory(OffscreenCanvas);
    });

    it ('Should resolve image adapter for derived classes by it\'s resource constructor', () => {
        const factory = (canvas: OffscreenCanvas): Canvas => Canvas.createFromImage(canvas);
        bindImageAdapterFactory(OffscreenCanvas, factory);
        const CustomOffscreenCanvas = class extends OffscreenCanvas {};
        const canvas = new CustomOffscreenCanvas(1, 1);
        const adapter = resolveImageAdapterForResource<Canvas>(canvas);
        expect(adapter).toBeInstanceOf(Canvas);
        unbindImageAdapterFactory(OffscreenCanvas);
    });

    it ('Should throw NotFound when there is no binding for given object constructor', () => {
        unbindImageAdapterFactory(OffscreenCanvas);
        const canvas = new OffscreenCanvas(1, 1);
        expect(() => resolveImageAdapterForResource(canvas)).toThrowError(NotFound);
    });
});