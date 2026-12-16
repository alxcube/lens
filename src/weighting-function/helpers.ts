/* eslint-disable no-loss-of-precision -- coefficients copied verbatim from IM resize.c */
/**
 * Internal math helpers for weighting functions, ported from ImageMagick 7.1.2
 * MagickCore/resize.c. Not part of the public API.
 *
 * @internal
 * @module
 */

/**
 * ImageMagick MagickEpsilon.
 *
 * @internal
 */
const MAGICK_EPSILON = 1.0e-12;

/**
 * Return 1/x, or +-1/MagickEpsilon when x is too small (ImageMagick
 * MagickSafeReciprocal()).
 *
 * @internal
 * @param x
 */
export function magickSafeReciprocal(x: number): number {
  const sign = x < 0 ? -1 : 1;
  if (sign * x >= MAGICK_EPSILON) {
    return 1 / x;
  }
  return sign / MAGICK_EPSILON;
}

/**
 * Zeroth order modified Bessel function of the first kind (IM resize.c I0()).
 * Series sum until the term drops to MagickEpsilon.
 *
 * @internal
 * @param x
 */
export function besselI0(x: number): number {
  let sum = 1.0;
  const y = (x * x) / 4.0;
  let t = y;
  for (let i = 2; t > MAGICK_EPSILON; i++) {
    sum += t;
    t *= y / (i * i);
  }
  return sum;
}

// IM resize.c J1(): rational approximation of J1(x)/x for |x| < 8.
const J1_P = [
  0.581199354001606143928050809e21, -0.6672106568924916298020941484e20,
  0.2316433580634002297931815435e19, -0.3588817569910106050743641413e17,
  0.2908795263834775409737601689e15, -0.1322983480332126453125473247e13,
  0.3413234182301700539091292655e10, -0.4695753530642995859767162166e7,
  0.270112271089232341485679099e4,
];
const J1_Q = [
  0.11623987080032122878585294e22, 0.1185770712190320999837113348e20,
  0.6092061398917521746105196863e17, 0.2081661221307607351240184229e15,
  0.5243710262167649715406728642e12, 0.1013863514358673989967045588e10,
  0.1501793594998585505921097578e7, 0.1606931573481487801970916749e4, 0.1e1,
];

// IM resize.c P1() and Q1(): asymptotic expansion terms for |x| >= 8.
const P1_P = [
  0.352246649133679798341724373e5, 0.62758845247161281269005675e5,
  0.313539631109159574238669888e5, 0.49854832060594338434500455e4,
  0.2111529182853962382105718e3, 0.12571716929145341558495e1,
];
const P1_Q = [
  0.352246649133679798068390431e5, 0.626943469593560511888833731e5,
  0.312404063819041039923015703e5, 0.4930396490181088979386097e4,
  0.2030775189134759322293574e3, 0.1e1,
];
const Q1_P = [
  0.3511751914303552822533318e3, 0.7210391804904475039280863e3,
  0.4259873011654442389886993e3, 0.831898957673850827325226e2,
  0.45681716295512267064405e1, 0.3532840052740123642735e-1,
];
const Q1_Q = [
  0.74917374171809127714519505e4, 0.154141773392650970499848051e5,
  0.91522317015169922705904727e4, 0.18111867005523513506724158e4,
  0.1038187585462133728776636e3, 0.1e1,
];

/**
 * IM resize.c J1().
 *
 * @param x
 */
function j1(x: number): number {
  let p = J1_P[8];
  let q = J1_Q[8];
  for (let i = 7; i >= 0; i--) {
    p = p * x * x + J1_P[i];
    q = q * x * x + J1_Q[i];
  }
  return p / q;
}

/**
 * IM resize.c P1() / Q1(): same evaluation with different coefficients.
 *
 * @param x
 * @param P
 * @param Q
 */
function asymptotic(x: number, P: number[], Q: number[]): number {
  let p = P[5];
  let q = Q[5];
  for (let i = 4; i >= 0; i--) {
    p = p * (8.0 / x) * (8.0 / x) + P[i];
    q = q * (8.0 / x) * (8.0 / x) + Q[i];
  }
  return p / q;
}

const SQRT1_2 = 1.0 / Math.sqrt(2.0);

/**
 * Bessel function of the first kind of order one, J1(x) (IM resize.c
 * BesselOrderOne()). Rational approximation for |x| < 8, asymptotic expansion
 * (Hart, Computer Approximations, 1968) beyond.
 *
 * @internal
 * @param x
 */
export function besselOrderOne(x: number): number {
  if (x === 0.0) {
    return 0.0;
  }
  const p = x;
  if (x < 0.0) {
    x = -x;
  }
  if (x < 8.0) {
    return p * j1(x);
  }
  const sin = Math.sin(x);
  const cos = Math.cos(x);
  let q =
    Math.sqrt(2.0 / (Math.PI * x)) *
    (asymptotic(x, P1_P, P1_Q) * (SQRT1_2 * (sin - cos)) -
      (8.0 / x) * asymptotic(x, Q1_P, Q1_Q) * (-SQRT1_2 * (sin + cos)));
  if (p < 0.0) {
    q = -q;
  }
  return q;
}
