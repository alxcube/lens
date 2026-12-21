# Distortion enum

Enum of built-in distortion names. Pass a value (or the same string) to [distort()](/api/distortion-api#distort).

```ts
enum Distortion {
  AFFINE = "Affine",
  AFFINE_PROJECTION = "AffineProjection",
  PERSPECTIVE = "Perspective",
  PERSPECTIVE_PROJECTION = "PerspectiveProjection",
  ARC = "Arc",
  POLYNOMIAL = "Polynomial",
  SCALE_ROTATE_TRANSLATE = "ScaleRotateTranslate",
  SRT = "SRT",
  RIGID_AFFINE = "RigidAffine",
  BILINEAR_FORWARD = "BilinearForward",
  BILINEAR_REVERSE = "BilinearReverse",
  BARREL = "Barrel",
  BARREL_INVERSE = "BarrelInverse",
  POLAR = "Polar",
  DE_POLAR = "DePolar",
  CYLINDER_TO_PLANE = "Cylinder2Plane",
  PLANE_TO_CYLINDER = "Plane2Cylinder",
  SHEPARDS = "Shepards",
}
```

## Distortion descriptions

### AFFINE

[Affine distortion](/guide/distortions/affine#affine-arguments) fitted to control points:
`[u0, v0, x0, y0, ..., uN, vN, xN, yN]` (at least 1 point), where `u, v` are source image coordinates and `x, y` the
result coordinates.

---

### AFFINE_PROJECTION

[Affine distortion](/guide/distortions/affine#affineprojection-arguments) given as the forward affine matrix:
`[sx, rx, ry, sy, tx, ty]`.

---

### PERSPECTIVE

[Perspective distortion](/guide/distortions/perspective#perspective-arguments) fitted to at least 4 control points
(no Affine fallback with fewer, unlike ImageMagick).

---

### PERSPECTIVE_PROJECTION

[Perspective distortion](/guide/distortions/perspective#perspectiveprojection-arguments) given as the forward
perspective matrix: `[sx, ry, tx, rx, sy, ty, px, py]`.

---

### ARC

[Arc distortion](/guide/distortions/arc): curves the image into an arc or circle.
`[arcAngle, rotationAngle?, outerRadius?, innerRadius?]`.

---

### POLYNOMIAL

[Polynomial distortion](/guide/distortions/polynomial): a polynomial of order 1 to 5 (or 1.5) fitted to control
points. `[order, u0, v0, x0, y0, ..., uN, vN, xN, yN]`.

---

### SCALE_ROTATE_TRANSLATE

[ScaleRotateTranslate distortion](/guide/distortions/scale-rotate-translate): affine distortion given as centre, scale,
rotation angle and translation (1 to 7 arguments).

---

### SRT

Alias of `SCALE_ROTATE_TRANSLATE`, ImageMagick's short name (`-distort SRT`).

---

### RIGID_AFFINE

[RigidAffine distortion](/guide/distortions/rigid-affine): scale, rotation and translation (no shear) fitted to at
least 2 control points.

---

### BILINEAR_FORWARD

[BilinearForward distortion](/guide/distortions/bilinear): bilinear equations from source to result fitted to at least
4 control points (no Affine fallback with fewer, unlike ImageMagick). Result pixels with no solution get the matte color.

---

### BILINEAR_REVERSE

[BilinearReverse distortion](/guide/distortions/bilinear): bilinear equations from result to source (a polynomial of
order 1.5) fitted to at least 4 control points (no Affine fallback with fewer, unlike ImageMagick).

---

### BARREL

[Barrel distortion](/guide/distortions/barrel): radial polynomial about a centre,
`Rs = (A*Rd^3 + B*Rd^2 + C*Rd + D) * Rd`, with radii normalised to half the smaller source image side. Arguments:
`[A, B, C]`, `[A, B, C, D]`, `[A, B, C, X, Y]`, `[A, B, C, D, X, Y]`, `[Ax, Bx, Cx, Dx, Ay, By, Cy, Dy]` or
`[Ax, Bx, Cx, Dx, Ay, By, Cy, Dy, X, Y]`.

---

### BARREL_INVERSE

[BarrelInverse distortion](/guide/distortions/barrel): `Rs = Rd / (A*Rd^3 + B*Rd^2 + C*Rd + D)`. Same arguments as
`BARREL`.

---

### POLAR

[Polar distortion](/guide/distortions/polar) (Cartesian to polar view): source rows become rings around a centre,
source columns become angles. Arguments (0 to 6, not 3): `[Rmax, Rmin, CenterX, CenterY, StartAngle, EndAngle]`.
`Rmax` `0` (default) is the distance to the closest image edge, `-1` the distance to the furthest corner; the centre
defaults to the source image centre; angles are in degrees from downward, default `-180` to `180`.

---

### DE_POLAR

[DePolar distortion](/guide/distortions/polar) (polar to Cartesian view), the reverse of `POLAR`. Same arguments as
`POLAR`.

---

### CYLINDER_TO_PLANE

[Cylinder2Plane distortion](/guide/distortions/cylinder): projects an image wrapped around a cylinder onto the plane
touching it at the image centre (panorama or label correction). Arguments: `[fovAngle]`, the field of view across the
image width in degrees, greater than `0` and at most `160`. Extra arguments are ignored, as in ImageMagick.

---

### PLANE_TO_CYLINDER

[Plane2Cylinder distortion](/guide/distortions/cylinder), the reverse of `CYLINDER_TO_PLANE`: projects a flat image
onto a cylinder touching it at the image centre, then unrolls it. Result pixels behind the horizon get the matte color.
Same arguments as `CYLINDER_TO_PLANE`.

---

### SHEPARDS

[Shepards distortion](/guide/distortions/shepards) (inverse distance weighted displacement): each control point moves
the image around it, blended by inverse distance. Arguments are sets of control points mappings:
`[u0, v0, x0, y0, ..., uN, vN, xN, yN]` (at least 1 point), where `u*, v*` are source image coords, `x*, y*` are
destination image coords. The weighting power is `2`; for another power (ImageMagick `-define shepards:power`), pass
`new Shepards(controlPoints, power)` to `distort()` instead of the distortion name.
