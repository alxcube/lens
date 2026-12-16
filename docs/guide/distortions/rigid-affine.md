# RigidAffine Distortion

RigidAffine is an [affine distortion](/guide/distortions/affine) fitted to control points that only scales, rotates and
translates the image. Unlike `Affine` it never shears the image or scales its axes differently: the shape of the
image is kept. This is also known as a similarity (or Euclidean) transform. It supports best fit viewport
calculation.

```ts
const result = await distort(image, "RigidAffine", controlPoints);
```

`controlPoints` is a flat array of control points mappings `[u0, v0, x0, y0, ..., uN, vN, xN, yN]`, as for the
[Affine](/guide/distortions/affine#affine-distortion-using-control-points) distortion: `u*, v*` is a point in the
source image and `x*, y*` is where it goes in the result.

At least 2 control points are required, and the number of arguments must be a multiple of 4. Otherwise
`InvalidArgumentsLength` is thrown.

- With 2 control points, both points are mapped exactly (this is the same as `Affine` with 2 control points).
- With more control points, Lens finds the scale, rotation and translation that fit all the points best, using least
  squares. The points may not map exactly, but the result is never sheared, even if the points would need a shear to
  fit. This makes it a good choice for aligning scans or photos by a few measured points.

Internally the fit gives 4 numbers (scale, rotation, translation x and y), converted to the coefficients of an affine
distortion. The returned `distortion` is an `Affine` instance.

See also the [RigidAffine example](/examples/rigid-affine/straighten-scan).

---

## Links

- [Rigid affine distortion](https://imagemagick.org/Usage/distorts/#rigid_affine) at ImageMagick docs.
- [Similarity transformation](<https://en.wikipedia.org/wiki/Similarity_(geometry)>) at Wikipedia.
