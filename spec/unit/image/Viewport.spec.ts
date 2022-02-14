import {isViewportLiteral, Viewport} from "../../../src";

describe('isViewportLiteral() function', () => {
    it ('Should check if given object matches viewport literal', () => {
        expect(isViewportLiteral({x1: 0, y1: 0, x2: 1, y2: 1})).toBeTrue();
        expect(isViewportLiteral({width: 1, height: 1, x: 1, y: 1})).toBeTrue();
        expect(isViewportLiteral({width: 1, height: 1, y: 1})).toBeTrue();
        expect(isViewportLiteral({width: 1, height: 1, x: 1})).toBeTrue();
        expect(isViewportLiteral({width: 1, height: 1})).toBeTrue();

        expect(isViewportLiteral({y1: 0, x2: 1, y2: 1})).toBeFalse();
        expect(isViewportLiteral({x1: 0, x2: 1, y2: 1})).toBeFalse();
        expect(isViewportLiteral({x1: 0, y1: 0, y2: 1})).toBeFalse();
        expect(isViewportLiteral({x1: 0, y1: 0, x2: 1})).toBeFalse();
        expect(isViewportLiteral({x1: '0', y1: '0', x2: '1', y2: '1'})).toBeFalse();
        expect(isViewportLiteral({x: 1, y: 1})).toBeFalse();
        expect(isViewportLiteral({width: '1', height: '1', x: 1, y: 1})).toBeFalse();
        expect(isViewportLiteral({width: 1, height: 1, x: '1', y: '1'})).toBeFalse();
        expect(isViewportLiteral(null)).toBeFalse();
    });
});

describe('Viewport class', () => {
    let viewport: Viewport;

    beforeEach(() => {
        viewport = new Viewport(0, 0, 99, 49);
    });

    describe('Viewport.fromLiteral() static method', () => {
        it ('Should create Viewport instance using viewport literal', () => {
            let instance = Viewport.fromLiteral({x1: 0, y1: 0, x2: 99, y2: 99});
            expect(instance).toBeInstanceOf(Viewport);
            expect(instance.x1).toBe(0);
            expect(instance.y1).toBe(0);
            expect(instance.x2).toBe(99);
            expect(instance.y2).toBe(99);

            instance = Viewport.fromLiteral({width: 50, height: 50});
            expect(instance).toBeInstanceOf(Viewport);
            expect(instance.x1).toBe(0);
            expect(instance.y1).toBe(0);
            expect(instance.x2).toBe(49);
            expect(instance.y2).toBe(49);

            instance = Viewport.fromLiteral({width: 50, height: 50, x: 100, y: 100});
            expect(instance).toBeInstanceOf(Viewport);
            expect(instance.x1).toBe(100);
            expect(instance.y1).toBe(100);
            expect(instance.x2).toBe(149);
            expect(instance.y2).toBe(149);

            instance = Viewport.fromLiteral({width: 50, height: 50, y: 100});
            expect(instance).toBeInstanceOf(Viewport);
            expect(instance.x1).toBe(0);
            expect(instance.y1).toBe(100);
            expect(instance.x2).toBe(49);
            expect(instance.y2).toBe(149);

            instance = Viewport.fromLiteral({width: 50, height: 50, x: 100});
            expect(instance).toBeInstanceOf(Viewport);
            expect(instance.x1).toBe(100);
            expect(instance.y1).toBe(0);
            expect(instance.x2).toBe(149);
            expect(instance.y2).toBe(49);
        });
    });

    ['x1', 'y1', 'x2', 'y2'].forEach(prop => {
        describe(`Viewport.${prop}`, () => {
            it ('Should be number', () => {
                // @ts-ignore
                expect(typeof viewport[prop]).toBe('number');
            });
        });
    });

    describe('Viewport.getWidth()', () => {
        it ('Should return viewport width', () => {
            viewport.x1 = 50.5;
            viewport.x2 = 69;
            expect(viewport.getWidth()).toBe(19.5);
        });
    });

    describe('Viewport.getHeight()', () => {
        it ('Should return viewport height', () => {
            viewport.y1 = -350;
            viewport.y2 = -320.5;
            expect(viewport.getHeight()).toBe(30.5);
        });
    });

    describe('Viewport.getArea()', () => {
        it ('Should return viewport area', () => {
            viewport.x1 = 0;
            viewport.x2 = 99;
            viewport.y1 = 0;
            viewport.y2 = 49;
            expect(viewport.getArea()).toBe(5000);
        });
    });

    describe('Viewport.expand()', () => {
        it ('Should expand viewport to contain given point', () => {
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

    describe('Viewport.clone()', () => {
        it ('Should return new instance of viewport with identical bounds', () => {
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

    describe('Viewport.fixBounds()', () => {
        it ('Should round viewport bounds to integer values', () => {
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

    describe('Viewport.scale()', () => {
        it ('Should scale viewport bounds to given scale', () => {
            viewport.x1 = 0.5;
            viewport.y1 = 1.5;
            viewport.x2 = 2;
            viewport.y2 = 2;
            viewport.scale(2);
            expect(viewport.getWidth()).toBe(5);
            expect(viewport.getHeight()).toBe(3);
        });
    });

    describe('Viewport.reset()', () => {
        it ('Should reset viewport origin, keeping dimensions', () => {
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

    describe('Viewport.offset()', () => {
        it ('Should add given offset to viewport bounds', () => {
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