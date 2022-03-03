<template>
<VContainer tag="article">
  <h1 class="mb-4">Virtual Viewport</h1>

  <p>
    The virtual viewport represents how the 'real' part of an image, (the part that actually
    contains color pixel data), fits in a larger context of a 'canvas'.
  </p>

  <p><code><var>Viewport</var></code> class is used to utilize virtual viewport.</p>

  <p>Virtual viewport is defined by two points:</p>

  <ul>
    <li>
      <code>(x1, y1)</code> — coords of top-left pixel in 'canvas' coordinate space.
      You also can think of it as of image's origin offset in that space.
    </li>

    <li>
      <code>(x2, y2)</code> — coords of bottom-left pixel in 'canvas' coordinate space.
    </li>
  </ul>

  <p>
    In a fresh, not distorted image these points are <code>(0, 0)</code> and
    <code>(<var>imageWidth</var> - 1, <var>imageHeight</var> - 1)</code>.
  </p>

  <p>
    Distortion functions are taking in account virtual viewport and operate with viewport
    coords, not the image coords. However, in general case these coords are same.
  </p>


  <h3>
    In the context of
    <RouterLink :to="{name: 'tutorials.basic-concepts.reverse-pixel-mapping'}">Reverse Pixel Mapping</RouterLink>
  </h3>

  <p>
    Under the hood Lens first makes new blank image and then loops through it's viewport
    coords, mapping the source image <strong>viewport</strong> coords to take color from.
  </p>

  <p>There are three ways of how we get the new image viewport coords (and thus it's size)</p>

  <h4 class="mb-2">Using source image's viewport</h4>

  <p>
    The most common way is just to take source image's viewport. It is used as default
    method and is supported by about all distortions. However, it doesn't guarantee that
    result image will contain the whole distortion result. In fact, there may be situations
    when it will be completely empty.
  </p>

  <p>Have a look at this code:</p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      import {distort, Distortion, preloadHtmlImage} from '@alxcube/lens';

      const imgUrl = 'some-image-100x100.png';

      preloadHtmlImage(imgUrl).then(img => {
        console.log(img.width, img.height); // 100, 100

        // Move image 100px to the right using Affine Distortion
        return distort(img, Distortion.AFFINE, [0, 0, 100, 0]);
      }).then(result => {
        const vp = result.image.getViewport();
        console.log(vp.x1, vp.y1, vp.x2, vp.y2); // 0, 0, 99, 99

        result.image.getImageElement().then(img => document.body.appendChild(img));
      });
    </pre>
  </VueCodeHighlight>

  <p>
    The distorted image will be empty since we moved all the pixels out of viewport
    bounds.
  </p>

  <h4 class="mb-2">Calculating 'best-fit' viewport</h4>

  <p>
    If you set <code><var>viewport</var></code> option to <code>true</code> or <code>"bestFit"</code>, Lens
    will calculate the 'best-fit' viewport, which will contain whole distorted image.
  </p>

  <p>
    Unfortunately, not all distortions supports this. If selected distortion doesn't
    support best fit viewport calculation, this option will be ignored, and source image
    viewport will be used instead.
  </p>

  <p>
    Also, some distortions may force best fit calculation regardless of <code><var>viewport</var></code> option
    value.
  </p>

  <p>Let's modify the code above to see how 'best-fit' calculation works:</p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      import {distort, Distortion, preloadHtmlImage} from '@alxcube/lens';

      const imgUrl = 'some-image-100x100.png';

      preloadHtmlImage(imgUrl).then(img => {
        console.log(img.width, img.height); // 100, 100

        // Move image 100px to the right using Affine Distortion
        return distort(img, Distortion.AFFINE, [0, 0, 100, 0], {
          viewport: true
        });
      }).then(result => {
        const vp = result.image.getViewport();
        console.log(vp.x1, vp.y1, vp.x2, vp.y2); // 100, 0, 199, 99

        result.image.getImageElement().then(img => document.body.appendChild(img));
      });
    </pre>
  </VueCodeHighlight>

  <p>
    Now if we'll look at distorted image, it will look the same as original image (well,
    almost the same, since it will be resampled).
    But if you look at viewport — you'll see that it is different.
  </p>

  <p>
    Now using that viewport offset, you can properly compose distorted image with other
    images.
  </p>

  <h4 class="mb-2">Using user-provided viewport</h4>

  <p>
    At last, you can set <code><var>viewport</var></code> option to specified viewport
    to provide custom viewport for distorted image. You can use it e.g. for cropping result or for
    enlarging output image to make sure they contain whole image for distortions that
    can't calculate best fit.
  </p>

  <p>You can set specified viewport with one of the following ways:</p>

  <ul>
    <li>
      By providing Viewport class instance:
      <VueCodeHighlight language="JavaScript">
        <pre>
          import {distort, Distortion, Viewport} from '@alxcube/lens';

          // ...

          distort(img, Distortion.AFFINE, args, {
            viewport: new Viewport(topLeftX, topLeftY, bottomRightX, bottomRightY)
          })
        </pre>
      </VueCodeHighlight>
    </li>

    <li>
      By providing viewport literal object:
      <VueCodeHighlight language="JavaScript">
        <pre>
          distort(img, distortion, args, {
            viewport: {x1: topLeftX, y1: topLeftY, x2: bottomRightX, y2: bottomRightY}
          })

          // or

          distort(img, distortion, args, {
            viewport: {width: targetWidth, height: targetHeight, x: topLeftX, y: topLeftY}
          })

          // in later case x and y (origin offset) props are optional and are 0 by default
        </pre>
      </VueCodeHighlight>
    </li>
  </ul>

  <p class="mt-4">Let's modify our code to see how it works:</p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      import {distort, Distortion, preloadHtmlImage, Viewport} from '@alxcube/lens';

      const imgUrl = 'some-image-100x100.png';

      preloadHtmlImage(imgUrl).then(img => {
        console.log(img.width, img.height); // 100, 100

        // Move image 100px to the right using Affine Distortion
        return distort(img, Distortion.AFFINE, [0, 0, 100, 0], {
          viewport: new Viewport(0, 0, 199, 99)
        });
      }).then(result => {
        const vp = result.image.getViewport();
        console.log(vp.x1, vp.y1, vp.x2, vp.y2); // 0, 0, 199, 99

        result.image.getImageElement().then(img => document.body.appendChild(img));
      });
    </pre>
  </VueCodeHighlight>

  <p>
    Now the distorted image will have size of 200x100 px and will contain empty area in
    it's left half, and moved image in it's right half.
  </p>

  <hr>

  <h4 class="mt-4">Links</h4>

  <ul>
    <li>
      <a href="https://www.imagemagick.org/Usage/distorts/#distort_viewport" target="_blank">Viewport section</a> at
      ImageMagick distortions page.
    </li>

    <li>
      <a href="https://www.imagemagick.org/Usage/basics/#virtual_canvas" target="_blank">Virtual Canvas</a> at
      ImageMagick docs.
    </li>
  </ul>
</VContainer>
</template>

<script>
import {highlightsCode} from "@/views/examples/highlightsCode";

export default {
  name: "VirtualViewport",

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