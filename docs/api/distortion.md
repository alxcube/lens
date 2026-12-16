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
