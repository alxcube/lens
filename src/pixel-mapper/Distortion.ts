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

  // /**
  //  * Not implemented.
  //  */
  // POLAR = "Polar", // TODO: implement
  //
  // /**
  //  * Not implemented.
  //  */
  // DE_POLAR = "DePolar", // TODO: implement
  //
  // /**
  //  * Not implemented.
  //  */
  // CYLINDER_TO_PLANE = "Cylinder2Plane", // TODO: implement
  //
  // /**
  //  * Not implemented.
  //  */
  // PLANE_TO_CYLINDER = "Plane2Cylinder", // TODO: implement
  //
  // /**
  //  * Not implemented.
  //  */
  // BARREL = "Barrel", // TODO: implement
  //
  // /**
  //  * Not implemented.
  //  */
  // BARREL_INVERSE = "BarrelInverse", // TODO: implement
  //
  // /**
  //  * Not implemented.
  //  */
  // SHEPARDS = "Shepards", // TODO: implement
}
