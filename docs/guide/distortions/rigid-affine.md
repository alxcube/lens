# RigidAffine Distortion

RigidAffine is an [affine distortion](/guide/distortions/affine) fitted to control points that only scales, rotates and
translates the image. Unlike `Affine` it never shears the image or scales its axes differently: the shape of the
image is kept. This is also known as a similarity transform. It is a good choice for aligning scans or photos by a
few measured points.

```ts
const result = await distort(image, "RigidAffine", controlPoints);
```

| Source                                                        | `RigidAffine` with 4 control points                             |
| ------------------------------------------------------------- | --------------------------------------------------------------- |
| ![Tilted scan](/images/examples/rigid-affine/tilted-scan.jpg) | ![Straightened](/images/examples/rigid-affine/straightened.jpg) |

See the [Straightening a Scan with RigidAffine](/examples/rigid-affine/straighten-scan) example.

## Arguments

ImageMagick: `-distort RigidAffine "u0,v0 x0,y0 u1,v1 x1,y1 ..."`.

A flat array of control points `[u0, v0, x0, y0, ..., uN, vN, xN, yN]`, as for
[Affine](/guide/distortions/affine#affine-arguments): `u, v` is a point in the source image and `x, y` is where it goes
in the result.

At least 2 control points are required, and the number of arguments must be a multiple of 4. Otherwise
`InvalidArgumentsLength` is thrown.

- With 2 control points, both points are mapped exactly (this is the same as `Affine` with 2 control points).
- With more control points, Lens finds the scale, rotation and translation that fit all the points best, using least
  squares. The points may not map exactly, but the result is never sheared, even if the points would need a shear to
  fit.
- If the points can't be fitted (e.g. all of them are the same point), `TypeError` is thrown.

Internally the fit gives 4 numbers (scale, rotation, translation x and y), converted to the coefficients of an affine
distortion. The returned `distortion` is an `Affine` instance.

## Output viewport

RigidAffine supports a best-fit viewport (`viewport: "bestFit"`, ImageMagick's `+distort`) that holds the whole
result. Without it, the result has the source image's viewport.

## Resampling

Works with [EWA](/guide/cheatsheet#ewa) and [interpolated](/guide/cheatsheet#interpolated-color-lookup) resampling,
as [Affine](/guide/distortions/affine#resampling).

## Differences from ImageMagick

None known: Lens matches ImageMagick's output on the [compare suite](/guide/what-is-lens#fidelity-to-imagemagick).

---

## Links

- [`-distort` option](https://imagemagick.org/command-line-options/#distort) at ImageMagick docs (lists RigidAffine).
- [Similarity transformation](<https://en.wikipedia.org/wiki/Similarity_(geometry)>) at Wikipedia.
