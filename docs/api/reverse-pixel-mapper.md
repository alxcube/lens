# Reverse Pixel Mapper API

## ReversePixelMapper interface

The interface of every distortion: it maps result image coordinates to source image coordinates
([reverse pixel mapping](/guide/basic-concepts/reverse-pixel-mapping)). Each built-in distortion is a class that
implements it (`Affine`, `Arc`, `Perspective`, `Polynomial`, `BilinearForward`, `Barrel`, `Polar`, `DePolar`,
`Cylinder2Plane`, `Plane2Cylinder`, `Shepards`, and the table mapper [`GridMapper`](/api/grid-mapper)). Implement it to write your own distortion, and pass the instance to
[distort()](/api/distortion-api#distort).

With [`backend: "gpu"`](/api/distortion-api#backend-1), the built-in classes run on the GPU. Your own mapper, or a
subclass of a built-in one, runs on CPU (`fallbackReason: "unsupported-mapper"`): the GPU only has code for the
built-in classes.

```ts
interface ReversePixelMapper {
  reverseMap(x: number, y: number): Point;
  getValidity(x: number, y: number, scaling: number): number;
}
```

### Methods

#### reverseMap()

- Params: `x: number`, `y: number` - result image point coordinates.
- Returns: `Point` - source image point coordinates, a [Point](/api/types#point).

Returns the source image point for a result (destination, distorted) image point.

---

#### getValidity()

- Params:
  - `x: number`, `y: number` - result image point coordinates.
  - `scaling: number` - the [supersampling](/api/distortion-api#outputscaling) factor, for mappers whose
    anti-aliased band should stay one output pixel wide.
- Returns: `number`

Returns how valid the mapping is at this point. `1` (or more) is valid. At `0` or below, the mapping is invalid and
the pixel gets the matte color. Between `0` and `1`, the resampled color and the matte color are blended by validity,
each weighted by its alpha (as ImageMagick does), so a transparent matte color only lowers alpha. Most distortions
always return `1`.

### Type guard

`isReversePixelMapper()` checks if a value is a `ReversePixelMapper`, and can be used as a type guard.

## ReversePixelMapperFactory interface

Creates a `ReversePixelMapper` from distortion arguments. Every distortion name is a factory registered in the
[ReversePixelMapperFactoriesPool](#reversepixelmapperfactoriespool-type).

```ts
interface ReversePixelMapperFactory<T extends number[] = number[]> {
  create(args: T, viewport: Viewport): ReversePixelMapper;
}
```

### Methods

#### create()

- Params:
  - `args: T` - the distortion arguments.
  - `viewport: Viewport` - the source image [viewport](/api/viewport), with `imageViewportOffset` applied. Used for
    defaults that depend on the image size or position, such as a default centre.

Creates the `ReversePixelMapper`. Throws `InvalidArgumentsLength` or `InvalidArgument` for invalid arguments.

## ReversePixelMapperFactoriesPool type

[Pool](/api/pool) of `ReversePixelMapperFactory` instances. Its keys are the [Distortion](/api/distortion) enum
values: the distortion names you pass to `distort()`. To add a distortion by name, add its factory to the pool
(`serviceContainer.resolve("ReversePixelMapperFactoriesPool")`) and extend the key map by declaration merging for type
checking.

```ts
interface ReversePixelMapperFactoriesPoolKeyMap {
  [Distortion.ARC]: ArcFactory;
  [Distortion.AFFINE]: AffineFactory;
  [Distortion.AFFINE_PROJECTION]: AffineProjectionFactory;
  [Distortion.PERSPECTIVE]: PerspectiveFactory;
  [Distortion.PERSPECTIVE_PROJECTION]: PerspectiveProjectionFactory;
  [Distortion.POLYNOMIAL]: PolynomialFactory;
  [Distortion.SCALE_ROTATE_TRANSLATE]: ScaleRotateTranslateFactory;
  [Distortion.SRT]: ScaleRotateTranslateFactory;
  [Distortion.RIGID_AFFINE]: RigidAffineFactory;
  [Distortion.BILINEAR_FORWARD]: BilinearForwardFactory;
  [Distortion.BILINEAR_REVERSE]: BilinearReverseFactory;
  [Distortion.BARREL]: BarrelFactory;
  [Distortion.BARREL_INVERSE]: BarrelInverseFactory;
  [Distortion.POLAR]: PolarFactory;
  [Distortion.DE_POLAR]: DePolarFactory;
  [Distortion.CYLINDER_TO_PLANE]: Cylinder2PlaneFactory;
  [Distortion.PLANE_TO_CYLINDER]: Plane2CylinderFactory;
  [Distortion.SHEPARDS]: ShepardsFactory;
  [key: string]: ReversePixelMapperFactory;
}

type ReversePixelMapperFactoriesPool = Pool<
  ReversePixelMapperFactory,
  ReversePixelMapperFactoriesPoolKeyMap
>;
```

## BestFitReversePixelMapper interface

Extends `ReversePixelMapper` with
[best-fit viewport](/guide/basic-concepts/virtual-viewport#calculating-best-fit-viewport) calculation.

```ts
interface BestFitReversePixelMapper extends ReversePixelMapper {
  readonly forceBestFit?: boolean;
  readonly skipSourceOffsetCorrection?: boolean;
  getBestFitViewport(viewport: Viewport): Viewport;
}
```

### Properties

#### forceBestFit

- Type: `boolean`

Optional. When `true`, the best-fit viewport is used even without the `viewport` option, unless a custom viewport is
given. `Arc` sets it.

---

#### skipSourceOffsetCorrection

- Type: `boolean`

Optional. When `true`, the [source offset](/guide/basic-concepts/virtual-viewport#source-image-offset) is never
subtracted from the mapped coordinates, even with a best fit. `Arc` sets it, as ImageMagick never subtracts the
offset for Arc.

### Methods

#### getBestFitViewport()

- Param: `viewport: Viewport` - source image [Viewport](/api/viewport)
- Returns: `Viewport`

Returns the best-fit viewport of the result for the given source image viewport.

### Type guard

`isBestFitReversePixelMapper()` checks if a value is a `BestFitReversePixelMapper`, and can be used as a type guard.
`isBestFitInEffect(mapper, viewport)` tells whether a distortion with this mapper and `viewport` option uses its best
fit, and `isSourceOffsetCorrected(mapper, viewport)` whether the source offset is subtracted from the lookup.

## EwaReversePixelMapper interface

Extends `ReversePixelMapper` with the partial derivatives needed for
[EWA resampling](/guide/basic-concepts/pixel-color-lookup#elliptical-weighted-average-ewa). EWA resampling (the
default) requires it.

```ts
type PartialDerivatives = [number, number, number, number];

interface EwaReversePixelMapper extends ReversePixelMapper {
  readonly isConstantPartialDerivatives: boolean;
  getPartialDerivatives(x: number, y: number): PartialDerivatives;
}
```

### Properties

#### isConstantPartialDerivatives

- Type: `boolean`

`true` if the partial derivatives are the same at every point (e.g. Affine). The EWA resampler then calls
`getPartialDerivatives()` only once.

### Methods

#### getPartialDerivatives()

- Params: `x: number`, `y: number` - result image point coordinates.
- Returns: `PartialDerivatives` - array of 4 numbers.

Returns the partial derivatives of the reverse mapping at this point, `[du/dx, du/dy, dv/dx, dv/dy]` (ImageMagick's
`dux`, `duy`, `dvx`, `dvy`). They define the EWA ellipse.

### Type guard

`isEwaReversePixelMapper()` checks if a value is an `EwaReversePixelMapper`, and can be used as a type guard.

## OutputViewportAwareReversePixelMapper interface

Extends `ReversePixelMapper` for mappers that depend on the output viewport. Lens calls `setOutputViewport()` with
the resolved output viewport (before supersampling) before processing pixels. `DePolar` implements it.

```ts
interface OutputViewportAwareReversePixelMapper extends ReversePixelMapper {
  setOutputViewport(viewport: Viewport): void;
}
```

`isOutputViewportAwareReversePixelMapper()` checks if a value implements it, and can be used as a type guard.
