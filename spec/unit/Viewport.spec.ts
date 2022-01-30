import {Viewport} from "../../src";

describe('Viewport', () => {
    let viewport: Viewport;

    beforeEach(() => {
        viewport = new Viewport(0, 0, 99, 49);
    });

    ['x1', 'y1', 'x2', 'y2'].forEach(prop => {
        describe(`Viewport.${prop}`, () => {
            it ('should be number', () => {
                // @ts-ignore
                expect(typeof viewport[prop]).toBe('number');
            });
        });
    });

    describe('Viewport.getWidth', () => {
        it ('should return viewport width', () => {
            viewport.x1 = 50.5;
            viewport.x2 = 69;
            expect(viewport.getWidth()).toBe(19.5);
        });
    });

    describe('Viewport.getHeight', () => {
        it ('should return viewport height', () => {
            viewport.y1 = -350;
            viewport.y2 = -320.5;
            expect(viewport.getHeight()).toBe(30.5);
        });
    });

    describe('Viewport.getArea', () => {
        it ('should return viewport area', () => {
            viewport.x1 = 0;
            viewport.x2 = 99;
            viewport.y1 = 0;
            viewport.y2 = 49;
            expect(viewport.getArea()).toBe(5000);
        });
    });

    describe('Viewport.expand', () => {
        it ('should expand viewport to contain given point', () => {
            viewport.x1 = 0;
            viewport.y1 = 0;
            viewport.x2 = 1;
            viewport.y2 = 1;
            viewport.expand(-10, -15);
            viewport.expand(15, 25);
            expect(viewport.x1).toBe(-10);
            expect(viewport.y1).toBe(-15);
            expect(viewport.x2).toBe(15);
            expect(viewport.y2).toBe(25);
        });
    });

    describe('Viewport.clone', () => {
        it ('should return new instance of viewport with identical bounds', () => {
            viewport.x1 = 900;
            viewport.y1 = -340;
            viewport.x2 = 980;
            viewport.y2 = -200;
            const clone = viewport.clone();
            expect(clone).toBeInstanceOf(Viewport);
            expect(clone).not.toBe(viewport);
            expect(clone.x1).toBe(viewport.x1);
            expect(clone.y1).toBe(viewport.y1);
            expect(clone.x2).toBe(viewport.x2);
            expect(clone.y2).toBe(viewport.y2);
        });
    });

    describe('Viewport.fixBounds', () => {
        it ('should round viewport bounds to integer values', () => {
            viewport.x1 = 0.75;
            viewport.y1 = 0.25;
            viewport.x2 = 1.75;
            viewport.y2 = 1.25;
            viewport.fixBounds();
            expect(viewport.x1).toBe(0);
            expect(viewport.y1).toBe(-1);
            expect(viewport.x2).toBe(2);
            expect(viewport.y2).toBe(1);
        });
    });

    describe('Viewport.scale', () => {
        it ('should scale viewport bounds to given scale', () => {
            viewport.x1 = 0.5;
            viewport.y1 = 1.5;
            viewport.x2 = 2;
            viewport.y2 = 2;
            viewport.scale(2);
            expect(viewport.x1).toBe(1);
            expect(viewport.y1).toBe(3);
            expect(viewport.x2).toBe(4);
            expect(viewport.y2).toBe(4);
        });
    });

    describe('Viewport.reset', () => {
        it ('should reset viewport origin, keeping dimensions', () => {
            viewport.x1 = 100;
            viewport.y1 = 100;
            viewport.x2 = 199;
            viewport.y2 = 299;
            const width = viewport.getWidth();
            const height = viewport.getHeight();
            viewport.reset();
            expect(viewport.x1).toBe(0);
            expect(viewport.y1).toBe(0);
            expect(viewport.getWidth()).toBe(width);
            expect(viewport.getHeight()).toBe(height);
        });
    });

    describe('Viewport.offset', () => {
        it ('should add given offset to viewport bounds', () => {
            viewport.x1 = 0;
            viewport.y1 = 0;
            viewport.x2 = 100;
            viewport.y2 = 100;
            viewport.offset(10, 100);
            expect(viewport.x1).toBe(10);
            expect(viewport.y1).toBe(100);
            expect(viewport.x2).toBe(110);
            expect(viewport.y2).toBe(200);
        });
    });
});