<template>
<VContainer tag="article">
  <h1 class="mb-4">Perspective Control</h1>

  <p>
    <em>
      See <a href="https://en.wikipedia.org/wiki/Perspective_control" target="_blank">Perspective control</a>
      at Wikipedia
    </em>
  </p>

  <p>
    With Lens you can correct perspective distortion of objects on photo.
  </p>

  <p>Look at this photo of art object:</p>

  <img :src="sourceImageSrc" alt="">

  <p class="mt-2">It looks like sculpture is 'falling':</p>

  <img
      v-if="imageWithLinesSrc"
      :src="imageWithLinesSrc"
      alt=""
  >

  <p class="mt-2">
    Let's correct this with Perspective distortion. I've marked control points that we will use. Magenta points
    (1, 2) are staying still. And points 3 and 4 are moving from their original position (green) to the new position
    (red):
  </p>

  <img :src="markedImageSrc" alt="">

  <p class="mt-2">
    Let's apply that perspective transform and see what we will get:
  </p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      import {preloadHtmlImage, distort, Distortion} from "@alxcube/lens";

      preloadHtmlImage('fall.jpg')
        .then(img => {
          const controlPoints   = [
            97, 236, 97, 236,     // We are not moving
            275, 255, 275, 255,   // these two points.
            95, 432, 97, 432,     // Move (95, 432) to (97, 432).
            282, 397, 275, 397    // Move (282, 397) to (275, 397).
          ];

          return distort(img, Distortion.PERSPECTIVE, controlPoints)
            .then(result => result.image.getImageElement())
            .then(img => document.body.appendChild(img));
        });
    </pre>
  </VueCodeHighlight>

  <img
      v-if="distortedImageSrc"
      :src="distortedImageSrc"
      alt=""
  >

  <p class="mt-2">
    As you can see, there's no more falling effect, but some empty area appeared. And you may not noticed it, but part
    of image at the top was cropped. I will show you how you can pre-calculate viewport for this distortion so that
    distorted image will already be cropped properly:
  </p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      import {preloadHtmlImage, distort, PerspectiveFactory, Viewport} from "@alxcube/lens";

      preloadHtmlImage('fall.jpg')
        .then(img => {
          const controlPoints   = [
            97, 236, 97, 236,     // We are not moving
            275, 255, 275, 255,   // these two points.
            95, 432, 97, 432,     // Move (95, 432) to (97, 432).
            282, 397, 275, 397    // Move (282, 397) to (275, 397).
          ];

          // Create Perspective distortion class instance from control points set above
          const perspective = PerspectiveFactory(controlPoints);

          // Forward map image corners to find their new locations.
          const topLeft = perspective.forwardMap(0, 0);
          const topRight = perspective.forwardMap(img.width - 1, 0);
          const bottomLeft = perspective.forwardMap(0, img.height - 1);
          const bottomRight = perspective.forwardMap(img.width - 1, img.height - 1);

          /*
           * Use inner orthogonal rectangle of quadrilateral defined by forward mapped points as cropped viewport.
           * This is NOT UNIVERSAL WAY, but we can use it in this simple demo.
           * If you want universal solution, have a look at this algorithm:
           * http://cgm.cs.mcgill.ca/~athens/cs507/Projects/2003/DanielSud/
           */
          const viewport = new Viewport(
              Math.max(topLeft[0], bottomLeft[0]),
              Math.max(topLeft[1], topRight[1]),
              Math.min(topRight[0], bottomRight[0]),
              Math.min(bottomRight[1], bottomLeft[1])
          );

          // Perform distortion using previously created perspective distortion instance
          return distort(img, perspective, {
            viewport // use pre-calculated viewport as distortion option
          })
          .then(result => result.image.getImageElement())
          .then(img => document.body.appendChild(img));
    </pre>
  </VueCodeHighlight>

  <img
      v-if="croppedImageSrc"
      :src="croppedImageSrc"
      alt=""
  >
</VContainer>
</template>

<script>
import {preloadHtmlImage, makeCanvas, canvasToImg, distort, Distortion, PerspectiveFactory, Viewport} from "@alxcube/lens";
import {highlightsCode} from "@/views/examples/highlightsCode";
import imgFall from '../../../img/examples/perspective/fall.jpg';
import imgFallMarked from '../../../img/examples/perspective/fall_marked.jpg';

export default {
  name: "PerspectiveControl",

  mixins: [
      highlightsCode,
  ],

  data() {
    return {
      sourceImageSrc: imgFall,
      imageWithLinesSrc: null,
      markedImageSrc: imgFallMarked,
      distortedImageSrc: null,
      croppedImageSrc: null
    }
  },

  mounted() {
    this.drawVerticalLines();
    this.applyPerspectiveControl();
    this.applyPerspectiveControlWithCrop();
  },

  methods: {
    drawVerticalLines() {
      return preloadHtmlImage(imgFall)
        .then(img => {
          const canvas = makeCanvas(img.width, img.height);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);
          ctx.strokeStyle   = '#0f0';
          ctx.beginPath();
          ctx.moveTo(97, 0);
          ctx.lineTo(97, canvas.height - 1);
          ctx.moveTo(275, 0);
          ctx.lineTo(275, canvas.height - 1);
          ctx.closePath();
          ctx.stroke();
          return canvasToImg(canvas);
        })
        .then(img => this.imageWithLinesSrc = img.src);
    },

    applyPerspectiveControl() {
      return preloadHtmlImage(imgFall)
        .then(img => {
          const controlPoints   = [
            97, 236, 97, 236,     // We are not moving
            275, 255, 275, 255,   // these two points.
            95, 432, 97, 432,     // Move (95, 432) to (97, 432).
            282, 397, 275, 397    // Move (282, 397) to (275, 397).
          ];

          return distort(img, Distortion.PERSPECTIVE, controlPoints)
            .then(result => result.image.getImageElement())
            .then(img => this.distortedImageSrc = img.src);
        });
    },

    applyPerspectiveControlWithCrop() {
      return preloadHtmlImage(imgFall)
        .then(img => {
          const controlPoints   = [
            97, 236, 97, 236,     // We are not moving
            275, 255, 275, 255,   // these two points.
            95, 432, 97, 432,     // Move (95, 432) to (97, 432).
            282, 397, 275, 397    // Move (282, 397) to (275, 397).
          ];

          // Create Perspective distortion class instance from control points set above
          const perspective = PerspectiveFactory(controlPoints);

          // Forward map image corners to find their new locations.
          const topLeft = perspective.forwardMap(0, 0);
          const topRight = perspective.forwardMap(img.width - 1, 0);
          const bottomLeft = perspective.forwardMap(0, img.height - 1);
          const bottomRight = perspective.forwardMap(img.width - 1, img.height - 1);

          /*
           * Use inner orthogonal rectangle of quadrilateral defined by forward mapped points as cropped viewport.
           * This is NOT UNIVERSAL WAY, but we can use it in this simple demo.
           * If you want universal solution, have a look at this algorithm:
           * http://cgm.cs.mcgill.ca/~athens/cs507/Projects/2003/DanielSud/
           */
          const viewport = new Viewport(
              Math.max(topLeft[0], bottomLeft[0]),
              Math.max(topLeft[1], topRight[1]),
              Math.min(topRight[0], bottomRight[0]),
              Math.min(bottomRight[1], bottomLeft[1])
          );

          // Perform distortion using previously created perspective distortion instance
          return distort(img, perspective, {
            viewport // use pre-calculated viewport as distortion option
          })
          .then(result => result.image.getImageElement())
          .then(img => this.croppedImageSrc = img.src);
        });
    }
  }
}
</script>

<style scoped>
img {
  max-width: 100%;
}

::v-deep code {
  background-color: transparent!important;
}
</style>