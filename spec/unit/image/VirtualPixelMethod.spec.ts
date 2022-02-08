import {VirtualPixelMethod} from "../../../src";

describe('VirtualPixelMethod enum', () => {
    it ('Should be object', () => {
        expect(typeof VirtualPixelMethod).toBe('object');
    });

    it ('Should contain constants with specified values', () => {
        expect(VirtualPixelMethod.BACKGROUND).toBe(1);
        expect(VirtualPixelMethod.DITHER).toBe(2);
        expect(VirtualPixelMethod.EDGE).toBe(3);
        expect(VirtualPixelMethod.MIRROR).toBe(4);
        expect(VirtualPixelMethod.RANDOM).toBe(5);
        expect(VirtualPixelMethod.TILE).toBe(6);
        expect(VirtualPixelMethod.TRANSPARENT).toBe(7);
        expect(VirtualPixelMethod.BLACK).toBe(9);
        expect(VirtualPixelMethod.GRAY).toBe(10);
        expect(VirtualPixelMethod.WHITE).toBe(11);
        expect(VirtualPixelMethod.HORIZONTAL_TILE).toBe(12);
        expect(VirtualPixelMethod.VERTICAL_TILE).toBe(13);
        expect(VirtualPixelMethod.HORIZONTAL_TILE_EDGE).toBe(14);
        expect(VirtualPixelMethod.VERTICAL_TILE_EDGE).toBe(15);
        expect(VirtualPixelMethod.CHECKER_TILE).toBe(16);
    });
});