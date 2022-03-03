<template>
<VContainer>
  <h1 class="mb-4">EWA Resampling and Filters</h1>

  <p>
    Once you know where a destination pixel 'hits' the source image, you need to determine
    the color to make the destination pixel, using the pixels near the 'hit' point in the
    source image.
  </p>

  <p>
    Normally the <code>distort()</code> function will use the Area Resampling method EWA
    (Elliptical Weighted Average) to average out a larger area of the source image to work
    out the right color for this pixel.
  </p>

  <p>
    You can change the filter using by EWA resampling using the
    <code><var>filter</var></code> option to use one of built-in presets (<code><var>FilterName</var></code>),
    or even set your own filter object that implements <code><var>ResampleFilter</var></code> interface using
    the same <code><var>filter</var></code> option.
  </p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      import {distort, Distortion, FilterName} from '@alxcube/lens';

      // ...

      distort(img, Distortion.AFFINE, args, {
        filter: FilterName.ROBIDOUX_SHARP
      }).then(result => {/* ... */});
    </pre>
  </VueCodeHighlight>

  <p>At the moment Lens supports following filter presets:</p>

  <ul>
    <li>
      <code><var>FilterName.ROBIDOUX</var></code>: <a href="https://www.imagemagick.org/Usage/filter/#robidoux" target="_blank">
      Robidoux Cylindrical Filter</a>
    </li>

    <li>
      <code><var>FilterName.ROBIDOUX_SHARP</var></code>: <a href="https://www.imagemagick.org/Usage/filter/#robidoux_sharp" target="_blank">
      Robidoux Sharp Cylindrical Filter</a>
    </li>
  </ul>

  <p class="mt-4">
    If you are interested in deeper understanding of filters, you can find much more
    detailed info at <a href="https://www.imagemagick.org/Usage/filter/" target="_blank">ImageMagick Resampe Filters</a>
    page, especially in <a href="https://www.imagemagick.org/Usage/filter/#cylindrical" target="_blank">Cylindrical Filters</a>
    section.
  </p>

  <h3>Resampling Failure</h3>

  <p>
    In some special situations the EWA resampling Ellipse may fail to actually 'hit' any
    real pixel for it to create a weighted average. Basically the ellipse is so small, or
    so thin, that it falls completely between every pixel in the image. And without any
    pixel colors, it can not generate a color for the output image at that point.
  </p>

  <p>
    This is an extreme situation, and generally is impossible to achieve unless you are
    playing with Expert Filter Settings. But in the unlikely event that no pixels are hit,
    or the filter weights add up to zero, the resampling will fail. In that case Lens will
    fall back to using a simple direct interpolated lookup, just like you would get if you
    turn of EWA filtering (see next).
  </p>

  <p>
    If you want to check if this is happening you can use the special
    interpolation <code><var>InterpolationMethod.BACKGROUND</var></code> with a unusual background
    color so as to highlight any such resampling failures:
  </p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      import {distort, Distortion, InterpolationMethod} from '@alxcube/lens';

      // ...

      distort(img, Distortion.PERSPECTIVE, args, {
        imageInterpolationMethod: InterpolationMethod.BACKGROUND,
        imageBackgroundColor: [0, 255, 0, 255] // Green
      })
    </pre>
  </VueCodeHighlight>


  <h3>Interpolated, or Direct Color Lookup</h3>

  <p>
    You can set <code><var>resampler</var></code> option to <code>false</code> (or <code>'point'</code>) , to turn off
    filtering, and hence EWA resampling:
  </p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      distort(img, distortion, args, {
        resampler: false
      })
    </pre>
  </VueCodeHighlight>

  <p>
    When this is done Lens will switch color lookups to use fast and simpler Pixel
    Interpolation. That is it will look up a color using only a 'single point' reference
    to the source image without any 'resampling area'. The color of the resulting pixels
    will use a interpolated color based only on nearest neighbours to point.
  </p>

  <p>
    Interpolation will generally cause sever aliasing effects when any form of
    minification or downsampling of the image occurs.
  </p>

  <p>
    But it does work extremely well for images containing minimal distortions such as
    rotations, tiling, or for image enlargement (magnification or up-sampling).
    A Super Sampling technique can be combined with interpolation, to improve the results
    in areas of strong compression, minification or downsampling.
  </p>

  <hr>

  <h4 class="mt-4">Links</h4>

  <ul>
    <li>
      <a href="https://www.imagemagick.org/Usage/filter/" target="_blank">Resample Filters</a> at ImageMagick docs.
    </li>

    <li>
      <a href="https://www.imagemagick.org/Usage/distorts/#distort_ewa" target="_blank">EWA Resampling and Filters</a> at ImageMagick docs.
    </li>
  </ul>
</VContainer>
</template>

<script>
import {highlightsCode} from "@/views/examples/highlightsCode";

export default {
  name: "EwaResamplingAndFilters",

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