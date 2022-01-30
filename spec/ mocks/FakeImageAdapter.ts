import {Color, ImageAdapterInterface, InterpolationMethod, Viewport, VirtualPixelMethod} from "../../src";

export default class FakeImageAdapter implements ImageAdapterInterface {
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

    static create(width: number, height: number): FakeImageAdapter {
        const instance = new FakeImageAdapter(width, height);
        spyOnAllFunctions(instance);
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

    getBlank(viewport: Viewport): Promise<FakeImageAdapter> {
        const newInstance = FakeImageAdapter.create(viewport.getWidth(), viewport.getHeight());
        newInstance.setViewport(viewport);
        return Promise.resolve(newInstance);
    }

    getInterpolatedPixelColor(x: number, y: number, interpolationMethod?: InterpolationMethod): Color {
        return [0, 0, 0, 0];
    }

    scale(scale: number): Promise<FakeImageAdapter> {
        const vp = this.viewport.clone();
        vp.scale(scale);
        return this.getBlank(vp);
    }

    getResource(): Promise<any> {
        return Promise.resolve(null);
    }
}