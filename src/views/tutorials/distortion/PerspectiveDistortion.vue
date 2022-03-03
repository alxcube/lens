<template>
<VContainer tag="article">
  <h1 class="mb-4">Perspective Distortion</h1>

  <p>
    Perspective distortion allows to transform images in such way that some part of image
    become looking closer and the other part looking closer. In perspective distortion
    straight lines remains straight, but parallel lines may not remain parallel.
  </p>

  <p>
    The use cases of perspective distortion are e.g.
    <a href="https://en.wikipedia.org/wiki/Image_registration" target="_blank">image registration</a>,
    <a href="https://en.wikipedia.org/wiki/Perspective_control" target="_blank">perspective control</a> and others.
  </p>

  <p>Perspective distortion is defined by following equations:</p>

  <pre>
        sx*Xs + ry*Ys + tx         rx*Xs + sy*Ys + ty
  Xd = -------------------,   Yd = -------------------
        px*Xs + py*Ys + 1.0        px*Xs + py*Ys + 1.0
  </pre>

  <p>
    where <code><var>Xd</var></code>, <code><var>Yd</var></code> are destination image coords,
    <code><var>Xs</var></code>, <code><var>Ys</var></code> are source image coords and
    <code><var>sx</var></code>, <code><var>ry</var></code>, <code><var>tx</var></code>, <code><var>rx</var></code>,
    <code><var>sy</var></code>, <code><var>ty</var></code>, <code><var>px</var></code>, <code><var>py</var></code>,
    <code><var>1</var></code> are coefficients of equations that
    can be written in matrix form:
  </p>

  <table class="perspective-matrix">
    <tbody>
    <tr>
      <td>sx</td>
      <td>ry</td>
      <td>tx</td>
    </tr>
    <tr>
      <td>rx</td>
      <td>sy</td>
      <td>ty</td>
    </tr>
    <tr>
      <td>px</td>
      <td>py</td>
      <td>1</td>
    </tr>
    </tbody>
  </table>

  <p class="mt-2">
    The first 6 values of matrix is in fact the same coefficients to that of the
    <router-link :to="{name: 'tutorials.distortion.affine'}">affine matrix</router-link>,
    though they are slightly reordered to be more logical
    (in 'matrix math' terms, the first 6 elements have been diagonally transposed).
  </p>

  <p>
    The extra two arguments <code><var>px</var></code>, <code><var>py</var></code> form a scaling divisor to the whole
    distortion which
    causes the image to look smaller in the specific direction according to the values
    given, and thus giving the distorted image the perspective 'distance' effect.
    If these two values are set to zero, perspective distortion becomes equivalent to
    affine distortion.
  </p>

  <h3>Best-fit viewport</h3>

  <p>
    Perspective Distortion supports best-fit output image virtual viewport calculation to contain whole distorted image:
  </p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      distort(
        img,
        Distortion.PERSPECTIVE,
        args,
        {
          viewport: 'bestFit' // or true
        }
      )
    </pre>
  </VueCodeHighlight>


  <h3>Usage</h3>

  <p>Perspective distortion comes in two forms of usage:</p>

  <h4>Using control points</h4>

  <p>You can pass array of control points mapping as arguments:</p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      import {distort, Distortion} from '@alxcube/lens';

      let img; // Any supported image resource.

      const controlPoints = [
          u0, v0, x0, y0,
          u1, v1, x1, y1,
          u2, v2, x2, y2,
          u3, v3, x3, y3,
          /* ... */
          uN, vN, xN, yN
        ];

      distort(
        img,
        Distortion.PERSPECTIVE,
        controlPoints
      ).then(result => {
        // Save result
      });
    </pre>
  </VueCodeHighlight>

  <p>
    Here <code><var>u*</var></code>, <code><var>v*</var></code> are source image coords, <code><var>x*</var></code>,
    <code><var>y*</var></code> are corresponding destination image coords. Perspective matrix coefficients will be
    calculated from these control points.
  </p>

  <p>Perspective distortion requires at least 4 sets of control points (16 values).</p>

  <p>
    If more than 4 sets of control points are given, Least Squares method will be used to
    determine most accurate fitting for distortion.
  </p>


  <h4>Using forward mapping perspective matrix</h4>

  <p>
    You can pass array of Perspective matrix coefficients as distortion arguments for
    <code><var>Distortion.PERSPECTIVE_PROJECTION</var></code> distortion.
  </p>


  <p>
    These coefficient are (from equations above): <code>[<var>sx</var>, <var>ry</var>, <var>tx</var>, <var>rx</var>,
    <var>sy</var>, <var>ty</var>, <var>px</var>, <var>py</var>]</code>. You don't need to pass 9th coefficient,
    as it is constant 1.
  </p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      import {distort, Distortion} from '@alxcube/lens';

      let img; // Any supported image resource.

      const matrix = [sx, ry, tx, rx, sy, ty, px, py]; // Array members are floating point values

      distort(
        img,
        Distortion.PERSPECTIVE_PROJECTION, // Forward matrix form of Perspective distortion
        matrix
      ).then(result => {
        // Save result
      });
    </pre>
  </VueCodeHighlight>

  <p>Internally, this forward matrix will be inverted to get reverse pixel mapping perspective matrix.</p>


  <h3>Viewing distant horizons</h3>

  <p>
    <em>
      See <a href="https://www.imagemagick.org/Usage/distorts/#horizon" target="_blank">Viewing Distant Horizons</a>
      at ImageMagick distortions guide for examples.
    </em>
  </p>

  <p>
    If you adjust control points or forward matrix to produce vanishing point inside image
    bounds, a 'horizon' will appear, which is the line on one side of which lies image
    plane — image pixels itself and virtual pixels; and on the other side lies 'sky' —
    pixels which coords maps to infinity in the source image.
  </p>

  <p>
    The 'sky' will only appear in perspective distorted images when the resulting image
    is highly foreshortened by the distortion.
  </p>

  <p>
    These invalid pixels are transparent by default in Lens. You can change their color
    by specifying custom color at <code><var>matteColor</var></code> option:
  </p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      distort(
        img,
        Distortion.PERSPECTIVE,
        args,
        {
          matteColor: [255, 0, 0, 255] // Red
        }
      )
    </pre>
  </VueCodeHighlight>

  <p>See also <RouterLink :to="{name: 'tutorials.basic-concepts.virtual-pixels-and-matte'}">Virtual Pixels And Matte</RouterLink>.</p>

  <hr>

  <h4 class="mt-4">Links</h4>
  <ul>
    <li>
      <a href="https://www.imagemagick.org/Usage/distorts/#perspective" target="_blank">Perspective Distortion details</a>
      at ImageMagick docs.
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
  name: "PerspectiveDistortion",

  mixins: [
      highlightsCode,
  ]
}
</script>

<style scoped lang="scss">
::v-deep code[class*="language"] {
  background-color: transparent!important;
}

table.perspective-matrix {
  width: 200px;
  border: #fff 1px solid;
  border-collapse: collapse;

  td {
    border: #fff 1px solid;
    text-align: center;
  }
}
</style>