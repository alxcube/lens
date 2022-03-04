import {Color, ImageAdapter, InterpolationMethod, Viewport, VirtualPixelMethod} from "../../src";

export default class ImageAdapterMock implements ImageAdapter<ImageAdapterMock> {
    readonly width: number;
    readonly height: number;
    private viewport: Viewport;
    private backgroundColor: Color;
    private virtualPixelMethod: VirtualPixelMethod;
    private interpolationMethod: InterpolationMethod;

    constructor(width: number, height: number) {
        this.width = width;
        this.height = height;
        this.viewport = new Viewport(0, 0, this.width - 1, this.height - 1);
        this.backgroundColor = [0, 0, 0, 0];
        this.virtualPixelMethod = VirtualPixelMethod.TRANSPARENT;
        this.interpolationMethod = InterpolationMethod.AVERAGE;
    }

    static create(width: number, height: number): ImageAdapterMock {
        const instance = new ImageAdapterMock(width, height);
        [
            'getViewport',
            'setViewport',
            'getBackgroundColor',
            'setBackgroundColor',
            'getVirtualPixelMethod',
            'setVirtualPixelMethod',
            'getInterpolationMethod',
            'setInterpolationMethod',
            'getQuantumRange',
            'getPixelColor',
            'setPixelColor',
            'getAverageColor',
            'getBlank',
            'getInterpolatedPixelColor',
            'scale',
            'getResource'
        ].forEach(method => {
            // @ts-ignore
            instance[method] = jasmine.createSpy(method, instance[method].bind(instance)).and.callThrough();
        });
        return instance;
    }

    getViewport(): Viewport {
        return this.viewport;
    }

    setViewport(viewport: Viewport): this {
        this.viewport = viewport;
        return this;
    }

    getBackgroundColor(): Color {
        return this.backgroundColor;
    }

    setBackgroundColor(color: Color): this {
        this.backgroundColor = color;
        return this;
    }

    getVirtualPixelMethod(): VirtualPixelMethod {
        return this.virtualPixelMethod;
    }

    setVirtualPixelMethod(method: VirtualPixelMethod): this {
        this.virtualPixelMethod = method;
        return this;
    }

    getInterpolationMethod(): InterpolationMethod {
        return this.interpolationMethod;
    }

    setInterpolationMethod(method: InterpolationMethod): this {
        this.interpolationMethod = method;
        return this;
    }

    getQuantumRange(): number {
        return 255;
    }

    getPixelColor(x: number, y: number): Color {
        return [0, 0, 0, 0];
    }

    setPixelColor(x: number, y: number, color: Color): any {
        return this;
    }

    getAverageColor(): Color {
        return [0, 0, 0, 0];
    }

    getBlank(viewport: Viewport): Promise<ImageAdapterMock> {
        const newInstance = ImageAdapterMock.create(viewport.getWidth(), viewport.getHeight());
        newInstance.setViewport(viewport);
        return Promise.resolve(newInstance);
    }

    getInterpolatedPixelColor(x: number, y: number, interpolationMethod?: InterpolationMethod): Color {
        return [0, 0, 0, 0];
    }

    scale(scale: number): Promise<ImageAdapterMock> {
        const vp = this.viewport.clone();
        vp.scale(scale);
        return this.getBlank(vp);
    }

    getResource(): Promise<any> {
        return Promise.resolve(null);
    }

    commit(): Promise<ImageAdapterMock> {
        return Promise.resolve(this);
    }
}