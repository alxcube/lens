<template>
<VContainer tag="article">
  <h1 class="mb-4">Arc Distortion</h1>

  <p>
    <em>
      See <a href="https://www.imagemagick.org/Usage/distorts/#arc" target="_blank">Arc Distortion</a>
      at ImageMagick distortions guide for examples.
    </em>
  </p>

  <p>Arc distortion curves image into arc or even into full circle.</p>

  <p>
    By default it will curve the given image into a perfectly circular arc over the angle
    given, and without other arguments it will try to preserve the scaling of both the
    horizontal center-line of the image, and the image's aspect ratio, as much as possible.
  </p>

  <p>To do this it takes up to four arguments:</p>
  <ol>
    <li><code><var>arc angle</var></code></li>
    <li><code><var>rotation angle</var></code></li>
    <li><code><var>outer radius</var></code></li>
    <li><code><var>inner radius</var></code></li>
  </ol>

  <p class="mt-2">
    However only the <code><var>arc angle</var></code> is required, the other arguments are optional, and can be
    added as needed, in the sequence given.
  </p>

  <p>
    Adding the second argument <code><var>rotation angle</var></code> allows you to rotate the output image
    around the circle.
  </p>

  <p>
    When no specific radius argument has been set, the Arc distortion method takes great
    pains to try to ensure the original images scale is preserved as much as possible.
    To do this the horizontal center line of the image is set to the 'ideal radius' for the
    width and the given <code><var>arc angle</var></code> of the source image.
  </p>

  <p>
    This means that if you arc the image over a larger <code><var>arc angle</var></code>, the radius of the
    center-line used will also shrink by the same factor. As such the radius of the
    center-line will be smaller and tighter.
  </p>

  <p>
    If you set large angle over which to arc the image, the bottom edge will hit the center
    of the distortion, and beyond, which results in the lower part of the source image
    disappearing into oblivion.
  </p>

  <p>
    The third argument <code><var>outer radius</var></code> will override the 'ideal' center line radius that
    is calculated, so that the top of the image will become a circle of the radius given.
    Actual output image will be 2px larger that <code><var>outer radius</var> * 2</code> to allow anti-aliasing.
  </p>

  <p>
    The image still remains the same aspect ratio, just scaled so as to fit the circle of
    the radius requested. Remember the radius can be floating point, but the center of an
    arc will always be aligned to a pixel 'corner', so the resulting image will still be
    an even number of pixels wide.
  </p>

  <p>
    If you provide the fourth <code><var>inner radius</var></code> argument, you can get complete control of
    the width of the ring, or its 'radial height'.
  </p>

  <p>
    This will distort the radial scaling of the image, and effectively separates the radial
    scaling from the 'arc width' or angle of the resulting image. In other words the
    original image aspect ratio will no longer be preserved.
  </p>

  <p>
    You can even force it to completely fill the inside of the circle, wrapping the bottom
    edge of the input image at the center, or 'pole' of the distortion.
  </p>

  <h3>Usage example</h3>

  <VueCodeHighlight language="JavaScript">
    <pre>
      import {distort, Distortion} from '@alxcube/lens';

      let img; // Any supported image resource.

      const arcAngle = 360;
      const rotationAngle = 0;
      const outerRadius = 100;
      const innerRadius = 0;

      distort(
        img,
        Distortion.ARC,
        [arcAngle, rotationAngle, outerRadius, innerRadius]
      ).then(result => {
        // Save result
      });
    </pre>
  </VueCodeHighlight>

  <h3>Note about viewport</h3>

  <p>
    Arc distortion forces generation of best-fit viewport for resulting image regardless of
    <code><var>viewport</var></code> option. But you can override it by providing custom
    viewport:
  </p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      distort(img, Distortion.ARC, [90], {
        viewport: {x1: -10, y1: -10, x2: 10, y2: 10}
      })
    </pre>
  </VueCodeHighlight>

  <p>
    Also, arc center will be located at (0, 0), according to generated best fit virtual
    viewport. Corresponding real image point can be then found like so:
  </p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      distort(img, Distortion.ARC, args)
        .then(result => {
          const x = -result.image.getViewport().x1;
          const y = -result.image.getViewport().y1;
        });
    </pre>
  </VueCodeHighlight>

  <p>
    <em>
      See <a href="https://www.imagemagick.org/Usage/distorts/#arc_center" target="_blank">Arc Center Point Placement</a>
      at ImageMagick Arc distortion details
    </em>
  </p>

  <h3>Arc into Full Circle Rings</h3>

  <p>
    Longer images will 'Arc' distort a lot better over very large angles. For example you
    can wrap long images (like text messages) into rings.
  </p>

  <p>
    If you want to distort image into full circle, <code><var>VirtualPixelMethod.HORIZONTAL_TILE</var></code> virtual
    pixel method is recommended to use in order to hide small gap between edges:
  </p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      import {distortion, Distort, VirtualPixelMethod} from '@alxcube/lens';

      // ...

      distort(
        img,
        Distortion.ARC,
        [360],
        {
          imageVirtualPixelMethod: VirtualPixelMethod.HORIZONTAL_TILE
        }
      ).then(r => {/* ... */});
    </pre>
  </VueCodeHighlight>

  <hr>

  <h4 class="mt-4">Links</h4>

  <ul>
    <li>
      <a href="https://www.imagemagick.org/Usage/distorts/#arc" target="_blank">Arc Distortion details</a> at ImageMagick
      docs.
    </li>
  </ul>
</VContainer>
</template>

<script>
import {highlightsCode} from "@/views/examples/highlightsCode";

export default {
  name: "ArcDistortion",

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