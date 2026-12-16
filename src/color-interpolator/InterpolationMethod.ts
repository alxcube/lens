/**
 * Color interpolation methods.
 */
export enum InterpolationMethod {
  /**
   * Average 4 nearest neighbours.
   */
  AVERAGE = 1,

  /**
   * Average 9 nearest neighbours.
   */
  AVERAGE_9 = 2,

  /**
   * Average 16 nearest neighbours.
   */
  AVERAGE_16 = 3,

  /**
   * Just return background color.
   */
  BACKGROUND = 4,

  /**
   * Bilinear (triangular filter) interpolation of the 2x2 neighbourhood,
   * alpha-weighted. ImageMagick: `-interpolate Bilinear` (its default).
   */
  BILINEAR = 5,

  /**
   * Blend of the nearest 1, 2 or 4 pixels of the 2x2 neighbourhood,
   * alpha-weighted. ImageMagick: `-interpolate Blend`.
   */
  BLEND = 6,

  /**
   * Catmull-Rom (bicubic) interpolation of the 4x4 neighbourhood,
   * alpha-weighted. ImageMagick: `-interpolate Catrom`.
   */
  CATROM = 7,

  /**
   * Integer (floor) interpolation.
   */
  INTEGER = 8,

  /**
   * Triangular mesh interpolation of the 2x2 neighbourhood, alpha-weighted.
   * ImageMagick: `-interpolate Mesh`.
   */
  MESH = 9,

  /**
   * Nearest neighbour: the pixel whose center is closest (rounds the
   * coordinates, while INTEGER floors them). ImageMagick:
   * `-interpolate Nearest`.
   */
  NEAREST = 10,

  /**
   * Cubic B-spline (blurred) interpolation of the 4x4 neighbourhood,
   * alpha-weighted. ImageMagick: `-interpolate Spline`.
   */
  SPLINE = 11,
}
