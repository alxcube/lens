# Distortion enum

Enum of built-in distortion names.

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
}
```

## Distortion descriptions

### AFFINE

[Affine distortion using control points](/guide/distortions/affine#affine-distortion-using-control-points).

---

### AFFINE_PROJECTION

[Affine distortion using forward affine matrix](/guide/distortions/affine#affine-distortion-using-affine-matrix).

---

### PERSPECTIVE

[Perspective distortion using control points](/guide/distortions/perspective#using-control-points).

---

### PERSPECTIVE_PROJECTION

[Perspective distortion using forward perspective matrix](/guide/distortions/perspective#using-forward-mapping-perspective-matrix).

---

### ARC

[Arc distortion](/guide/distortions/arc).

---

### POLYNOMIAL

[Polynomial distortion](/guide/distortions/polynomial)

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
4 control points (1 to 3 points fall back to Affine). Result pixels with no solution get the matte color.

---

### BILINEAR_REVERSE

[BilinearReverse distortion](/guide/distortions/bilinear): bilinear equations from result to source (a polynomial of
order 1.5) fitted to at least 4 control points (1 to 3 points fall back to Affine).
