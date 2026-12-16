/**
 * Names of built-in distortions.
 */
export enum Distortion {
  /**
   * Affine distortion using control points. Arguments are sets of control points mappings:
   * [u0, v0, x0, y0, ..., uN, vN, xN, yN], where u*, v* are source image coords, x*, y* are destination image coords.
   */
  AFFINE = "Affine",

  /**
   * Affine distortion using forward affine matrix. Arguments are affine matrix coefficients: [sx, ry, rx, sy, tx, ty].
   * *IMPORTANT NOTE: Arguments order differs from Affine.fromForwardMatrix arguments order which is
   * [sx, rx, tx, ry, sy, ty]*
   */
  AFFINE_PROJECTION = "AffineProjection",

  /**
   * Perspective distortion using control points. Arguments are sets of control points mappings:
   * [u0, v0, x0, y0, ..., uN, vN, xN, yN], where u*, v* are source image coords, x*, y* are destination image coords.
   */
  PERSPECTIVE = "Perspective",

  /**
   * Perspective distortion using forward perspective matrix.
   * Arguments are perspective matrix coefficients: [sx, ry, tx, rx, sy, ty, px, py].
   */
  PERSPECTIVE_PROJECTION = "PerspectiveProjection",

  /**
   * Arc distortion. Arguments are: [arcAngle, rotation, outerRadius, innerRadius].
   * All arguments except arcAngle are optional.
   */
  ARC = "Arc",

  /**
   * Polynomial distortion. Arguments: [order, u0, v0, x0, y0, ..., uN, vN, xN, yN].
   * First argument is polynomial order, rest arguments are control points.
   */
  POLYNOMIAL = "Polynomial",

  /**
   * ScaleRotateTranslate (SRT) distortion, an affine distortion given as centre, scale, angle and translation.
   * Arguments (1 to 7): [angle], [scale, angle], [x, y, angle], [x, y, scale, angle],
   * [x, y, scaleX, scaleY, angle], [x, y, scale, angle, newX, newY] or
   * [x, y, scaleX, scaleY, angle, newX, newY]. The centre (x, y) defaults to the source image centre.
   */
  SCALE_ROTATE_TRANSLATE = "ScaleRotateTranslate",

  /**
   * Alias of {@link Distortion.SCALE_ROTATE_TRANSLATE}, as ImageMagick accepts `-distort SRT`. Same arguments.
   */
  SRT = "SRT",

  /**
   * Rigid affine distortion (scale, rotation and translation, no shear) fitted to control points.
   * Arguments are sets of control points mappings: [u0, v0, x0, y0, ..., uN, vN, xN, yN] (at least 2 points),
   * where u*, v* are source image coords, x*, y* are destination image coords.
   */
  RIGID_AFFINE = "RigidAffine",

  /**
   * Bilinear distortion fitted to control points, mapping source to destination: straight source lines parallel to
   * the axes stay straight. Arguments are sets of control points mappings: [u0, v0, x0, y0, ..., uN, vN, xN, yN]
   * (at least 4 points; with 1 to 3 points it falls back to Affine), where u*, v* are source image coords,
   * x*, y* are destination image coords. Destination pixels with no solution get the matte color.
   */
  BILINEAR_FORWARD = "BilinearForward",

  /**
   * Bilinear distortion fitted to control points, mapping destination to source (a polynomial of order 1.5):
   * straight destination lines parallel to the axes stay straight. Arguments are sets of control points mappings:
   * [u0, v0, x0, y0, ..., uN, vN, xN, yN] (at least 4 points; with 1 to 3 points it falls back to Affine),
   * where u*, v* are source image coords, x*, y* are destination image coords.
   */
  BILINEAR_REVERSE = "BilinearReverse",

  /**
   * Barrel distortion (lens barrel / pincushion correction), a radial polynomial about a centre:
   * Rs = (A*Rd^3 + B*Rd^2 + C*Rd + D) * Rd, with radii normalised to half the smaller source image side.
   * Arguments: [A, B, C], [A, B, C, D], [A, B, C, X, Y], [A, B, C, D, X, Y],
   * [Ax, Bx, Cx, Dx, Ay, By, Cy, Dy] or [Ax, Bx, Cx, Dx, Ay, By, Cy, Dy, X, Y].
   * D defaults to 1 - (A + B + C); the centre (X, Y) defaults to the source image centre.
   */
  BARREL = "Barrel",

  /**
   * Inverse Barrel distortion: Rs = Rd / (A*Rd^3 + B*Rd^2 + C*Rd + D). Same arguments as {@link Distortion.BARREL}.
   */
  BARREL_INVERSE = "BarrelInverse",

  /**
   * Polar distortion (Cartesian to polar view): source rows become rings around a centre, source columns become
   * angles. Arguments (0 to 6, not 3): [Rmax, Rmin, centerX, centerY, startAngle, endAngle]. Rmax 0 (default) is the
   * distance to the closest image edge, -1 the distance to the furthest corner; Rmin defaults to 0; the centre
   * defaults to the source image centre; angles are in degrees from downward, default -180 to 180.
   */
  POLAR = "Polar",

  /**
   * DePolar distortion (polar to Cartesian view), the reverse of {@link Distortion.POLAR}: rings around a centre
   * become destination rows, angles become destination columns. Same arguments as {@link Distortion.POLAR}.
   */
  DE_POLAR = "DePolar",

  /**
   * Cylinder2Plane distortion: projects an image wrapped around a cylinder onto the plane touching it at the image
   * centre (panorama or label correction). Arguments: [fovAngle], the field of view across the image width in
   * degrees, greater than 0 and at most 160. Extra arguments are ignored, as in ImageMagick.
   */
  CYLINDER_TO_PLANE = "Cylinder2Plane",

  /**
   * Plane2Cylinder distortion, the reverse of {@link Distortion.CYLINDER_TO_PLANE}: projects a flat image onto a
   * cylinder touching it at the image centre, then unrolls it. Destination pixels behind the horizon get the matte
   * color. Same arguments as {@link Distortion.CYLINDER_TO_PLANE}.
   */
  PLANE_TO_CYLINDER = "Plane2Cylinder",

  /**
   * Shepards distortion (inverse distance weighted displacement): each control point moves the image around it,
   * blended by inverse distance. Arguments are sets of control points mappings: [u0, v0, x0, y0, ..., uN, vN, xN, yN]
   * (at least 1 point), where u*, v* are source image coords, x*, y* are destination image coords. The weighting power
   * is 2; for another power (ImageMagick `-define shepards:power`), pass `new Shepards(controlPoints, power)` to
   * `distort()` instead of the distortion name.
   */
  SHEPARDS = "Shepards",
}
