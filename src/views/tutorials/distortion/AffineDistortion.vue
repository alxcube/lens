<template>
  <VContainer tag="article">
    <h1 class="mb-4">Affine Distortion</h1>

    <p>
      Affine distortion performs scaling, rotation, translation and shearing of image
      simultaneously. It supports best fit viewport calculation for output image that will contain whole distorted image.
    </p>

    <p>Affine distortion may be performed in 2 different ways:</p>

    <h3 class="mb-3">Affine distortion using control points</h3>

    <p>Affine distortion can be performed using an array of control points mapping:</p>

    <VueCodeHighlight language="JavaScript">
      <pre>
        import {distort, Distortion} from '@alxcube/lens';

        let img; // Any supported image resource.

        const controlPoints = [
          u0, v0, x0, y0,
          /* ... */
          uN, vN, xN, yN
        ];

        distort(img, Distortion.AFFINE, controlPoints)
          .then(result => {
            // Save result
          });
      </pre>
    </VueCodeHighlight>

    <p>
      where in <code><var>controlPoints</var></code> array <code><var>u*</var></code>, <code><var>v*</var></code>
      are source image coords and
      <code><var>x*</var></code>, <code><var>y*</var></code> are destination image coords.
    </p>

    <p>Behavior of distortion differs according to number of control points.</p>

    <ul>
      <li>
        <p>If only one set (4 values) of control points given, only translation will be performed.</p>
      </li>

      <li>
        <p>
          If 2 sets (8 values) of control points given — scaling (vertical and horizontal
          simultaneously), rotation and translation can be performed.
        </p>
      </li>

      <li>
        <p>With 3 sets of control points all affine transformations became available.</p>
      </li>

      <li>
        <p>
          When more than 3 sets of control points given, Lens will use Least Squares Fitting to
          find the best '3 point' affine distortion matching all the coordinate pairs given.
          That means the source image control points may not map exactly to destination image
          control points, but a best-fit 'average' of all the points given. For example if you
          have a scan of a document, you could locate and map all 4 corners of the document for
          an affine distortion to correct for rotation and scaling of the document. In this way
          you can get a better 'average' fit based of 4 points rather than 3 points.
        </p>
      </li>
    </ul>

    <p>
      Note that while more coordinates can produce a better and more accurate distortion, if
      one coordinate pair is very bad, then the least squares fit may not produce a very
      good fit at all. Some check to eliminate 'bad coordinate pairs' may be needed.
    </p>

    <p>
      When using Control points form of an affine distortion, these control point mappings
      are mathematically transformed into 6 special numbers which represent the 'coefficients'
      of an Affine Projection.
    </p>


    <h3>Affine distortion using affine matrix</h3>

    <p>The other form of using affine distortion is by using affine matrix:</p>

    <VueCodeHighlight language="JavaScript">
      <pre>
        import {distort, Distortion} from '@alxcube/lens';

        let sx, ry, rx, sy, tx, ty; // Numeric affine coefficients
        let img; // Any supported image resource.

        distort(
          img,
          Distortion.AFFINE_PROJECTION, // Notice this constant -- this is matrix form of affine distortion
          [sx, ry, rx, sy, tx, ty]
        ).then(result => {
          // Save result
        });
      </pre>
    </VueCodeHighlight>

    <p>
      The 6 floating point arguments, <code><var>sx</var></code>, <code><var>rx</var></code>, <code><var>ry</var></code>,
      <code><var>sy</var></code>, <code><var>tx</var></code>, <code><var>ty</var></code> are the coefficients
      used for the Forward Mapping of points in the source image to the destination image.
      That is they are the mathematical values used to map a source image (u, v) to a
      destination image (x, y).
    </p>

    <p>
      These in turn form the distortion expressions: <br>
      <code>Xd = sx*Xs + ry*Ys + tx</code><br>
      <code>Yd = rx*Xs + sy*Ys + ty</code><br>
      Where <code><var>Xs</var></code>, <code><var>Ys</var></code> are source image coordinates and <code><var>Xd</var></code>,
      <code><var>Yd</var></code> are destination image
      coordinates. Internally Lens will reverse the above equations so as to do the
      appropriate Pixel Mapping to map <code><var>Xd</var></code>, <code><var>Yd</var></code> coordinates to lookup the color at
      <code><var>Xs</var></code>,
      <code><var>Ys</var></code> in the source image.
    </p>

    <p>
      If you already have these coefficients pre-calculated, then you can directly supply
      them to Lens to distort the image.
    </p>

    <hr>

    <h4 class="mt-4">Links</h4>
    <ul>
      <li>
        <a href="https://www.imagemagick.org/Usage/distorts/#affine" target="_blank">Affine distortion details</a> at
        ImageMagick docs.
      </li>

      <li>
        <a href="https://www.imagemagick.org/Usage/distorts/affine/" target="_blank">Affine transform details</a> at
        ImageMagick docs.
      </li>

      <li>
        <a href="https://en.wikipedia.org/wiki/Affine_transformation" target="_blank">Affine Transformation</a> at
        Wikipedia
      </li>

      <li>
        <a href="http://www.leptonica.org/affine.html" target="_blank">Affine transformations (and cousins)</a> at
        <a href="http://www.leptonica.org" target="_blank">http://www.leptonica.org</a>
      </li>
    </ul>
  </VContainer>
</template>

<script>
import {highlightsCode} from "@/views/examples/highlightsCode";

export default {
  name: "AffineDistortion",

  mixins: [
      highlightsCode,
  ]
}
</script>

<style scoped>
::v-deep code[class*="language"] {
  background-color: transparent!important;
}
</style>